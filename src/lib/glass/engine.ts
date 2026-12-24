const VS = "attribute vec2 a;void main(){gl_Position=vec4(a,0.0,1.0);}";

const FS = `precision highp float;
uniform vec2 uRes;uniform float uDpr;uniform vec4 uR[14];uniform float uRad[14];uniform float uN;uniform vec2 uL;uniform float uTint;uniform vec2 uOff;uniform float uBlur;uniform float uTime;uniform vec3 uM;uniform float uMove;
vec3 paper(vec2 p){
 vec3 c=vec3(0.969,0.969,0.973);
 vec2 cc=floor(p/24.0)*24.0+12.0;
 float w=0.5+0.5*sin(dot(cc,vec2(0.0042,0.0029))-uTime*0.35);w*=uMove;
 vec2 v=cc-uM.xy;float dm=length(v);float k=uM.z*exp(-dm*dm/(110.0*110.0));
 vec2 ctr=cc+(dm>0.5?v/dm:vec2(0.0))*k*2.0*uMove;
 float d=length(p-ctr);float r=1.05+0.08*w+0.55*k;
 vec3 dc=mix(vec3(0.780,0.796,0.835),vec3(0.690,0.710,0.760),w*0.25);
 dc=mix(dc,vec3(0.137,0.263,0.604),clamp(k*0.45,0.0,0.45));
 c=mix(c,dc,1.0-smoothstep(r-0.45,r+0.45,d));
 c=mix(c,vec3(0.137,0.263,0.604),0.012*k);
 return c;}
float sdRR(vec2 p,vec2 b,float r){vec2 q=abs(p)-b+r;return length(max(q,0.0))+min(max(q.x,q.y),0.0)-r;}
void main(){
 vec2 p=vec2(gl_FragCoord.x,uRes.y*uDpr-gl_FragCoord.y)/uDpr;
 float d=1e5;vec2 c0=vec2(0.0);vec2 hb=vec2(1.0);float rr=0.0;
 for(int i=0;i<14;i++){if(float(i)>=uN)break;vec4 r=uR[i];vec2 h=r.zw*0.5;vec2 hc=r.xy+h;float di=sdRR(p-hc,h,uRad[i]);if(di<d){d=di;c0=hc;hb=h;rr=uRad[i];}}
 vec3 col=paper(p+uOff);
 if(d>0.0){float ds=sdRR(p-c0-vec2(0.0,10.0),hb,rr);col*=1.0-0.10*exp(-max(ds,0.0)/18.0);col*=1.0-0.06*exp(-d/3.0);}
 else{
  vec2 lp=p-c0;
  vec2 n=vec2(sdRR(lp+vec2(1.0,0.0),hb,rr)-sdRR(lp-vec2(1.0,0.0),hb,rr),sdRR(lp+vec2(0.0,1.0),hb,rr)-sdRR(lp-vec2(0.0,1.0),hb,rr));
  n=n/max(length(n),1e-4);
  float edge=clamp(-d/34.0,0.0,1.0);float bev=pow(1.0-edge,2.2);
  vec2 q=c0+(p-c0)*0.975-n*bev*40.0;
  q+=uOff;vec3 a=paper(q)*0.2;
  for(int k=0;k<8;k++){float t=float(k)*0.785398;a+=paper(q+vec2(cos(t),sin(t))*uBlur)*0.1;}
  float rC=paper(q-n*bev*4.0).r;float bC=paper(q+n*bev*4.0).b;
  a.r=mix(a.r,rC,0.6*bev);a.b=mix(a.b,bC,0.6*bev);
  col=mix(a,vec3(1.0),uTint);
  vec2 ld=uL-c0;float f=max(dot(n,ld/max(length(ld),1.0)),0.0);
  float rim=1.0-smoothstep(0.0,2.2,-d);
  col+=rim*(0.22+0.55*f);
  col+=(1.0-smoothstep(0.0,14.0,-d))*f*0.07;
  col-=rim*(1.0-f)*0.05;
 }
 gl_FragColor=vec4(clamp(col,0.0,1.0),1.0);}`;

const UNIFORMS = ["uRes", "uDpr", "uR", "uRad", "uN", "uL", "uTint", "uOff", "uBlur", "uTime", "uM", "uMove"] as const;

type Pointer = { x: number; y: number; s: number };

