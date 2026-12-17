import { useEffect, useRef } from 'react'

/**
 * Liquid reveal — a small real-time fluid simulation (stable-fluids: advection, vorticity,
 * pressure projection) driven by the pointer. The fluid carries a scalar "reveal" field;
 * the second image is shown wherever that field is dense. Because the field is advected by
 * the velocity field, the reveal's edge swirls, folds and drags like liquid instead of being
 * a fixed shape that follows the cursor.
 *
 * The canvas fills its parent and listens for pointer events on the parent, so overlaid
 * content never has to opt in. The loop sleeps when idle, offscreen, or the tab is hidden.
 */

type Status = 'ready' | 'failed'

interface FluidRevealProps {
  /** The second layer that the fluid reveals. Cover-fitted, anchored top (object-top). */
  src: string
  onStatus?: (status: Status) => void
}

// --- Tuning ------------------------------------------------------------------------------
const SIM_RES = 128 // short side of the velocity grid
const DYE_RES = 512 // short side of the reveal field (smoother edges than the velocity grid)
const PRESSURE_ITERATIONS = 20
const PRESSURE_DECAY = 0.8
const VELOCITY_DISSIPATION = 0.25
const REVEAL_DISSIPATION = 1.3 // higher = reveal retreats sooner
const CURL = 28 // vorticity confinement: how curly the flow gets
const SPLAT_FORCE = 3600
const FORCE_RADIUS_PX = 140
const REVEAL_RADIUS_PX = 98
const IDLE_SLEEP_MS = 3600
const MAX_DPR = 1.5

// --- Shaders -----------------------------------------------------------------------------
const VERT = `#version 300 es
out vec2 vUv;
void main() {
  vec2 p = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2));
  vUv = p;
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`

const HEAD = `#version 300 es
precision highp float;
precision highp sampler2D;
in vec2 vUv;
out vec4 o;
`

