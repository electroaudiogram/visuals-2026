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
  // Polar Splashdown Shader (WebGL compatible)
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
    varying vec3 vPosition;
    uniform vec4 uResolution;
    uniform float uTime;

    vec4 tanhPolyfill(vec4 x) {
      vec4 e2x = exp(2.0 * x);
      return (e2x - 1.0) / (e2x + 1.0);
    }

    void main() {
      vec2 uv = (vUv - 0.5) * 2.0;

      vec4 O = vec4(0.0);
      vec3 p;
      vec3 r = normalize(vec3(uv, -1.0));
      float t = 0.0, v, l;

      // Rotate camera up
      r.yz *= mat2(0.6, -0.8, 0.8, 0.6);

      for (float i = 0.0; i < 15.0; i++) {
        // Move camera back
        p = vec3(0.0, -9.0, 5.0) + t * r;
        // Store log length xy plane
        l = log(length(p.xy));
        // Log polar-like coordinates
        p.xy = vec2(3.0 * l - uTime, sin(6.0 * atan(p.y, p.x)));
        // Turbulence (unrolled for performance)
        p += sin(p.zxy * 1.0 - uTime);
        p += sin(p.zxy * 3.0 - uTime * 3.0) * 0.33;
        // Density based on distance to z plane
        v = abs(p.z) * 0.6 + 0.1;
        // Color based on log length and density
        O.rgb += (sin(vec3(3.0, 2.0, 1.0) + length(p.xy) * 0.5 + uTime) * 0.5 + 0.5) / v;
        t += v * 0.5;
      }
      // Apply tone mapping to rgb only, keep alpha fully opaque
      vec4 mapped = tanhPolyfill(O / 8.0);
      mapped.a = 1.0;
      float gray = dot(mapped.rgb, vec3(0.299, 0.587, 0.114));
      gray = pow(gray, 1.3) * 0.7;
      mapped.rgb = vec3(clamp(gray, 0.0, 1.0));
      gl_FragColor = mapped;
    }
  `,
  uniforms: {
    uTime: { value: 0 },
    uResolution: { value: [0, 0, 0, 0] },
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
