/* This sketches use FFTS to analyze audio frequencies and visualize them */
const OGL = await import('https://unpkg.com/ogl/src/index.js')

a.setScale(100)
a.setBins(1)
a.setSmooth(0.9)
a.show()

const renderer = new OGL.Renderer()
const gl = renderer.gl

const camera = new OGL.Camera(gl)
camera.position = [0, 0, 5]
camera.fov = 10

const scene = new OGL.Transform()

const geometry = new OGL.Box(gl)

const program = new OGL.Program(gl, {
  // Core Recursion Shader (WebGL compatible)
  // Author: Electro Audiogram 2026
  vertex: /* glsl */ `

    #ifdef GL_ES
    precision highp float;
    #endif

    attribute vec3 position;
    attribute vec2 uv;

    uniform mat4 modelViewMatrix;
    uniform mat4 projectionMatrix;

    varying vec2 vUv;
    varying vec3 vPosition;

    void main() {
      vUv = uv;
      vPosition = position;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragment: /* glsl */ `
    #ifdef GL_ES
    precision highp float;
    #endif

    uniform float uTime;
    uniform vec4 uResolution;
    varying vec2 vUv;

    void main() {
        vec2 res = max(uResolution.xy, vec2(1.0));
        vec2 I = (vUv * res);
        vec3 p, a, r = normalize(vec3(I + I, 0.0) - vec3(res.x, res.y, res.y));
        float t = 0.0, l = 0.0, v = 0.0;
        vec4 O = vec4(0.0);
        for (float i = 0.0; i < 50.0; i += 1.0) {
            t += 0.5 * v * min(l, 1.0);
            p = t * r;
            p.z += 0.2;
            a = normalize(cos(fract(dot(I, I * 0.15)) * 0.1 + uTime + vec3(4.0, 2.0, 0.0)));
            p = dot(a, p) * a - cross(a, p);
            l = dot(p, p);
            p = ceil(p / dot(p, p) * 5.0) / 5.0;
            p += sin(p);
            v = abs(length(mod(p, 4.0) - 2.0) - 2.8) + 0.01;
            O.rgb += exp(cos(r * 2.5 + vec3(0.0, 1.0, 2.0))) / v;
        }
        O = (exp(2.0 * (O / 1000.0)) - 1.0) / (exp(2.0 * (O / 1000.0)) + 1.0);
        float gray = O.r;
        gl_FragColor = vec4(vec3(gray), 1.0);
    }
  `,
  uniforms: {
    uTime: { value: 0.0 },
    uResolution: { value: [gl.canvas.width, gl.canvas.height, 0, 0] },
  },
})

const mesh = new OGL.Mesh(gl, { geometry, program })
mesh.setParent(scene)

function update(t) {
  requestAnimationFrame(update)

  mesh.rotation.x += 0.0005 * 0 * (-1 * a.fft[0])
  mesh.rotation.y += 0.0005 * 0 * (-1 * a.fft[0])

  program.uniforms.uTime.value += 0.01 * 25 + 0.1 * a.fft[0]

  program.uniforms.uResolution.value = [gl.canvas.width, gl.canvas.height, 0, 0]

  renderer.render({ scene, camera })
}

requestAnimationFrame(update)

function resize() {
  renderer.setSize(window.innerWidth, window.innerHeight)
  camera.perspective({
    aspect: gl.canvas.width / gl.canvas.height,
  })
}

window.addEventListener('resize', resize, false)

resize()

s0.init({
  src: gl.canvas,
})

src(o0).layer(src(s0)).out()
