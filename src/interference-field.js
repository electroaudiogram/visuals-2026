const OGL = await import('https://unpkg.com/ogl/src/index.js')

a.setScale(100)
a.setBins(1)
a.setSmooth(0.9)
a.show()

const renderer = new OGL.Renderer()
const gl = renderer.gl

const camera = new OGL.Camera(gl)
camera.position = [0, 0, 1.5]
camera.fov = 20

const scene = new OGL.Transform()

const geometry = new OGL.Box(gl)
// const geometry = new OGL.Sphere(gl)

const program = new OGL.Program(gl, {
  // Interference Field Shader (WebGL compatible)
  // Author: Electro Audiogram 2026
  vertex: /* glsl */ `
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
    precision highp float;

    varying vec2 vUv;
    uniform float uTime;
    uniform float uSound;
    uniform vec4 uResolution;


    #define PI 3.14159265359
    #define R(a) mat2(cos(a+vec4(0,33,11,0)))

    void main() {
        float resX = uResolution.x > 0.0 ? uResolution.x : 1.0;
        float resY = uResolution.y > 0.0 ? uResolution.y : 1.0;
        vec2 uv = (vUv - 0.5) * (resX / resY);
        float d = 0.0, s = 0.0, n = 0.0;
        float T = uTime;
        float S = uSound;
        vec3 r = uResolution.xyz;
        vec4 o = vec4(0.0);

        for(float i = 0.0; i < 50.0; i += 1.0) {
            d += s = 0.005 + abs(s) * (S * 0.5);
            o += 1.0 / s;
            vec3 p = vec3(uv * d, d);
            p.xy *= cos(p.z / 3.0);
            p.xy *= R(p.z / 32.0);
            s = cos(p.y + cos(p.x) * 2.0);
            float nVal = 0.01;
            s -= abs(dot(cos(0.6 * T + p / nVal), p - p + nVal));
            nVal = 0.02;
            s -= abs(dot(cos(0.6 * T + p / nVal), p - p + nVal));
            nVal = 0.04;
            s -= abs(dot(cos(0.6 * T + p / nVal), p - p + nVal));
            nVal = 0.08;
            s -= abs(dot(cos(0.6 * T + p / nVal), p - p + nVal));
            nVal = 0.16;
            s -= abs(dot(cos(0.6 * T + p / nVal), p - p + nVal));
            nVal = 0.32;
            s -= abs(dot(cos(0.6 * T + p / nVal), p - p + nVal));
            nVal = 0.64;
            s -= abs(dot(cos(0.6 * T + p / nVal), p - p + nVal));
        }
        o = (exp(2.0 * (o / 7000.0)) - 1.0) / (exp(2.0 * (o / 7000.0)) + 1.0);
        float gray = o.r;
        gl_FragColor = vec4(vec3(gray), 1.0);
    }
  `,
  uniforms: {
    uTime: { value: 0 },
    uSound: { value: 1 },
    uResolution: { value: [0, 0, 0, 0] },
  },
})

const mesh = new OGL.Mesh(gl, { geometry, program })
mesh.setParent(scene)

function update(t) {
  requestAnimationFrame(update)

  // mesh.rotation.x += 0.01
  // mesh.rotation.y += 0.01
  // mesh.scale.z = (10 * a.fft[0])
  // program.uniforms.uTime.value += 0.1
  // program.uniforms.uSound.value = a.fft[0] * 10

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