const shared: { pointer: Pointer } = { pointer: { x: -9999, y: -9999, s: 0 } };

export type GlassHandle = { destroy: () => void; refresh: () => void };

function compile(gl: WebGLRenderingContext, type: number, src: string) {
  const s = gl.createShader(type)!;
  gl.shaderSource(s, src);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) ?? "shader");
  return s;
}

export function mountGlass(root: HTMLElement, canvas: HTMLCanvasElement, opts: { menu?: boolean } = {}): GlassHandle | null {
  const gl = canvas.getContext("webgl", { antialias: false, alpha: true, premultipliedAlpha: false });
  if (!gl) {
    root.classList.add("no-webgl");
    return null;
  }
  let prog: WebGLProgram;
  try {
    prog = gl.createProgram()!;
    gl.attachShader(prog, compile(gl, gl.VERTEX_SHADER, VS));
    gl.attachShader(prog, compile(gl, gl.FRAGMENT_SHADER, FS));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error("link");
  } catch {
    root.classList.add("no-webgl");
    return null;
  }
  root.classList.remove("no-webgl");
  root.classList.add("has-webgl");
  gl.useProgram(prog);
  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, "a");
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const U = Object.fromEntries(UNIFORMS.map((k) => [k, gl.getUniformLocation(prog, k)])) as Record<(typeof UNIFORMS)[number], WebGLUniformLocation | null>;

  const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  const lessGlass = window.matchMedia("(prefers-reduced-transparency: reduce)");
  let light: [number, number] = [-400, -500];
  let raf = 0;
  let busyUntil = 0;
  let lastT = performance.now();
  let lastAmbient = 0;
  let onScreen = true;
  let lost = false;
  const spring = { x: -9999, y: -9999, s: 0, vx: 0, vy: 0, vs: 0, tx: -9999, ty: -9999, ts: 0 };

  function stepSpring(elapsed: number) {
    const w = (2 * Math.PI) / 0.22;
    const steps = Math.max(1, Math.ceil(elapsed / 0.008));
    const dt = elapsed / steps;
    for (const k of ["x", "y", "s"] as const) {
      const t = spring[`t${k}`];
      const vk = `v${k}` as const;
      if (k !== "s" && spring[k] < -9000) {
        spring[k] = t;
        continue;
      }
      for (let i = 0; i < steps; i++) {
        const a = -w * w * (spring[k] - t) - 2 * w * spring[vk];
        spring[vk] += a * dt;
        spring[k] += spring[vk] * dt;
      }
    }
    return Math.abs(spring.x - spring.tx) + Math.abs(spring.y - spring.ty) + Math.abs(spring.s - spring.ts) * 100 > 0.3;
  }

  function draw() {
    raf = 0;
    if (lost) return;
    const cr = canvas.getBoundingClientRect();
    const w = Math.max(1, Math.round(cr.width));
    const h = Math.max(1, Math.round(cr.height));
    const pw = Math.round(w * dpr);
    const ph = Math.round(h * dpr);
    if (canvas.width !== pw || canvas.height !== ph) {
      canvas.width = pw;
      canvas.height = ph;
    }
    const R = new Float32Array(56);
    const Rad = new Float32Array(14);
    let n = 0;
    const els = root.querySelectorAll<HTMLElement>("[data-glass]");
    for (let i = 0; i < els.length && n < 14; i++) {
      const el = els[i];
      const owner = el.closest("[data-glass-menu]");
      if (!opts.menu && owner) continue;
      if (opts.menu && owner !== root) continue;
      const b = el.getBoundingClientRect();
      if (b.width < 2 || b.height < 2) continue;
      if (b.bottom < cr.top - 40 || b.top > cr.bottom + 40 || b.right < cr.left - 40 || b.left > cr.right + 40) continue;
      R[n * 4] = b.left - cr.left;
      R[n * 4 + 1] = b.top - cr.top;
      R[n * 4 + 2] = b.width;
      R[n * 4 + 3] = b.height;
      const rs = parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0;
      Rad[n] = Math.min(rs, b.width / 2, b.height / 2);
      n++;
    }
    const now = performance.now();
    const dt = Math.min(0.05, (now - lastT) / 1000);
    lastT = now;
    let moving = false;
    if (!opts.menu) {
      if (reduce.matches) {
        spring.x = spring.tx;
        spring.y = spring.ty;
        spring.s = spring.ts;
      } else moving = stepSpring(dt);
      shared.pointer = { x: spring.x, y: spring.y, s: spring.s };
    }
    const ptr = shared.pointer;
    gl!.viewport(0, 0, pw, ph);
    gl!.uniform2f(U.uRes, w, h);
    gl!.uniform1f(U.uDpr, dpr);
    gl!.uniform4fv(U.uR, R);
    gl!.uniform1fv(U.uRad, Rad);
    gl!.uniform1f(U.uN, n);
    gl!.uniform2f(U.uL, light[0] - cr.left, light[1] - cr.top);
    gl!.uniform1f(U.uTint, lessGlass.matches ? 0.92 : opts.menu ? 0.62 : 0.4);
    gl!.uniform2f(U.uOff, cr.left + window.scrollX, cr.top + window.scrollY);
    gl!.uniform1f(U.uBlur, opts.menu ? 10.0 : 3.5);
    gl!.uniform1f(U.uTime, now / 1000);
    gl!.uniform3f(U.uM, ptr.x, ptr.y, ptr.s);
    gl!.uniform1f(U.uMove, reduce.matches ? 0 : 1);
    gl!.drawArrays(gl!.TRIANGLES, 0, 3);
    if (now < busyUntil || moving) {
      raf = requestAnimationFrame(draw);
      return;
    }
    if (onScreen && !reduce.matches && !document.hidden) {
      const tick = (ts: number) => {
        if (ts - lastAmbient < 33) {
          raf = requestAnimationFrame(tick);
          return;
        }
        lastAmbient = ts;
        draw();
      };
      raf = requestAnimationFrame(tick);
    }
  }

  function req(ms = 0) {
    if (ms) busyUntil = Math.max(busyUntil, performance.now() + ms);
    if (!raf) raf = requestAnimationFrame(draw);
  }

  function onMove(e: PointerEvent) {
    if (!opts.menu) {
      spring.tx = e.clientX + window.scrollX;
      spring.ty = e.clientY + window.scrollY;
      spring.ts = e.pointerType === "touch" ? 0 : 1;
    }
    if (!reduce.matches) light = [e.clientX, e.clientY];
    req();
  }
  function onLeave() {
    if (!opts.menu) {
      spring.ts = 0;
      req();
    }
  }
  const onAnim = () => req(reduce.matches ? 0 : 1600);
  const onAny = () => req();
  const onVis = () => req();
  const onLost = (e: Event) => {
    e.preventDefault();
    lost = true;
  };
  const onRestored = () => {
    lost = false;
    req();
  };

  const target: HTMLElement | Document = opts.menu ? root : document;
  target.addEventListener("pointermove", onMove as EventListener);
  document.documentElement.addEventListener("pointerleave", onLeave);
  root.addEventListener("animationstart", onAnim);
  root.addEventListener("transitionrun", onAnim);
  window.addEventListener("scroll", onAny, { passive: true, capture: true });
  window.addEventListener("resize", onAny);
  document.addEventListener("visibilitychange", onVis);
  canvas.addEventListener("webglcontextlost", onLost);
  canvas.addEventListener("webglcontextrestored", onRestored);
  const ro = new ResizeObserver(onAny);
  ro.observe(root);
  const mo = new MutationObserver(() => req(400));
  mo.observe(root, { subtree: true, childList: true, attributes: true, attributeFilter: ["style", "class", "data-glass", "open"] });
  const io = new IntersectionObserver((es) => {
    onScreen = es[0]?.isIntersecting ?? true;
    if (onScreen) req();
  });
  io.observe(canvas);
  if (document.fonts?.ready) document.fonts.ready.then(onAny).catch(() => {});
  req(600);

  return {
    refresh: () => req(400),
    destroy: () => {
      target.removeEventListener("pointermove", onMove as EventListener);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      root.removeEventListener("animationstart", onAnim);
      root.removeEventListener("transitionrun", onAnim);
      window.removeEventListener("scroll", onAny, true);
      window.removeEventListener("resize", onAny);
      document.removeEventListener("visibilitychange", onVis);
      canvas.removeEventListener("webglcontextlost", onLost);
      canvas.removeEventListener("webglcontextrestored", onRestored);
      ro.disconnect();
      mo.disconnect();
      io.disconnect();
      if (raf) cancelAnimationFrame(raf);
    },
  };
}
