const OGL = await import('https://unpkg.com/ogl/src/index.js')

a.setScale(100)
a.setBins(1)
a.setSmooth(0.9)
a.show()

const renderer = new OGL.Renderer()
const gl = renderer.gl

const camera = new OGL.Camera(gl)
camera.position = [0, 0, 2]
camera.fov = 20

const scene = new OGL.Transform()

const geometry = new OGL.Box(gl)

const program = new OGL.Program(gl, {
  // Phase Blossom Shader (WebGL compatible)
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
    precision highp float;

    uniform float uTime;
    uniform vec4 uResolution;

    #define PI 3.14159265359

    float sabs(float x, float c) {
        return sqrt(x * x + c);
    }

    mat2 rot(float a) {
        float s = sin(a), c = cos(a);
        return mat2(c, s, -s, c);
    }

    varying vec2 vUv;

    void main() {
        vec2 res = max(uResolution.xy, vec2(1.0));
        vec2 uv = (vUv - 0.5) / vec2(res.y / res.x, 1.0);
        float _t = uTime;
        uv += asin(sin(_t * 0.2) * 0.9) * 0.3;
        uv.x += asin(cos(_t * 0.3) * 0.9) * 0.2;
        uv *= 1.5;
        vec3 c = vec3(0.0);
        for (float y = -2.0; y < 3.0; y++) {
            for (float x = -2.0; x < 3.0; x++) {
                float m = 100.0;
                float d = 1.0;
                float it = 0.0;
                vec2 p = uv + vec2(x, y) / res;
                vec2 id = floor(p * 7.0) * 0.2;
                float t = _t * 2.0 + id.x * 0.5 - id.y;
                p *= 2.0;
                p *= rot(0.5 * PI * smoothstep(-0.2, 0.2, sin(t * 0.3)));
                for (float i = 0.0; i < 5.0; i++) {
                    p.x = abs(p.x);
                    p.y = abs(p.y);
                    float sc = 1.0 / clamp(sabs(p.y * p.x, 0.05), 0.2 + smoothstep(-0.5, 0.5, cos(t * 0.3)) * 0.4, 3.0);
                    p *= sc;
                    d *= sc;
                    p -= 1.0;
                    float l = abs(p.y) / d;
                    c += smoothstep(0.01 * d, d * 0.001, l) / length(p);
                    m = min(m, l);
                    if (m == l) {
                        it = i;
                    }
                }
                c.rb *= rot(it * 0.5 + t * 2.0);
                c.rg *= rot(it * 0.3 + t);
                c = abs(c);
                c.g *= 0.6;
                c = normalize(100.0 + c) * length(c);
            }
        }
        c *= 0.004;
        float gray = c.r;
        gl_FragColor = vec4(vec3(gray), 1.0);
    }
  `,
  uniforms: {
    uTime: { value: 0 },
    uResolution: { value: [gl.canvas.width, gl.canvas.height, 0, 0] },
  },
})

const mesh = new OGL.Mesh(gl, { geometry, program })
mesh.setParent(scene)

function update(t) {
  requestAnimationFrame(update)

  mesh.rotation.x += 0.0005 * 0 * (-1 * a.fft[0])
  mesh.rotation.y += 0.0005 * 0 * (-1 * a.fft[0])

  program.uniforms.uTime.value += 0.001 * 25 + -1 * a.fft[0]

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