const FRAG = {
  splat: `${HEAD}
uniform sampler2D uTarget;
uniform float uAspect;
uniform vec3 uColor;
uniform vec2 uPoint;
uniform float uRadius;
uniform float uMax;
void main() {
  vec2 p = vUv - uPoint;
  p.x *= uAspect;
  vec3 s = exp(-dot(p, p) / uRadius) * uColor;
  o = vec4(min(texture(uTarget, vUv).xyz + s, vec3(uMax)), 1.0);
}`,
  advect: `${HEAD}
uniform sampler2D uVelocity;
uniform sampler2D uSource;
uniform vec2 uTexel;
uniform float uDt;
uniform float uDissipation;
void main() {
  vec2 coord = vUv - uDt * texture(uVelocity, vUv).xy * uTexel;
  o = texture(uSource, coord) / (1.0 + uDissipation * uDt);
}`,
  curl: `${HEAD}
uniform sampler2D uVelocity;
uniform vec2 uTexel;
void main() {
  float L = texture(uVelocity, vUv - vec2(uTexel.x, 0.0)).y;
  float R = texture(uVelocity, vUv + vec2(uTexel.x, 0.0)).y;
  float T = texture(uVelocity, vUv + vec2(0.0, uTexel.y)).x;
  float B = texture(uVelocity, vUv - vec2(0.0, uTexel.y)).x;
  o = vec4(0.5 * (R - L - T + B), 0.0, 0.0, 1.0);
}`,
  vorticity: `${HEAD}
uniform sampler2D uVelocity;
uniform sampler2D uCurl;
uniform vec2 uTexel;
uniform float uCurlStrength;
uniform float uDt;
void main() {
  float L = texture(uCurl, vUv - vec2(uTexel.x, 0.0)).x;
  float R = texture(uCurl, vUv + vec2(uTexel.x, 0.0)).x;
  float T = texture(uCurl, vUv + vec2(0.0, uTexel.y)).x;
  float B = texture(uCurl, vUv - vec2(0.0, uTexel.y)).x;
  float C = texture(uCurl, vUv).x;
  vec2 force = 0.5 * vec2(abs(T) - abs(B), abs(R) - abs(L));
  force /= length(force) + 0.0001;
  force *= uCurlStrength * C;
  force.y *= -1.0;
  vec2 vel = texture(uVelocity, vUv).xy + force * uDt;
  o = vec4(clamp(vel, vec2(-1000.0), vec2(1000.0)), 0.0, 1.0);
}`,
  divergence: `${HEAD}
uniform sampler2D uVelocity;
uniform vec2 uTexel;
void main() {
  float L = texture(uVelocity, vUv - vec2(uTexel.x, 0.0)).x;
  float R = texture(uVelocity, vUv + vec2(uTexel.x, 0.0)).x;
  float T = texture(uVelocity, vUv + vec2(0.0, uTexel.y)).y;
  float B = texture(uVelocity, vUv - vec2(0.0, uTexel.y)).y;
  vec2 C = texture(uVelocity, vUv).xy;
  if (vUv.x - uTexel.x < 0.0) L = -C.x;
  if (vUv.x + uTexel.x > 1.0) R = -C.x;
  if (vUv.y + uTexel.y > 1.0) T = -C.y;
  if (vUv.y - uTexel.y < 0.0) B = -C.y;
  o = vec4(0.5 * (R - L + T - B), 0.0, 0.0, 1.0);
}`,
  pressure: `${HEAD}
uniform sampler2D uPressure;
uniform sampler2D uDivergence;
uniform vec2 uTexel;
void main() {
  float L = texture(uPressure, vUv - vec2(uTexel.x, 0.0)).x;
  float R = texture(uPressure, vUv + vec2(uTexel.x, 0.0)).x;
  float T = texture(uPressure, vUv + vec2(0.0, uTexel.y)).x;
  float B = texture(uPressure, vUv - vec2(0.0, uTexel.y)).x;
  float d = texture(uDivergence, vUv).x;
  o = vec4((L + R + B + T - d) * 0.25, 0.0, 0.0, 1.0);
}`,
  gradient: `${HEAD}
uniform sampler2D uPressure;
uniform sampler2D uVelocity;
uniform vec2 uTexel;
void main() {
  float L = texture(uPressure, vUv - vec2(uTexel.x, 0.0)).x;
  float R = texture(uPressure, vUv + vec2(uTexel.x, 0.0)).x;
  float T = texture(uPressure, vUv + vec2(0.0, uTexel.y)).x;
  float B = texture(uPressure, vUv - vec2(0.0, uTexel.y)).x;
  vec2 vel = texture(uVelocity, vUv).xy - vec2(R - L, T - B);
  o = vec4(vel, 0.0, 1.0);
}`,
  scale: `${HEAD}
uniform sampler2D uTexture;
uniform float uValue;
void main() { o = uValue * texture(uTexture, vUv); }`,
  display: `${HEAD}
uniform sampler2D uReveal;
uniform sampler2D uImage;
uniform vec2 uCanvas;
uniform vec2 uImageSize;
float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float vnoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
             mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
}
void main() {
  // Warp the lookup with two octaves of noise so the boundary is marbled/torn, not round.
  vec2 np = vUv * uCanvas / 80.0;
  vec2 w = vec2(vnoise(np), vnoise(np + 7.3)) - 0.5;
  w += 0.5 * (vec2(vnoise(np * 2.3 + 3.1), vnoise(np * 2.3 + 9.2)) - 0.5);
  float d = texture(uReveal, vUv + w * vec2(0.06, 0.06 * uCanvas.x / uCanvas.y)).x;
  float thr = 0.24 + (vnoise(np * 1.7 + 1.3) - 0.5) * 0.12;
  float m = smoothstep(thr, thr + 0.1, d);
  // object-fit: cover, object-position: 50% 0% — same crop as the <img> underneath.
  float s = max(uCanvas.x / uImageSize.x, uCanvas.y / uImageSize.y);
  vec2 drawn = uImageSize * s;
  vec2 px = vec2(vUv.x, 1.0 - vUv.y) * uCanvas;
  vec2 t = (px - vec2((uCanvas.x - drawn.x) * 0.5, 0.0)) / drawn;
  o = texture(uImage, t) * m; // image is uploaded premultiplied
}`,
}

