// The MH logo as a floor of real works, seen by a free camera. One full-screen shader pass:
// ray -> plane z=0 (logo mask + tile atlas), plus a few tiles hovering above it with shadows.
const VS = `#version 300 es
in vec2 p; void main(){ gl_Position=vec4(p,0.,1.); }`;
const FS = `#version 300 es
precision highp float; precision highp sampler2D;
uniform vec2 res; uniform vec3 cam; uniform mat3 rot; uniform float foc, solid, lift, cell, dim;
uniform sampler2D atlas, mask; uniform vec4 fly[12]; uniform int nfly; uniform vec3 navy;
out vec4 o;
const vec2 LS=vec2(580.,550.);
vec3 tile(float id, vec2 f, vec2 dx, vec2 dy){
  vec2 c=vec2(mod(id,10.),floor(id/10.)); vec2 g=clamp(f,.012,.988);
  return textureGrad(atlas,(c+g)/10.,dx/10.,dy/10.).rgb; }
float idOf(vec2 c){ return mod(c.x*37.+c.y*11.+floor(c.x*c.y*.5)*3.,100.); }
void main(){
  vec2 q=(gl_FragCoord.xy-.5*res)*vec2(1.,-1.);
  vec3 d=rot*vec3(q/foc,1.);
  vec4 col=vec4(0.);
  if(d.z<-1e-4){                       // camera sits at +z and looks down
    float s=-cam.z/d.z; vec2 P=cam.xy+d.xy*s; vec2 uv=P/LS;
    vec2 fw=max(fwidth(P),1e-4);
    vec2 dx=dFdx(P)/cell, dy=dFdy(P)/cell;
    float m=textureGrad(mask,uv,dFdx(uv),dFdy(uv)).r;
    float w=max(fwidth(m),.02); m=smoothstep(.5-w,.5+w,m);
    if(uv.x<0.||uv.y<0.||uv.x>1.||uv.y>1.) m=0.;
    vec2 c=floor(P/cell), f=fract(P/cell);
    vec2 e=min(f,1.-f)*cell; vec2 aw=fw;
    float gap=smoothstep(.35-aw.x,.35+aw.x,e.x)*smoothstep(.35-aw.y,.35+aw.y,e.y);
    float far=smoothstep(1.2,.5,max(aw.x,aw.y));
    if(m>0.){ vec3 t=mix(navy,tile(idOf(c),f,dx,dy),mix(.86,gap,far)); col=vec4(mix(t,navy,solid),1.)*m; }
    float sh=0.;                       // soft shadow of each hovering tile on the floor (and past its edge)
    for(int i=0;i<nfly;i++){ float h=fly[i].z*lift; if(h<.05) continue;
      vec2 r=abs(P-(fly[i].xy+vec2(.5)*cell+vec2(.45,.6)*h))-.5*cell; float b=.6+h*.28;
      sh=max(sh,.5*smoothstep(b,-b,max(r.x,r.y))); }
    col=vec4(col.rgb*(1.-sh),col.a+(1.-col.a)*sh*.55);
    float best=1e9;
    for(int i=0;i<nfly;i++){ float h=fly[i].z*lift; if(h<.05) continue;
      float s2=(h-cam.z)/d.z; if(s2<=0.) continue; vec2 Q=cam.xy+d.xy*s2-fly[i].xy; vec2 g=Q/cell;
      vec2 e2=min(g,1.-g)*cell; float a2=max(fw.x,fw.y)*s2/s; float a=smoothstep(-a2,a2,min(e2.x,e2.y));
      if(a>0.&&s2<best){ if(a>.9)best=s2; vec3 k=tile(fly[i].w,g,dx*s2/s,dy*s2/s); col=vec4(mix(col.rgb,k,a),mix(col.a,1.,a)); } }
  }
  o=col*dim;
}`;
export function makeMosaic(W, H, atlasImg, logoPath) {
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const gl = cv.getContext('webgl2', { premultipliedAlpha: true, alpha: true, preserveDrawingBuffer: true });
  const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); return x; };
  const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr); gl.useProgram(pr);
  const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.bindAttribLocation(pr, 0, 'p'); gl.vertexAttribPointer(gl.getAttribLocation(pr, 'p'), 2, gl.FLOAT, false, 0, 0);
  const tex = (unit, src) => { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src); gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); };
  tex(0, atlasImg);
  const mk = document.createElement('canvas'); mk.width = 2320; mk.height = 2200; const m = mk.getContext('2d');
  m.fillStyle = '#000'; m.fillRect(0, 0, 2320, 2200); m.scale(4, 4); m.fillStyle = '#fff'; m.filter = 'blur(2px)'; m.fill(logoPath, 'evenodd'); tex(1, mk);
  const U = (n) => gl.getUniformLocation(pr, n);
  gl.uniform1i(U('atlas'), 0); gl.uniform1i(U('mask'), 1); gl.uniform2f(U('res'), W, H); gl.uniform3f(U('navy'), 14 / 255, 18 / 255, 64 / 255);
  gl.viewport(0, 0, W, H);
  const L = Object.fromEntries(['cam', 'rot', 'foc', 'solid', 'lift', 'cell', 'dim', 'fly', 'nfly'].map((n) => [n, U(n)]));
  // look: {x,y: point on the floor under the lens, dist, pitch (0 = top down), yaw, roll}
  return (o) => {
    const { x, y, dist, pitch = 0, yaw = 0, solid = 0, lift = 0, fly = [], foc = 1500, cell = 16 } = o;
    const cp = Math.cos(pitch), sp = Math.sin(pitch), cy = Math.cos(yaw), sy = Math.sin(yaw);
    const R = [cy, sy, 0], F = [-sp * -sy, -sp * cy, -cp], D = [-sy * cp, cy * cp, -sp];   // right, forward, screen-down
    gl.uniform3f(L.cam, x - F[0] * dist, y - F[1] * dist, -F[2] * dist);
    gl.uniformMatrix3fv(L.rot, false, [...R, ...D, ...F]);
    gl.uniform1f(L.foc, foc); gl.uniform1f(L.solid, solid); gl.uniform1f(L.lift, lift); gl.uniform1f(L.cell, cell); gl.uniform1f(L.dim, 1);
    const a = new Float32Array(48), up = fly.filter((f) => f[2] * lift > 0.05).slice(0, 12); gl.uniform1i(L.nfly, up.length); up.forEach((f, i) => a.set(f, i * 4)); gl.uniform4fv(L.fly, a);
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.TRIANGLES, 0, 3);
    return cv;
  };
}
