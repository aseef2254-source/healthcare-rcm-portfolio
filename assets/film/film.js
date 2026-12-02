/** Original procedural brand film. No runtime dependencies or external assets. */
export const duration = 24;
export const chapters = Object.freeze(['Fragmentation', 'Investigation', 'Intelligence', 'Resolution', 'Prevention', 'Identity']);
export const motion = Object.freeze({ micro: 160, state: 280, reveal: 640, editorial: 900, cinematic: 1500, ease: 'cubic-bezier(.22,1,.36,1)' });
const TAU = Math.PI * 2;
const N = 17;
const clamp = (value, low = 0, high = 1) => Math.min(high, Math.max(low, value));
const mix = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, value) => { const t = clamp((value - a) / (b - a)); return t * t * (3 - 2 * t); };
const hash = i => { const v = Math.sin(i * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
const lerp = (a, b, t) => a.map((value, i) => mix(value, b[i], t));
const add = (a, b) => a.map((value, i) => value + b[i]);
const curve = (a, b, c, d, t) => a.map((_, i) => (1-t)**3*a[i]+3*(1-t)**2*t*b[i]+3*(1-t)*t*t*c[i]+t**3*d[i]);
const range = (a, b, count) => Array.from({ length: count }, (_, i) => mix(a, b, i / (count - 1)));
const rgba = (r, g, b, a = 255) => `rgba(${r},${g},${b},${clamp(a / 255)})`;

function scene(time) {
  const ordered = smooth(7.6, 15.4, time);
  const identity = smooth(19.4, 22.8, time);
  return {
    ordered, identity,
    yaw: .33 + .22 * Math.sin(time * .12 - .3) - .32 * smooth(19.5, 24, time),
    pitch: .22 + .06 * Math.sin(time * .11),
    distance: 6.6 + 1.4 * smooth(0, 16, time) + .45 * identity,
    nodes: Array.from({ length: N }, (_, i) => {
      const theta = i / N * TAU - .4;
      const radius = 2.45 + (hash(i) - .5) * 1.3;
      const initial = [Math.cos(theta) * radius, Math.sin(theta) * radius * .8, (hash(i + 30) - .5) * 2.5];
      const ring = [Math.cos(theta) * 2.25, Math.sin(theta) * 2.25, .18 * Math.sin(theta * 3)];
      const center = lerp(initial, ring, ordered);
      center[1] += (1 - ordered) * .055 * Math.sin(time * .5 + i);
      return { center, theta, index: i, roll: mix(theta + (hash(i + 60) - .5) * 1.6, theta, ordered), tilt: mix((hash(i + 100) - .5) * 1.1, .08 * Math.sin(theta), ordered) };
    })
  };
}

/** Draw one deterministic frame. Public for still rendering and visual QA. */
export function renderFilmFrame(canvas, seconds, options = {}) {
  const context = canvas.getContext('2d', { alpha: false });
  if (!context) return false;
  const rect = canvas.getBoundingClientRect();
  const w = Math.max(1, rect.width || canvas.width || 1280);
  const h = Math.max(1, rect.height || canvas.height || 720);
  const dpr = Math.min(options.pixelRatio || window.devicePixelRatio || 1, 1.5);
  const targetW = Math.round(w * dpr), targetH = Math.round(h * dpr);
  if (canvas.width !== targetW || canvas.height !== targetH) { canvas.width = targetW; canvas.height = targetH; }
  context.setTransform(dpr, 0, 0, dpr, 0, 0);
  const time = clamp(Number(seconds) || 0, 0, duration);
  const state = scene(time);
  const unit = Math.max(.5, Math.min(w / 1280, h / 720));
  const height = Math.min(h, w * .75);
  const project = point => {
    let [x, y, z] = point;
    const cy = Math.cos(state.yaw), sy = Math.sin(state.yaw);
    [x, z] = [x * cy + z * sy, -x * sy + z * cy];
    const cp = Math.cos(state.pitch), sp = Math.sin(state.pitch);
    [y, z] = [y * cp - z * sp, y * sp + z * cp];
    const focal = height * 1.06 / (state.distance + z);
    return [w * .55 + x * focal, h * .49 - y * focal, z];
  };
  const local = (node, x, y, z) => {
    const ct = Math.cos(node.tilt), st = Math.sin(node.tilt);
    [x, z] = [x * ct + z * st, -x * st + z * ct];
    const cr = Math.cos(node.roll), sr = Math.sin(node.roll);
    return add(node.center, [x * cr - y * sr, x * sr + y * cr, z]);
  };
  const path = (points, close = false, projected = false) => {
    context.beginPath();
    points.forEach((point, i) => { const p = projected ? point : project(point); i ? context.lineTo(p[0], p[1]) : context.moveTo(p[0], p[1]); });
    if (close) context.closePath();
  };
  const line = (points, color, width = 1, glow = 0, projected = false) => {
    if (points.length < 2) return;
    path(points, false, projected);
    context.lineWidth = Math.max(.45, width * unit);
    context.strokeStyle = color;
    context.lineJoin = 'round';
    context.lineCap = 'round';
    context.shadowBlur = glow * unit;
    context.shadowColor = color;
    context.stroke();
    context.shadowBlur = 0;
  };
  const polygon = (points, color, projected = false) => { path(points, true, projected); context.fillStyle = color; context.fill(); };

  context.fillStyle = '#050f0f'; context.fillRect(0, 0, w, h);
  const wash = context.createRadialGradient(w*.57,h*.43,0,w*.57,h*.43,w*.48);
  wash.addColorStop(0,'#15382e'); wash.addColorStop(.55,'#0c2421');wash.addColorStop(1,'#050f0f');
  context.fillStyle = wash;context.fillRect(0,0,w,h);
  for (const x of [-5,-3,-1,1,3,5]) line(range(-2,9,25).map(z=>[x,-2.85,z]),rgba(72,112,99,14),.6);
  for (const z of [-1,1,3,5,7,9]) line([[-6,-2.85,z],[6,-2.85,z]],rgba(72,112,99,13),.6);
  const floor = project([0,-2.75,0]);
  context.save(); context.translate(floor[0],floor[1]);context.scale(1,.16);
  const shadow=context.createRadialGradient(0,0,0,0,0,w*.22);shadow.addColorStop(0,'#000807bb');shadow.addColorStop(1,'#00080700');context.fillStyle=shadow;context.beginPath();context.arc(0,0,w*.22,0,TAU);context.fill();context.restore();

  for (const node of state.nodes) {
    const i=node.index, next=state.nodes[(i+1)%N];
    const a=node.center, end=next.center, c1=lerp(a,[0,0,-.35],.28), c2=lerp(end,[0,0,-.35],.28);
    const connected=smooth(7.8+i*.12,12.8+i*.12,time), limit=mix(.34,1,connected);
    const alpha=mix(42,125,connected);
    for(let lane=0;lane<3;lane++) {
      const points=range(0,limit,20).map(u=>{const p=curve(a,c1,c2,end,u);p[2]+=(lane-1)*.055;return p;});
      line(points,rgba(83,206,162,alpha+30),.75,5);
    }
    if(time>9) {
      const phase=(time*.13+i*.137)%1;
      line(range(phase,Math.min(1,phase+.07),7).map(u=>curve(a,c1,c2,end,u)),rgba(202,255,222,225),1.25,7);
    }
  }
  const hub=smooth(8.1,13.5,time);
  for(let i=0;i<N;i+=2) {
    const node=state.nodes[i],a=node.center,theta=node.theta,end=[Math.cos(theta)*1.08,Math.sin(theta)*1.08,.04];
    const c1=[a[0]*.8,a[1]*.8,-.38],c2=[end[0]*1.1,end[1]*1.1,.25];
    line(range(0,hub,26).map(u=>curve(a,c1,c2,end,u)),rgba(93,178,143,hub*130),.65,4);
  }
  const reveal=.35+.65*smooth(5,13,time);
  for(let j=0;j<96;j++) {
    const a=j/96*TAU,b=(j+1)/96*TAU,shine=(Math.cos(a-.9)+1)*.5;
    polygon([[Math.cos(a)*1.13,Math.sin(a)*1.13,.16],[Math.cos(b)*1.13,Math.sin(b)*1.13,.16],[Math.cos(b)*1.01,Math.sin(b)*1.01,-.14],[Math.cos(a)*1.01,Math.sin(a)*1.01,-.14]],rgba(Math.round(27+shine*82),Math.round(69+shine*76),Math.round(57+shine*67),(70+shine*70)*reveal));
  }
  for(const [r,z,alpha,color] of [[1.13,.16,170,[121,176,157]],[1.09,.12,100,[182,201,181]],[1.01,-.14,110,[35,103,86]],[.98,-.16,65,[133,194,166]]]) line(range(0,TAU,150).map(u=>[Math.cos(u)*r,Math.sin(u)*r,z]),rgba(...color,alpha*reveal),1.1);
  for(const [offset,r] of [[0,1.13],[.06,1.08]]) line(range(.45+offset,1.75+offset,55).map(u=>[Math.cos(u)*r,Math.sin(u)*r,.16]),rgba(218,223,183,195*reveal),1.4,4);

  const faces=[[0,1,2,3],[4,7,6,5],[0,4,5,1],[3,2,6,7],[0,3,7,4],[1,5,6,2]];
  const signs=[[-1,-1,-1],[1,-1,-1],[1,1,-1],[-1,1,-1],[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]];
  const sortedFaces=points=>[...faces].sort((a,b)=>b.reduce((sum,k)=>sum+points[k][2],0)-a.reduce((sum,k)=>sum+points[k][2],0));
  const coreAlpha=1-smooth(19.5,21.3,time);
  if(coreAlpha>0) {
    const angle=.48+.10*Math.sin(time*.15);
    const points=signs.map(sign=>{let[x,y,z]=sign.map(v=>v*.43);[x,z]=[x*Math.cos(angle)+z*Math.sin(angle),-x*Math.sin(angle)+z*Math.cos(angle)];[x,y]=[x*.866-y*.5,x*.5+y*.866];return project([x,y,z]);});
    for(const face of sortedFaces(points)) {
      const key=face.join(','), color=key==='3,2,6,7'?[183,215,183,160]:key==='0,3,7,4'?[58,135,109,160]:key==='1,5,6,2'?[13,56,46,190]:[83,156,129,100];
      const p=face.map(k=>points[k]);polygon(p,rgba(...color.slice(0,3),color[3]*coreAlpha),true);line([...p,p[0]],rgba(205,236,207,185*coreAlpha),1,0,true);
    }
    line([3,7,6].map(k=>points[k]),rgba(135,229,176,155*coreAlpha),1.1,7,true);
  }
  for(const node of [...state.nodes].sort((a,b)=>project(b.center)[2]-project(a.center)[2])) {
    const i=node.index,scan=smooth(4,4.5,time)*(1-smooth(7.5,8,time)),scanIndex=(time-4)/4*N;
    const spotlight=Math.exp(-(((i-scanIndex)/1.2)**2))*scan;
    const unresolved=(1-smooth(12+i*.09,14.8+i*.06,time))*Number([2,8,13].includes(i));
    const pulse=spotlight*.8+unresolved*.4,width=.49,height=.81,depth=.17;
    const points=signs.map(([x,y,z])=>project(local(node,x*width/2,y*height/2,z*depth/2)));
    for(const face of sortedFaces(points)) {
      const key=face.join(',');
      const color=key==='4,7,6,5'?[68,121,104,137]:key==='3,2,6,7'?[198,205,167,190]:key==='0,3,7,4'?[86,153,123,210]:key==='1,5,6,2'?[14,39,37,210]:[23,62,55,160];
      const p=face.map(k=>points[k]);polygon(p,rgba(...color),true);line([...p,p[0]],rgba(185,219,194,95+40*spotlight),.65,0,true);
    }
    for(const[x1,x2,color]of[[-.24,-.212,[221,228,199,150]],[-.211,-.197,[146,216,181,85]],[.183,.20,[176,202,169,50]]]) polygon([[x1,-.385],[x2,-.385],[x2,.385],[x1,.385]].map(([x,y])=>local(node,x,y,depth*.54)),rgba(...color));
    polygon([[-.18,.38],[-.08,.38],[.17,-.38],[.13,-.38]].map(([x,y])=>local(node,x,y,depth*.55)),rgba(183,218,190,33));
    line([[-1,-1],[1,-1],[1,1],[-1,1],[-1,-1]].map(([x,y])=>local(node,x*width*.41,y*height*.43,depth*.53)),rgba(186,216,187,115),.55);
    for(const[y,length]of[[.2,.25],[.1,.19],[-.02,.26],[-.13,.15]]) line([local(node,-.13,y,depth*.55),local(node,-.13+length,y,depth*.55)],rgba(186,219,192,110),.7);
    const color=pulse>.18?[211,178,114]:[87,205,156];
    line([local(node,-width*.5,-height*.5,depth*.56),local(node,-width*.5,height*.5,depth*.56)],rgba(...color,170+spotlight*80),1.15,7);
  }
  const scan=smooth(4,4.4,time)*(1-smooth(7.5,8,time));
  if(scan>0) {
    const x=mix(-3,3,clamp((time-4)/4));line([[x,-2.8,-.6],[x,2.8,-.6]],rgba(232,219,169,scan*160),.8,8);
    for(const y of[-2.5,2.5])line([[x-.11,y,-.6],[x+.11,y,-.6]],rgba(232,219,169,scan*160),1);
  }
  const monogram=smooth(19.5,21.7,time);
  if(monogram>0) {
    const paths=[[[-.58,-.38,0],[-.25,.43,0],[.08,-.38,0]],[[-.44,-.08,0],[-.06,-.08,0]],[[.55,.38,0],[.30,.43,0],[.12,.29,0],[.16,.1,0],[.47,-.04,0],[.55,-.23,0],[.40,-.40,0],[.12,-.36,0]]];
    for(const points of paths)line(points.slice(0,Math.max(2,Math.ceil(points.length*monogram))),rgba(229,233,205,monogram*240),2.1,8);
  }
  return true;
}

/**
 * Mount without autoplay. Reduced motion uses the stable prevention composition.
 * User play is explicit consent to motion; scrolling offscreen suspends all RAFs.
 * onChapter(index), onTime(seconds), onState({playing}) are deliberately minimal.
 */
export function mountFilm(canvas, options = {}) {
  if (!(canvas instanceof HTMLCanvasElement)) throw new TypeError('mountFilm requires a canvas element');
  const media = window.matchMedia('(prefers-reduced-motion: reduce)');
  let time = media.matches ? 18.4 : 0;
  let wanted = false, playing = false, destroyed = false, visible = true, frame = 0;
  let previous = 0, lastDraw = 0, lastNotify = -1, chapter = -1, touched = false;
  const emit = () => {
    const next = Math.min(5, Math.floor(time / 4));
    if (next !== chapter) { chapter = next; options.onChapter?.(chapter); }
    options.onTime?.(time);
  };
  const draw = () => { if (!destroyed) renderFilmFrame(canvas, time, options); };
  const setState = value => { if (playing !== value) { playing = value; options.onState?.({ playing }); } };
  const tick = now => {
    if (destroyed || !wanted || !visible || document.hidden) { frame = 0; setState(false); return; }
    if (!previous) previous = now;
    const delta = Math.min((now - previous) / 1000, .1); previous = now;
    time = Math.min(duration, time + delta);
    if (now - lastDraw >= 1000 / 24 || time === duration) { draw(); lastDraw = now; }
    if (time - lastNotify >= .1 || time === duration) { emit(); lastNotify = time; }
    if (time === duration) { wanted = false; frame = 0; setState(false); return; }
    frame = requestAnimationFrame(tick);
  };
  const sync = () => {
    const canRun = wanted && visible && !document.hidden && !destroyed;
    if (canRun && !frame) { previous = 0; lastDraw = 0; setState(true); frame = requestAnimationFrame(tick); }
    if (!canRun && frame) { cancelAnimationFrame(frame); frame = 0; previous = 0; setState(false); }
  };
  const onVisibility = () => sync();
  const onMotion = event => { if (event.matches) { wanted = false; time = 18.4; sync(); draw(); emit(); } };
  const resize = () => draw();
  const intersection = 'IntersectionObserver' in window ? new IntersectionObserver(entries => { visible = entries[0].isIntersecting; sync(); }, { threshold: .02 }) : null;
  intersection?.observe(canvas);
  const observer = 'ResizeObserver' in window ? new ResizeObserver(resize) : null;
  observer?.observe(canvas);
  if (!observer) window.addEventListener('resize', resize, { passive: true });
  document.addEventListener('visibilitychange', onVisibility);
  media.addEventListener('change', onMotion);
  draw(); emit(); options.onState?.({ playing: false });
  return {
    duration, chapters,
    play() { if (destroyed) return; if (!touched || time >= duration) time = 0; touched = true; wanted = true; lastNotify = -1; sync(); emit(); },
    pause() { if (destroyed) return; wanted = false; sync(); emit(); },
    seek(seconds) { if (destroyed) return; const value=Number(seconds); if (!Number.isFinite(value)) return; touched = true; time=clamp(value,0,duration); previous=0; lastNotify=time; draw(); emit(); if (time===duration) {wanted=false;sync();} },
    destroy() { if (destroyed) return; wanted=false;sync();destroyed=true;intersection?.disconnect();observer?.disconnect();window.removeEventListener('resize',resize);document.removeEventListener('visibilitychange',onVisibility);media.removeEventListener('change',onMotion); },
    get currentTime() { return time; },
    get playing() { return playing; }
  };
}
