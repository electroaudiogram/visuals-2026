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
  // Orbital Gyroid Shader (WebGL compatible)
  // Author: Electro Audiogram 2026
  vertex: /* glsl */ `
    precision highp float;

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
    uniform float uTime;
    uniform vec3  uResolution;

    uniform mat4 uModelViewMatrix;
    uniform mat4 uProjectionMatrix;

    vec4 tanh4(vec4 x) {
      // Approximation rapide de tanh pour optimisation
      return clamp(x * (27.0 + x * x) / (27.0 + 9.0 * x * x), -1.0, 1.0);
    }

    float getT() {
      return uTime * 8.0 + 2.0 * sin(uTime * 6.0);
    }

    vec4 cloud(vec2 u) {
      float t = getT();
      float d = 0.0;
      float s = 0.0;
      float a = 0.0;
      vec3  p = vec3(0.0);
      vec4  o = vec4(0.0);

      for (float i = 1.0; i <= 16.0; i++) {
        p = vec3(u * d, d + t * 10.0);
        vec4 cv = cos(0.2 * t + p.z / 40.0 + vec4(0.0, 33.0, 11.0, 0.0));
        mat2 rot = mat2(cv.x, cv.y, cv.z, cv.w);
        p.xy = rot * p.xy;
        s = 12.0 - length(p.xy);
        a = 0.01;
        for (int j = 0; j < 4; j++) {
          if (a >= 2.0) break;
          p  *= 0.9;
          float val = sin(0.3 * p.z + t + (p.x + p.y + p.z) / a);
          s  -= abs(val * a);
          a  += a;
        }
        d += s = 0.15 + 0.15 * abs(s);
        o += 1.0 / s;
      }
      return o * o * 10.0;
    }

    vec3 pathP(float z) {
      return vec3(1e2 * cos(z * vec2(0.005, 0.01)), z);
    }

    mat3 makeMat3(vec3 c0, vec3 c1, vec3 c2) {
      return mat3(c0.x, c1.x, c2.x,
                  c0.y, c1.y, c2.y,
                  c0.z, c1.z, c2.z);
    }

    void main() {

      float t = uTime;
      vec2 u = vUv * 2.0 - 1.0;

      vec3 camP = pathP(t * 200.0);
      vec3 Z    = normalize(pathP(t * 200.0 + 20.0) - camP);
      vec3 X    = normalize(vec3(Z.z, 0.0, -Z.x));

      vec4 cv2  = cos(cos(1.5 * t) * 2.0 + vec4(0.0, 33.0, 11.0, 0.0));
      mat2 rot2 = mat2(cv2.x, cv2.y, cv2.z, cv2.w);
      vec3 Du   = vec3(rot2 * u, 1.0);

      mat3 camMat = makeMat3(-X, cross(X, Z), Z);
      vec3 D = Du * camMat;

      vec2 v = (0.4 + 0.4 * sin(t * 32.0)) + u + (u.yx * 1.2 + 0.4 - vec2(-1.0, 0.1));

      vec4 o = vec4(0.0);
      float s = 0.0;
      vec3  p = camP;
      Z = camP;

      Z = normalize(pathP(t * 4e1 + 4.0) - camP);
      vec3 Xc = X;

      float lv = length(v);

      for (float i = 1.0; i <= 64.0; i++) {
        p  += D * s;
        Z   = p;
        Xc  = pathP(p.z);
        Z  += cos(Z.yzx * 0.3) * 3.0;
        s   = 16.0 * dot(sin(Z / 40.0), cos(Z.yzx / 70.0));
        s  -= dot(cos(Z * 2.0), vec3(1.5));
        s = 0.5 + 0.5 * abs(max(30.0 - length((Z - Xc).xy) + s, s));
        o += s + vec4(s, 2.0, 0.2, 0.0) / lv;
      }

      o = mix(o * o, cloud(u), length(u) / 2.0);
      o = tanh4(0.01 + o / 1e5 + 0.4 * dot(u, u));
      float gray = dot(o.rgb, vec3(0.299, 0.587, 0.114));
      gray = 1.0 - gray;
      gray = pow(gray, 0.5); // gamma < 1 pour plus de contraste
      o.rgb = vec3(clamp(gray, 0.0, 1.0));
      o.a = 1.0;
      gl_FragColor = o;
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

  program.uniforms.uTime.value += 0.0001 * 25 + 0.1 * a.fft[0]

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
