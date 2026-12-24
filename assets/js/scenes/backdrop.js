// The home backdrop at the full level: one full-screen shader in plain WebGL,
// the same three sheets of light as layouts/partials/scenes/backdrop.html.
// Contract (docs/scenes.md): mount(art, {lost}) returns {play, pause, destroy}
// and throws when it cannot draw.
const VERTEX = "attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}";
const FRAGMENT = `precision highp float;
uniform vec2 uRes;uniform float uT;
uniform vec3 c0,c1,c2,c3,c4;
// one translucent sheet: a crisp lower edge with a hairline of light, fading upward
vec3 sheet(vec3 col,vec3 tint,float d,float fall,float str){
  float px=1.2/uRes.y;
  col=mix(col,tint,smoothstep(-px,px,d)*exp(-max(d,0.0)*fall)*str);
  return mix(col,vec3(1.0),(1.0-smoothstep(px,px*2.2,abs(d)))*0.9);
}
void main(){
  vec2 uv=gl_FragCoord.xy/uRes;float t=uT*0.6;float x=uv.x;
  float base=uv.y-0.3*x;
  vec3 col=c0;
  col=sheet(col,c4,base-(0.56+0.112*sin(x*4.1+t)+0.028*sin(x*9.0-t*0.6)),2.8,0.9);
  col=sheet(col,c3,base-(0.28+0.13*sin(x*3.3-t*0.85+1.7)),3.4,1.0);
  col=sheet(col,mix(c2,c1,smoothstep(0.5,1.04,x+0.12*sin(t*0.55))),base-(-0.01+0.07*sin(x*3.9+t*0.75+3.6)),3.4,0.96);
  col=mix(col,vec3(1.0),0.2*smoothstep(0.26,0.0,abs(fract(t*0.11-x*0.75+uv.y*0.3)-0.5)));
  col+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-0.5)/255.0;
  gl_FragColor=vec4(col,1.0);
}`;

export default function mount(art, { lost }) {
  const canvas = document.createElement("canvas");
  // A software renderer counts as a failed start, so the scene falls to lite.
  const gl = canvas.getContext("webgl", { antialias: false, alpha: false, failIfMajorPerformanceCaveat: true });
  if (!gl) throw new Error("no webgl");

  const shader = (type, source) => {
    const s = gl.createShader(type);
    gl.shaderSource(s, source);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error("shader");
    return s;
  };
  const program = gl.createProgram();
  gl.attachShader(program, shader(gl.VERTEX_SHADER, VERTEX));
  gl.attachShader(program, shader(gl.FRAGMENT_SHADER, FRAGMENT));
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error("link");
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const p = gl.getAttribLocation(program, "p");
  gl.enableVertexAttribArray(p);
  gl.vertexAttribPointer(p, 2, gl.FLOAT, false, 0, 0);

  const style = getComputedStyle(art);
  ["--ds-canvas", "--ds-mesh-1", "--ds-mesh-2", "--ds-mesh-3", "--ds-mesh-4"].forEach((name, i) => {
    const hex = style.getPropertyValue(name).trim().replace("#", "");
    const rgb = [0, 2, 4].map((at) => parseInt(hex.substr(at, 2), 16) / 255);
    gl.uniform3fv(gl.getUniformLocation(program, "c" + i), rgb);
  });
  const uRes = gl.getUniformLocation(program, "uRes");
  const uT = gl.getUniformLocation(program, "uT");

  let clock = 14; // a good-looking first frame
  let last = null;
  let frame = 0;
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
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  const tick = (now) => {
    if (last !== null) clock += Math.min(0.05, (now - last) / 1000);
    last = now;
    draw();
    frame = requestAnimationFrame(tick);
  };
  const pause = () => {
    cancelAnimationFrame(frame);
    frame = 0;
    last = null;
  };

  art.append(canvas);
  draw();
  const resized = new ResizeObserver(draw);
  resized.observe(art);
  canvas.addEventListener("webglcontextlost", (e) => {
    e.preventDefault();
    lost();
  });

  return {
    play() {
      if (!frame) frame = requestAnimationFrame(tick);
    },
    pause,
    destroy() {
      pause();
      resized.disconnect();
      canvas.remove();
    },
  };
}
