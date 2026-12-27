// Home backdrop at full level: 5 depth-sorted 3D WebGL light-ribbon sheets
// along the Daylight Ribbon spectrum with normal-derived specular sheen,
// subtle caustics, and damped pointer/scroll parallax.
// Contract (docs/scenes.md): mount(art, {lost}) returns {play, pause, destroy}
// and throws when it cannot draw.

const VERTEX = "attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}";

const FRAGMENT = `precision highp float;
uniform vec2 uRes;
uniform float uT;
uniform vec2 uPtr;
uniform float uScr;
uniform vec3 cBg, cS1, cS3, cS5, cS8, cM1, cM4;

// Smooth Daylight Ribbon spectrum lookup (cyan -> indigo -> magenta -> amber)
vec3 spectrum(float s) {
  s = clamp(s, 0.0, 1.0);
  vec3 a = mix(cS1, cS3, smoothstep(0.0, 0.36, s));
  vec3 b = mix(a, cS5, smoothstep(0.32, 0.70, s));
  return mix(b, cS8, smoothstep(0.66, 1.0, s));
}

// 3D ribbon wave height at world (x, z) and time t
float waveH(float x, float z, float t, float seed) {
  float w1 = sin(x * 1.45 + z * 0.72 + t * 0.55 + seed) * 0.17;
  float w2 = sin(x * 2.85 - z * 1.15 - t * 0.42 + seed * 1.7) * 0.068;
  float w3 = cos(x * 0.78 + z * 1.65 + t * 0.31 - seed * 0.8) * 0.095;
  float w4 = sin(x * 4.6 + z * 0.55 + t * 0.78 + w1 * 3.2) * 0.022;
  return w1 + w2 + w3 + w4;
}

// Analytical gradient (dh/dx, dh/dz) for crisp normal-derived lighting
vec2 waveGrad(float x, float z, float t, float seed) {
  float e = 0.015;
  float h0 = waveH(x, z, t, seed);
  return vec2(
    (waveH(x + e, z, t, seed) - h0) / e,
    (waveH(x, z + e, t, seed) - h0) / e
  );
}

void main() {
  vec2 uv = gl_FragCoord.xy / uRes;
  float aspect = uRes.x / max(uRes.y, 1.0);
  vec2 ndc = (uv - 0.5) * vec2(aspect, 1.0);
  float t = uT * 0.65;

  // Perspective camera ray with subtle pointer & scroll parallax
  vec3 rd = normalize(vec3(ndc.x + uPtr.x * 0.06, ndc.y - uPtr.y * 0.045, -1.35));
  vec3 lightDir = normalize(vec3(0.38 + uPtr.x * 0.25, 0.82, 0.45));
  vec3 viewDir = normalize(vec3(-rd.xy, 1.0));
  vec3 halfVec = normalize(lightDir + viewDir);

  // Soft luminous daylight sky backdrop
  vec3 col = mix(cBg, mix(cM1, cM4, uv.x) * 0.22 + cBg * 0.78, smoothstep(0.0, 1.0, uv.y * 0.75 + uv.x * 0.25));

  // 5 depth-sorted volumetric ribbon sheets (far -> near)
  for (int i = 0; i < 5; i++) {
    float fi = float(i);
    float depth = 3.15 - fi * 0.48;          // z: 3.15 (far) -> 1.23 (near)
    float nearness = fi / 4.0;               // 0 = far, 1 = near
    float seed = fi * 1.42 + 0.6;

    // Perspective projection onto depth plane with parallax
    vec2 p = ndc * depth;
    p.x += uPtr.x * (0.24 / depth) + fi * 0.35;
    p.y += uPtr.y * (0.14 / depth) - uScr * (0.28 / depth);

    // Ribbon baseline diagonal sweep + 3D wave height
    float sweep = p.y - p.x * 0.24 - (0.58 - fi * 0.34);
    float h = waveH(p.x, depth, t + fi * 0.28, seed);
    float d = sweep - h;

    // Surface normal from wave gradient
    vec2 g = waveGrad(p.x, depth, t + fi * 0.28, seed);
    vec3 N = normalize(vec3(-g.x, 1.0, -g.y * 0.85));

    // Specular sheen + Fresnel rim
    float ndh = max(dot(N, halfVec), 0.0);
    float spec = pow(ndh, 18.0 + nearness * 14.0) * (0.28 + nearness * 0.22);
    float fresnel = pow(1.0 - max(dot(N, viewDir), 0.0), 3.0) * 0.35;

    // Subtle refracted caustic filaments travelling along the wave folds
    float cPhase = p.x * 2.2 - p.y * 1.4 + h * 5.5 - t * 0.48 + fi * 0.9;
    float caustic = pow(max(0.0, 1.0 - abs(sin(cPhase)) * 1.65), 4.0) * (0.14 + nearness * 0.14);

    // Spectrum tint shifted by layer depth and horizontal flow
    float sPos = fract(uv.x * 0.72 + nearness * 0.26 + 0.08 * sin(t * 0.35 + fi));
    vec3 tint = spectrum(sPos);
    tint = mix(tint, cM4, (1.0 - nearness) * 0.32);

    // Soft volumetric body above the ridge + crisp luminous lower-edge hairline
    float px = (1.35 * depth) / max(uRes.y, 1.0);
    float body = smoothstep(-px * 1.4, px * 1.6, d) * exp(-max(d, 0.0) * (1.85 + nearness * 0.9));
    float alpha = body * (0.42 + nearness * 0.34);

    vec3 sheetCol = tint + vec3(spec + fresnel * 0.45) + mix(cS1, vec3(1.0), 0.6) * caustic;
    // Atmospheric perspective softens far sheets toward canvas
    sheetCol = mix(cBg, sheetCol, 0.62 + nearness * 0.38);
    col = mix(col, sheetCol, clamp(alpha, 0.0, 0.92));

    // Crisp luminous ridge hairline along d = 0
    float edge = (1.0 - smoothstep(px * 0.6, px * 2.6, abs(d))) * (0.52 + nearness * 0.38);
    col = mix(col, vec3(1.0), edge);
  }

  // Subtle film grain + 8-bit anti-banding dither
  float grain = fract(sin(dot(gl_FragCoord.xy + fract(uT * 0.13) * 37.0, vec2(12.9898, 78.233))) * 43758.5453);
  col += (grain - 0.5) * 0.014;

  gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}`;