// --- GL helpers --------------------------------------------------------------------------
interface Program {
  prog: WebGLProgram
  u: Record<string, WebGLUniformLocation | null>
}

interface Target {
  tex: WebGLTexture
  fbo: WebGLFramebuffer
  w: number
  h: number
  texel: [number, number]
}

interface DoubleTarget {
  read: Target
  write: Target
  swap: () => void
}

function compile(gl: WebGL2RenderingContext, type: number, src: string): WebGLShader {
  const sh = gl.createShader(type)
  if (!sh) throw new Error('shader alloc failed')
  gl.shaderSource(sh, src)
  gl.compileShader(sh)
  if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
    throw new Error(gl.getShaderInfoLog(sh) ?? 'shader compile failed')
  }
  return sh
}

function makeProgram(gl: WebGL2RenderingContext, frag: string): Program {
  const prog = gl.createProgram()
  if (!prog) throw new Error('program alloc failed')
  gl.attachShader(prog, compile(gl, gl.VERTEX_SHADER, VERT))
  gl.attachShader(prog, compile(gl, gl.FRAGMENT_SHADER, frag))
  gl.linkProgram(prog)
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    throw new Error(gl.getProgramInfoLog(prog) ?? 'program link failed')
  }
  const u: Program['u'] = {}
  const count = gl.getProgramParameter(prog, gl.ACTIVE_UNIFORMS) as number
  for (let i = 0; i < count; i++) {
    const info = gl.getActiveUniform(prog, i)
    if (info) u[info.name] = gl.getUniformLocation(prog, info.name)
  }
  return { prog, u }
}

function resolution(res: number, w: number, h: number): [number, number] {
  let aspect = w / h
  if (aspect < 1) aspect = 1 / aspect
  const min = Math.round(res)
  const max = Math.round(res * aspect)
  return w > h ? [max, min] : [min, max]
}

