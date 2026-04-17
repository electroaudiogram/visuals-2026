const OGL = await import('https://unpkg.com/ogl/src/index.js')

a.setScale(100)
a.setBins(1)
a.setSmooth(0.9)
a.show()

const renderer = new OGL.Renderer()
const gl = renderer.gl

const camera = new OGL.Camera(gl)
camera.position = [0, 0, 2]
camera.fov = 10

const scene = new OGL.Transform()

const geometry = new OGL.Box(gl)

const program = new OGL.Program(gl, {
  // Temporal Lattice Shader (WebGL compatible)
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
    #ifdef GL_ES
    precision highp float;
    #endif

    #ifdef GL_ES
    precision highp float;
    #endif

    varying vec2 vUv;
    uniform float uTime;
    uniform vec4 uResolution;

    #define COLOR_SHIFT_SPEED 0.5
    #define R(a) mat2(cos(a+vec4(0,33,11,0)))

    void main() {
        float d = 0.0;
        float s = 0.0;
        float n = 0.0;
        float T = uTime;
        vec3 p = vec3(uResolution.xy, 0.0);
        vec2 D = (vUv - 0.5) * (uResolution.x / uResolution.y);

        float yaw   = sin(uTime * 0.25) * 2.0;
        float pitch = cos(uTime * 0.18) * 2.0;

        vec4 o = vec4(0.0);
        for(float i = 0.0; i < 50.0; i += 1.0) {
            d += s = 0.003 + 0.5 * abs(s);
            o += (1.0 + cos(T * (COLOR_SHIFT_SPEED * (uTime*0.01)) + p.z + vec4(2,1,0,0))) / s;

            p = vec3(D * d, d);
            p.yz *= R(pitch);
            p.xz *= R(yaw);
            s = 0.4 + 1.0 * dot(sin(p/2.0), cos(p.zxy/8.0));
            p.xz *= R(i);
            s -= abs(dot(cos(ceil(p/0.3)), sin(p.yzx * 0.3 * 0.1)));
        }

        o = (exp(2.0 * (o * o / 3000000.0)) - 1.0) / (exp(2.0 * (o * o / 3000000.0)) + 1.0);
      o.a = 1.0;

        float gray = o.r;
        gl_FragColor = vec4(vec3(gray), o.a);
    }
  `,
  uniforms: {
    uTime: { value: 0.0 },
    uResolution: { value: [0, 0, 0, 0] },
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