function parseHex(hex, fallback) {
  const clean = (hex || "").trim().replace("#", "");
  const h = clean.length === 6 ? clean : fallback;
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
}

export default function mount(art, { lost }) {
  const canvas = document.createElement("canvas");
  // A software renderer counts as a failed start, so the scene falls to lite.
  const gl = canvas.getContext("webgl", {
    antialias: false,
    alpha: false,
    failIfMajorPerformanceCaveat: true,
  });
  if (!gl) throw new Error("no webgl");

  const compile = (type, source) => {
    const s = gl.createShader(type);
    gl.shaderSource(s, source);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
      gl.deleteShader(s);
      throw new Error("shader");
    }
    return s;
  };

  const vs = compile(gl.VERTEX_SHADER, VERTEX);
  const fs = compile(gl.FRAGMENT_SHADER, FRAGMENT);
  const program = gl.createProgram();
  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    throw new Error("link");
  }
  gl.useProgram(program);

  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const pLoc = gl.getAttribLocation(program, "p");
  gl.enableVertexAttribArray(pLoc);
  gl.vertexAttribPointer(pLoc, 2, gl.FLOAT, false, 0, 0);

  const style = getComputedStyle(art);
  const tokens = [
    ["cBg", "--ds-canvas", "f6f9fc"],
    ["cS1", "--ds-stop-1", "08bdf2"],
    ["cS3", "--ds-stop-3", "5a52f2"],
    ["cS5", "--ds-stop-5", "cc39c6"],
    ["cS8", "--ds-stop-8", "ffa51c"],
    ["cM1", "--ds-mesh-1", "55d6ff"],
    ["cM4", "--ds-mesh-4", "d6c0ff"],
  ];
  for (const [uni, prop, fb] of tokens) {
    gl.uniform3fv(gl.getUniformLocation(program, uni), parseHex(style.getPropertyValue(prop), fb));
  }

  const uRes = gl.getUniformLocation(program, "uRes");
  const uT = gl.getUniformLocation(program, "uT");
  const uPtr = gl.getUniformLocation(program, "uPtr");
  const uScr = gl.getUniformLocation(program, "uScr");

  let clock = 14; // a balanced, luminous first frame
  let last = null;
  let frame = 0;

  // Damped pointer & scroll parallax state
  let px = 0, py = 0, tx = 0, ty = 0;
  let ps = 0, ts = Math.min(1.5, Math.max(-0.5, window.scrollY / Math.max(window.innerHeight, 1)));
  ps = ts;

  const finePointer = window.matchMedia?.("(pointer: fine)").matches;
  const onPointerMove = (e) => {
    if (e.pointerType === "touch") return;
    const w = window.innerWidth || 1;
    const h = window.innerHeight || 1;
    tx = (e.clientX / w - 0.5) * 2;
    ty = (e.clientY / h - 0.5) * 2;
  };
  const onScroll = () => {
    ts = Math.min(1.5, Math.max(-0.5, window.scrollY / Math.max(window.innerHeight, 1)));
  };

  if (finePointer) window.addEventListener("pointermove", onPointerMove, { passive: true });
  window.addEventListener("scroll", onScroll, { passive: true });

  const draw = () => {
    const scale = Math.min(window.devicePixelRatio || 1, 1.5);
    const width = Math.round(art.clientWidth * scale);
    const height = Math.round(art.clientHeight * scale);
    if (!width || !height) return;
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
      gl.viewport(0, 0, width, height);
    }
    gl.uniform2f(uRes, width, height);
    gl.uniform1f(uT, clock);
    gl.uniform2f(uPtr, px, py);
    gl.uniform1f(uScr, ps);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };

  const tick = (now) => {
    const dt = last !== null ? Math.min(0.05, (now - last) / 1000) : 0;
    last = now;
    clock += dt;
    const damp = 1 - Math.exp(-dt * 5.5);
    px += (tx - px) * damp;
    py += (ty - py) * damp;
    ps += (ts - ps) * damp;
    draw();
    frame = requestAnimationFrame(tick);
  };

  const pause = () => {
    cancelAnimationFrame(frame);
    frame = 0;
    last = null;
  };

  const onContextLost = (e) => {
    e.preventDefault();
    pause();
    lost();
  };
  canvas.addEventListener("webglcontextlost", onContextLost);

  art.append(canvas);
  draw();
  const resized = new ResizeObserver(draw);
  resized.observe(art);

  return {
    play() {
      if (!frame) frame = requestAnimationFrame(tick);
    },
    pause,
    destroy() {
      pause();
      resized.disconnect();
      if (finePointer) window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("scroll", onScroll);
      canvas.removeEventListener("webglcontextlost", onContextLost);
      gl.deleteBuffer(buf);
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      canvas.remove();
    },
  };
}