export function FluidReveal({ src, onStatus }: FluidRevealProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const onStatusRef = useRef(onStatus)
  useEffect(() => {
    onStatusRef.current = onStatus
  })

  useEffect(() => {
    const canvas = canvasRef.current
    const host = canvas?.parentElement
    if (!canvas || !host) return

    const gl = canvas.getContext('webgl2', {
      alpha: true,
      premultipliedAlpha: true,
      antialias: false,
      depth: false,
      stencil: false,
    })
    if (!gl || !gl.getExtension('EXT_color_buffer_float')) {
      onStatusRef.current?.('failed')
      return
    }

    let disposed = false
    const cleanups: Array<() => void> = []

    try {
      // ---- programs
      const P = {
        splat: makeProgram(gl, FRAG.splat),
        advect: makeProgram(gl, FRAG.advect),
        curl: makeProgram(gl, FRAG.curl),
        vorticity: makeProgram(gl, FRAG.vorticity),
        divergence: makeProgram(gl, FRAG.divergence),
        pressure: makeProgram(gl, FRAG.pressure),
        gradient: makeProgram(gl, FRAG.gradient),
        scale: makeProgram(gl, FRAG.scale),
        display: makeProgram(gl, FRAG.display),
      }
      gl.bindVertexArray(gl.createVertexArray())
      gl.disable(gl.BLEND)

      // ---- targets (rebuilt on resize)
      const makeTarget = (
        w: number,
        h: number,
        internal: number,
        format: number,
      ): Target => {
        const tex = gl.createTexture()
        const fbo = gl.createFramebuffer()
        if (!tex || !fbo) throw new Error('target alloc failed')
        gl.bindTexture(gl.TEXTURE_2D, tex)
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
        gl.texImage2D(gl.TEXTURE_2D, 0, internal, w, h, 0, format, gl.HALF_FLOAT, null)
        gl.bindFramebuffer(gl.FRAMEBUFFER, fbo)
        gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0)
        if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) {
          throw new Error('framebuffer incomplete')
        }
        gl.viewport(0, 0, w, h)
        gl.clearColor(0, 0, 0, 0)
        gl.clear(gl.COLOR_BUFFER_BIT)
        return { tex, fbo, w, h, texel: [1 / w, 1 / h] }
      }
      const makeDouble = (w: number, h: number, internal: number, format: number): DoubleTarget => {
        const d: DoubleTarget = {
          read: makeTarget(w, h, internal, format),
          write: makeTarget(w, h, internal, format),
          swap() {
            const t = d.read
            d.read = d.write
            d.write = t
          },
        }
        return d
      }
      const freeTarget = (t: Target) => {
        gl.deleteTexture(t.tex)
        gl.deleteFramebuffer(t.fbo)
      }

      let velocity: DoubleTarget
      let reveal: DoubleTarget
      let pressure: DoubleTarget
      let divergence: Target
      let curl: Target
      let built = false

      const freeAll = () => {
        if (!built) return
        for (const t of [
          velocity.read,
          velocity.write,
          reveal.read,
          reveal.write,
          pressure.read,
          pressure.write,
          divergence,
          curl,
        ]) {
          freeTarget(t)
        }
        built = false
      }

      let cssW = 1
      let cssH = 1
      const resize = () => {
        const rect = canvas.getBoundingClientRect()
        // Layout size, not the transformed rect: the hero scales this frame on scroll.
        cssW = Math.max(1, canvas.clientWidth || rect.width)
        cssH = Math.max(1, canvas.clientHeight || rect.height)
        const dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR)
        canvas.width = Math.round(cssW * dpr)
        canvas.height = Math.round(cssH * dpr)
        freeAll()
        const [sw, sh] = resolution(SIM_RES, cssW, cssH)
        const [dw, dh] = resolution(DYE_RES, cssW, cssH)
        velocity = makeDouble(sw, sh, gl.RG16F, gl.RG)
        pressure = makeDouble(sw, sh, gl.R16F, gl.RED)
        divergence = makeTarget(sw, sh, gl.R16F, gl.RED)
        curl = makeTarget(sw, sh, gl.R16F, gl.RED)
        reveal = makeDouble(dw, dh, gl.R16F, gl.RED)
        built = true
        wake()
      }

      // ---- image layer
      const imageTex = gl.createTexture()
      let imgW = 1
      let imgH = 1
      let imgReady = false
      const img = new Image()
      img.decoding = 'async'
      img.onload = () => {
        if (disposed) return
        imgW = img.naturalWidth
        imgH = img.naturalHeight
        gl.bindTexture(gl.TEXTURE_2D, imageTex)
        gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true)
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false)
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img)
        gl.generateMipmap(gl.TEXTURE_2D)
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR)
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
        imgReady = true
        wake()
      }
      img.src = src

      // ---- draw helpers
      const select = (p: Program) => gl.useProgram(p.prog)
      const bind = (p: Program, name: string, unit: number, tex: WebGLTexture) => {
        gl.activeTexture(gl.TEXTURE0 + unit)
        gl.bindTexture(gl.TEXTURE_2D, tex)
        gl.uniform1i(p.u[name] ?? null, unit)
      }
      const blit = (target: Target | null) => {
        if (target) {
          gl.bindFramebuffer(gl.FRAMEBUFFER, target.fbo)
          gl.viewport(0, 0, target.w, target.h)
        } else {
          gl.bindFramebuffer(gl.FRAMEBUFFER, null)
          gl.viewport(0, 0, canvas.width, canvas.height)
        }
        gl.drawArrays(gl.TRIANGLES, 0, 3)
      }

      const splat = (
        field: DoubleTarget,
        x: number,
        y: number,
        r: number,
        g: number,
        b: number,
        radius: number,
        max: number,
      ) => {
        select(P.splat)
        bind(P.splat, 'uTarget', 0, field.read.tex)
        gl.uniform1f(P.splat.u.uAspect ?? null, cssW / cssH)
        gl.uniform2f(P.splat.u.uPoint ?? null, x, y)
        gl.uniform3f(P.splat.u.uColor ?? null, r, g, b)
        gl.uniform1f(P.splat.u.uRadius ?? null, radius)
        gl.uniform1f(P.splat.u.uMax ?? null, max)
        blit(field.write)
        field.swap()
      }

      const step = (dt: number) => {
        select(P.curl)
        gl.uniform2f(P.curl.u.uTexel ?? null, ...velocity.read.texel)
        bind(P.curl, 'uVelocity', 0, velocity.read.tex)
        blit(curl)

        select(P.vorticity)
        gl.uniform2f(P.vorticity.u.uTexel ?? null, ...velocity.read.texel)
        bind(P.vorticity, 'uVelocity', 0, velocity.read.tex)
        bind(P.vorticity, 'uCurl', 1, curl.tex)
        gl.uniform1f(P.vorticity.u.uCurlStrength ?? null, CURL)
        gl.uniform1f(P.vorticity.u.uDt ?? null, dt)
        blit(velocity.write)
        velocity.swap()

        select(P.divergence)
        gl.uniform2f(P.divergence.u.uTexel ?? null, ...velocity.read.texel)
        bind(P.divergence, 'uVelocity', 0, velocity.read.tex)
        blit(divergence)

        select(P.scale)
        bind(P.scale, 'uTexture', 0, pressure.read.tex)
        gl.uniform1f(P.scale.u.uValue ?? null, PRESSURE_DECAY)
        blit(pressure.write)
        pressure.swap()

        select(P.pressure)
        gl.uniform2f(P.pressure.u.uTexel ?? null, ...velocity.read.texel)
        bind(P.pressure, 'uDivergence', 1, divergence.tex)
        for (let i = 0; i < PRESSURE_ITERATIONS; i++) {
          bind(P.pressure, 'uPressure', 0, pressure.read.tex)
          blit(pressure.write)
          pressure.swap()
        }

        select(P.gradient)
        gl.uniform2f(P.gradient.u.uTexel ?? null, ...velocity.read.texel)
        bind(P.gradient, 'uPressure', 0, pressure.read.tex)
        bind(P.gradient, 'uVelocity', 1, velocity.read.tex)
        blit(velocity.write)
        velocity.swap()

        select(P.advect)
        gl.uniform2f(P.advect.u.uTexel ?? null, ...velocity.read.texel)
        gl.uniform1f(P.advect.u.uDt ?? null, dt)
        bind(P.advect, 'uVelocity', 0, velocity.read.tex)
        bind(P.advect, 'uSource', 1, velocity.read.tex)
        gl.uniform1f(P.advect.u.uDissipation ?? null, VELOCITY_DISSIPATION)
        blit(velocity.write)
        velocity.swap()

        bind(P.advect, 'uVelocity', 0, velocity.read.tex)
        bind(P.advect, 'uSource', 1, reveal.read.tex)
        gl.uniform1f(P.advect.u.uDissipation ?? null, REVEAL_DISSIPATION)
        blit(reveal.write)
        reveal.swap()
      }

      const display = () => {
        select(P.display)
        bind(P.display, 'uReveal', 0, reveal.read.tex)
        bind(P.display, 'uImage', 1, imageTex as WebGLTexture)
        gl.uniform2f(P.display.u.uCanvas ?? null, cssW, cssH)
        gl.uniform2f(P.display.u.uImageSize ?? null, imgW, imgH)
        blit(null)
      }

      // ---- input
      const ptr = { x: 0.5, y: 0.5, px: 0.5, py: 0.5, inside: false, fresh: false, moved: false }
      const coarse = window.matchMedia('(hover: none)').matches

      const toUv = (e: PointerEvent) => {
        const r = canvas.getBoundingClientRect()
        ptr.x = (e.clientX - r.left) / r.width
        ptr.y = 1 - (e.clientY - r.top) / r.height
      }
      const onEnter = (e: PointerEvent) => {
        if (e.pointerType === 'touch') return
        toUv(e)
        ptr.px = ptr.x
        ptr.py = ptr.y
        ptr.inside = true
        ptr.fresh = true
      }
      const onMove = (e: PointerEvent) => {
        if (e.pointerType === 'touch') return
        if (!ptr.inside) onEnter(e)
        toUv(e)
        ptr.moved = true
        wake()
      }
      const onLeave = () => {
        ptr.inside = false
      }
      host.addEventListener('pointerenter', onEnter, { passive: true })
      host.addEventListener('pointermove', onMove, { passive: true })
      host.addEventListener('pointerleave', onLeave, { passive: true })
      cleanups.push(() => {
        host.removeEventListener('pointerenter', onEnter)
        host.removeEventListener('pointermove', onMove)
        host.removeEventListener('pointerleave', onLeave)
      })

      // ---- loop (sleeps when idle / offscreen)
      let raf = 0
      let running = false
      let inView = true
      let last = 0
      let awakeUntil = 0

      const frame = (now: number) => {
        raf = 0
        if (disposed || !built || !inView || document.hidden) {
          running = false
          return
        }
        const dt = Math.min((now - last) / 1000 || 0.016, 1 / 30)
        last = now

        // Touch devices have no hover: a ghost pointer drifts through in short bursts.
        let moved = ptr.moved
        if (coarse) {
          const t = now / 1000
          const burst = now % 7000 < 3200
          if (burst) {
            ptr.x = 0.5 + 0.3 * Math.sin(t * 1.6)
            ptr.y = 0.55 + 0.22 * Math.sin(t * 1.05 + 1)
            moved = true
            awakeUntil = now + IDLE_SLEEP_MS
          }
        }

        if (moved && !ptr.fresh) {
          const aspect = cssW / cssH
          let dx = ptr.x - ptr.px
          let dy = ptr.y - ptr.py
          if (aspect < 1) dx *= aspect
          if (aspect > 1) dy /= aspect
          const speed = Math.hypot(dx, dy)
          if (speed > 0) {
            splat(velocity, ptr.x, ptr.y, dx * SPLAT_FORCE, dy * SPLAT_FORCE, 0, (FORCE_RADIUS_PX / cssH) ** 2, 1e4)
            const strength = Math.min(1, 0.3 + speed * 36)
            splat(reveal, ptr.x, ptr.y, strength, 0, 0, (REVEAL_RADIUS_PX / cssH) ** 2 / 1.2, 1.2)
          }
        }
        ptr.px = ptr.x
        ptr.py = ptr.y
        ptr.fresh = false
        ptr.moved = false

        step(dt)
        if (imgReady) display()

        if (now > awakeUntil && !ptr.inside) {
          running = false // everything has faded; stop spending frames
          return
        }
        raf = requestAnimationFrame(frame)
      }

      function wake() {
        awakeUntil = performance.now() + IDLE_SLEEP_MS
        if (running || disposed || !built) return
        running = true
        last = performance.now()
        raf = requestAnimationFrame(frame)
      }

      const io = new IntersectionObserver(([entry]) => {
        inView = entry?.isIntersecting ?? true
        if (inView) wake()
      })
      io.observe(canvas)
      const ro = new ResizeObserver(() => resize())
      ro.observe(canvas)
      const onVis = () => {
        if (!document.hidden) wake()
      }
      document.addEventListener('visibilitychange', onVis)
      const kick = coarse ? window.setInterval(wake, 3500) : 0

      cleanups.push(() => {
        io.disconnect()
        ro.disconnect()
        document.removeEventListener('visibilitychange', onVis)
        if (kick) window.clearInterval(kick)
        cancelAnimationFrame(raf)
        img.onload = null
        freeAll()
        gl.deleteTexture(imageTex)
        for (const p of Object.values(P)) gl.deleteProgram(p.prog)
      })

      resize()
      onStatusRef.current?.('ready')
    } catch (err) {
      console.warn('[FluidReveal] falling back to CSS reveal:', err)
      onStatusRef.current?.('failed')
    }

    return () => {
      disposed = true
      for (const fn of cleanups) fn()
    }
  }, [src])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full"
    />
  )
}
