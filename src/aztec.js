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
  // Aztec Shader (WebGL compatible)
  // Author: Electro Audiogram 2026
  vertex: /* glsl */ `
    attribute vec2 uv;
    attribute vec3 position;
    uniform mat4 projectionMatrix;
    uniform mat4 modelViewMatrix;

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

    varying vec2 vUv;
    varying vec3 vPosition;
    uniform vec4 uResolution;
    uniform float uTime;

    float PI = 3.1415926535897932384626433832795028;
    float PI2 = 6.28318530718;

    float ratio = 1.0;

    void main() {
      float x = vUv.x * ratio;
      float y = vUv.y;

      vec2 p = vec2(x, y) - vec2(0.5);

      vec4 col = vec4(0.0);

      vec2 center = vec2(0.0);
      float d = distance(p, center);

      vec2 num = vec2(p);
      float maxit = 0.0;

      for(int i = 0; i < 10; i++){
        num.x += cos(num.x * 2.0 - PI / 2.0);
        num.y += cos(num.y * 2.0 - PI / 2.0);
        num.x -= 1.0 * cos(num.x * 4.0 - PI / 2.0);
        num.y -= 1.0 * cos(num.y * 4.0 - PI / 2.0);
        num.x += 1.0 * cos(num.x * 4.0 - PI / 2.0 + uTime * PI2);
        num.y += 1.0 * cos(num.y * 4.0 - PI / 2.0 + uTime * PI2);
        num *= 0.2 * pow(length(num), 2.0) + 0.01 * length(num);

        if(length(num) > 2.0){
          maxit = float(i);
          break;
        }
      }

      col.rgb += maxit / 10.0;
      col.a = 1.0;

      gl_FragColor = col;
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

  program.uniforms.uTime.value += 0.001 * 25 + 0.1 * a.fft[0]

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
