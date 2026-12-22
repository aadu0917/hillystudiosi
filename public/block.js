/* Kanchenjunga as a 22 km block of real ground, in real-time 3D. 1 unit = 1 km, true height.
   makeBlock(canvas) returns the controls below, or null when WebGL is missing. */
window.makeBlock = function (canvas) {
  const T = window.THREE; if (!T) return null; let R;
  try { R = new T.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' }); } catch (e) { return null; }
  R.outputEncoding = T.sRGBEncoding; R.toneMapping = T.ACESFilmicToneMapping; R.setClearColor(0, 0);
  const S = new T.Scene(), cam = new T.PerspectiveCamera(26, 1, .5, 400), rig = new T.Group(); S.add(rig);
  const G = 289, SZ = 22, BASE = 2.55, lin = c => new T.Color(c).convertSRGBToLinear(), ss = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); }, mixN = (a, b, k) => a + (b - a) * k, F = '"Host Grotesk", system-ui, sans-serif';
  const TL = new T.TextureLoader(), maxA = Math.min(8, R.capabilities.getMaxAnisotropy()), tx = u => { const t = TL.load(u, () => { dirty = 5; }); t.anisotropy = maxA; return t; };
  let dirty = 5, ready = false;

  /* four lights, baked from the same renderer that made the film */
  const LIT = { first: { hi: '#ffc3ab', lo: '#5a5f96', rim: '#ff9d7c' }, day: { hi: '#ffffff', lo: '#8fa9cf', rim: '#dfeaff' }, sunset: { hi: '#ffb98a', lo: '#6b4468', rim: '#ff8a4a' }, night: { hi: '#8fa6d6', lo: '#111a33', rim: '#6d8dff' } }, maps = {};
  const map = k => maps[k] || (maps[k] = tx(`block/${k}.webp`));
  const U = { a: { value: map('day') }, b: { value: map('day') }, k: { value: 1 }, op: { value: 1 }, clay: { value: tx('block/clay.webp') }, n: { value: tx('block/cloud.png') }, t: { value: 0 }, hi: { value: lin('#fff') }, lo: { value: lin('#8fa9cf') }, rim: { value: lin('#dfeaff') }, dim: { value: 1 }, cl: { value: 1 }, gr: { value: 0 } };
  U.n.value.wrapS = U.n.value.wrapT = T.RepeatWrapping;
  const V = 'varying vec2 u;varying vec3 w,n;void main(){u=uv;w=position;n=normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
  const sh = (f, o) => new T.ShaderMaterial(Object.assign({ uniforms: U, vertexShader: V, fragmentShader: 'varying vec2 u;varying vec3 w,n;uniform sampler2D a,b,clay,n_;uniform float k,op,t,dim,cl,gr;uniform vec3 hi,lo,rim;'.replace('n_', 'n1') + f, toneMapped: false, transparent: true }, o));
  U.n1 = U.n;

  /* ---- sheets ---- */
  const sheets = {}, grp = {}; for (const n of ['base', 'grid', 'rock', 'snow', 'cloud']) rig.add(grp[n] = new T.Group());
  const img = new Image(); img.onload = () => {
    const c = document.createElement('canvas'); c.width = c.height = G; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(img, 0, 0); const d = x.getImageData(0, 0, G, G).data, h = new Float32Array(G * G);
    for (let i = 0; i < G * G; i++) h[i] = (d[i * 4] * 256 + d[i * 4 + 1]) / 6000;
    const g = new T.PlaneGeometry(SZ, SZ, G - 1, G - 1); g.rotateX(-Math.PI / 2); const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, h[i]); g.computeVertexNormals(); g.computeBoundingSphere();
    sheets.snow = new T.Mesh(g, sh('void main(){vec3 c=mix(texture2D(a,u).rgb,texture2D(b,u).rgb,k);gl_FragColor=vec4(c*dim,op);}', { side: T.DoubleSide })); grp.snow.add(sheets.snow);
    sheets.rock = new T.Mesh(g, sh('void main(){vec3 c=texture2D(clay,u).rgb;c=vec3(dot(c,vec3(.3,.59,.11)));c=mix(vec3(.10,.11,.13),vec3(.80,.79,.77),smoothstep(.05,.85,c.r));gl_FragColor=vec4(c*dim,op);}', { side: T.DoubleSide })); sheets.rock.position.y = -.03; grp.rock.add(sheets.rock);
    sheets.grid = new T.Mesh(g, new T.ShaderMaterial({ uniforms: U, transparent: true, side: T.DoubleSide, depthWrite: false, toneMapped: false, extensions: { derivatives: true }, vertexShader: V, fragmentShader: 'varying vec3 w;uniform float op,gr;uniform vec3 rim;float ln(float v,float s){v/=s;float f=abs(fract(v-.5)-.5)/fwidth(v);return 1.-min(f,1.);}void main(){float c=ln(w.y,.2);float m=ln(w.y,1.);float g=max(ln(w.x,1.),ln(w.z,1.));float a=max(max(c*.55,m),g*.22);gl_FragColor=vec4(mix(vec3(.95,.62,.50),vec3(1.,.93,.88),m),a*gr);}' })); grp.grid.add(sheets.grid);
    /* cut sides, with bands of rock */
    const q = [], uv = [], nn = [], ix = []; const edge = (f, nx, nz) => { const b = q.length / 3; for (let i = 0; i < G; i++) { const [j, X, Z] = f(i); q.push(X, h[j], Z, X, BASE, Z); uv.push(i / (G - 1), h[j], i / (G - 1), BASE); nn.push(nx, 0, nz, nx, 0, nz); if (i) { const o = b + i * 2; ix.push(o - 2, o - 1, o, o, o - 1, o + 1); } } }, P = i => (i / (G - 1) - .5) * SZ, E = SZ / 2;
    edge(i => [(G - 1) * G + i, P(i), E], 0, 1); edge(i => [i, P(i), -E], 0, -1); edge(i => [i * G, -E, P(i)], -1, 0); edge(i => [i * G + G - 1, E, P(i)], 1, 0);
    const s = new T.BufferGeometry(); s.setAttribute('position', new T.Float32BufferAttribute(q, 3)); s.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); s.setAttribute('normal', new T.Float32BufferAttribute(nn, 3)); s.setIndex(ix);
    const wall = new T.Mesh(s, sh(`float h1(vec2 p){return texture2D(n1,p).r;}void main(){float s=abs(n.x)>.5?w.z:w.x;float y=w.y+.55*h1(vec2(s*.035,w.y*.02))+.12*h1(vec2(s*.21,w.y*.1));float b=.5+.5*sin(y*9.+2.5*h1(vec2(s*.05,.4)));float f=.5+.5*sin(y*47.+h1(vec2(s*.3,.2))*7.);float g=h1(vec2(s*.9,w.y*1.4));vec3 c=mix(vec3(.115,.108,.112),vec3(.235,.205,.190),b*.42+f*.10+g*.42);c*=.62+.38*smoothstep(${BASE.toFixed(2)},5.6,w.y);c*=mix(vec3(1.),rim,.13)*(n.z>.5?1.:n.x>.5?1.22:.72);c+=rim*.07*smoothstep(.10,.0,u.y-w.y);gl_FragColor=vec4(c*dim*.95,op);}`, { side: T.DoubleSide })); wall.position.y = -.03; grp.rock.add(wall);
    ready = true; dirty = 5;
  }; img.src = 'block/height.png';
  /* cloud: thin slices that thin out with height */
  const N = 11; for (let i = 0; i < N; i++) { const q = i / (N - 1), g = new T.PlaneGeometry(SZ, SZ); g.rotateX(-Math.PI / 2); const m = sh(`void main(){vec2 p=u*1.15+vec2(t*.006,t*.003);float d=texture2D(n1,p).r*.62+texture2D(n1,p*2.7+vec2(-t*.011,.3)).r*.28+texture2D(n1,p*7.3+.6).r*.12;float th=mix(.36,.68,${q.toFixed(3)});float e=min(min(u.x,1.-u.x),min(u.y,1.-u.y));float A=smoothstep(th,th+.17,d)*smoothstep(0.,.03,e)*.40*cl;vec3 c=mix(lo,hi,clamp(${(q * .85 + .12).toFixed(3)}+(d-th)*.6,0.,1.));gl_FragColor=vec4(pow(c,vec3(.4545))*dim,A);}`, { depthWrite: false, side: T.DoubleSide }); const o = new T.Mesh(g, m); o.position.y = 4.45 + q * 1.15; o.renderOrder = 10 + i; grp.cloud.add(o); }

  /* ---- plinth with the engraved name ---- */
  const pm = new T.PMREMGenerator(R), rs = new T.Scene(); rs.background = new T.Color('#050608'); const soft = (w, h, x, y, z, c, i) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: lin(c).multiplyScalar(i), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); rs.add(m); };
  soft(8, 2, 0, 6, 3, '#ffffff', 7); soft(1.4, 7, -6, 1, 3, '#b7ccff', 5); soft(.8, 6, 6, 0, 3, '#ffb18f', 8); soft(7, 1, 0, 1.6, 7, '#ffffff', 2.2); S.environment = pm.fromScene(rs, .02).texture;
  const metal = new T.MeshStandardMaterial({ color: lin('#4a4f59'), metalness: .85, roughness: .42 }), plate = new T.MeshStandardMaterial({ color: lin('#8d939d'), metalness: 1, roughness: .33 });
  { const s = new T.Shape(), w = SZ / 2 + .55, r = .35; s.moveTo(-w + r, -w); s.lineTo(w - r, -w); s.quadraticCurveTo(w, -w, w, -w + r); s.lineTo(w, w - r); s.quadraticCurveTo(w, w, w - r, w); s.lineTo(-w + r, w); s.quadraticCurveTo(-w, w, -w, w - r); s.lineTo(-w, -w + r); s.quadraticCurveTo(-w, -w, -w + r, -w); const g = new T.ExtrudeGeometry(s, { depth: 1.95, bevelEnabled: true, bevelThickness: .09, bevelSize: .09, bevelSegments: 3, curveSegments: 10 }); g.rotateX(-Math.PI / 2); const m = new T.Mesh(g, metal); m.position.y = BASE - 2.07; grp.base.add(m); }
  const names = []; const cvs = () => { const c = document.createElement('canvas'); c.width = 2048; c.height = 176; const t = new T.CanvasTexture(c); t.anisotropy = maxA; t.encoding = T.sRGBEncoding; return [c, t]; };
  for (const [ry, z] of [[0, 1], [Math.PI, 1], [Math.PI / 2, 1], [-Math.PI / 2, 1]]) { const [c, t] = cvs(), m = new T.Mesh(new T.PlaneGeometry(19, 19 * 176 / 2048), new T.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, toneMapped: false })); const g = new T.Group(); m.position.set(0, BASE - 1.06, SZ / 2 + .66); g.rotation.y = ry; g.add(m); grp.base.add(g); names.push([c, t]); }
  function engrave(name) { const t = (name || 'Hilly Studios').slice(0, 26); names.forEach(([c, x], i) => { const g = c.getContext('2d'), w = c.width, h = c.height; g.clearRect(0, 0, w, h); const put = (s, px, al, wt) => { let z = 128; do { g.font = `${wt} ${z}px ${F}`; z -= 4; } while (g.measureText(s).width > w * .62); g.textAlign = al; g.textBaseline = 'middle'; for (const [dy, col] of [[-2.5, 'rgba(0,0,0,.85)'], [2.5, 'rgba(255,255,255,.35)'], [0, i ? '#aab2c0' : '#f7d9cb']]) { g.fillStyle = col; g.fillText(s, px, h * .53 + dy); } }; if (i % 2 === 0) { put(t, 20, 'left', 700); g.font = `500 52px ${F}`; g.textAlign = 'right'; g.fillStyle = '#8f98a8'; g.fillText('@hillystudios', w - 20, h * .55); } else put('Animation, web design, editing', w / 2, 'center', 600); x.needsUpdate = true; }); dirty = 5; }
  engrave('');
  { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'), q = g.createRadialGradient(128, 128, 30, 128, 128, 128); q.addColorStop(0, 'rgba(0,0,0,.85)'); q.addColorStop(.55, 'rgba(0,0,0,.5)'); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(0, 0, 256, 256); const m = new T.Mesh(new T.PlaneGeometry(46, 46), new T.MeshBasicMaterial({ map: new T.CanvasTexture(c), transparent: true, depthWrite: false, toneMapped: false })); m.rotation.x = -Math.PI / 2; m.position.y = BASE - 2.2; m.renderOrder = -1; rig.add(m); grp.shadow = m; }

  /* ---- state. The camera sits at `r` km from a target; `film` slides it onto the film's last frame ---- */
  const cur = { yaw: .5, pitch: .34, r: 56, ty: 3.9, ex: 0, film: 0, sx: 0, sy: 0, night: 0 }, want = Object.assign({}, cur); let W = 1, H = 1, mode = 'day', vy = 0;
  const FILM = { l: { p: [17.985, 5.6 + .05, 17.341], t: [-.1, 6.85, .0], h: 35 * Math.PI / 180, a: 16 / 9 }, p: { p: [17.985, 5.6 + .05, 17.341], t: [-.1, 7.2, .0], h: 21 * Math.PI / 180, a: 720 / 1520 } };
  const LAY = [['grid', 'Wireframe', 2.6], ['rock', '3D model', 7.0], ['snow', 'Colour and light', 12.2], ['cloud', 'Effects', 16.6]];
  const v = new T.Vector3(), v2 = new T.Vector3(), tg = new T.Vector3();
  return {
    want, cur, engrave, get ready() { return ready; }, LAY,
    light(k) { if (k === mode) return; U.a.value = map(mode); U.b.value = map(k); U.k.value = 0; mode = k; dirty = 60; }, warm() { ['first', 'sunset', 'night'].forEach(map); },
    set(o) { Object.assign(want, o); }, jump() { Object.assign(cur, want); U.k.value = 1; const L = LIT[mode]; U.hi.value.copy(lin(L.hi)); U.lo.value.copy(lin(L.lo)); U.rim.value.copy(lin(L.rim)); dirty = 5; },
    drag(dx, dy) { want.yaw += dx; cur.yaw += dx; want.pitch = cur.pitch = Math.min(1.25, Math.max(.06, cur.pitch + dy)); vy = dx; dirty = 5; }, fling() { want.yaw += vy * 9; vy = 0; },
    size(w, h) { if (w === W && h === H) return; W = w; H = h; R.setPixelRatio(Math.min(devicePixelRatio || 1, 1.75)); R.setSize(w, h, false); dirty = 5; },
    frame(ms, k = .1) {
      if (!ready) return; for (const q in cur) cur[q] += (want[q] - cur[q]) * k; if (U.k.value < 1) U.k.value = Math.min(1, U.k.value + .045); const L = LIT[mode]; U.hi.value.lerp(v2.set(0, 0, 0) && lin(L.hi), .08); U.lo.value.lerp(lin(L.lo), .08); U.rim.value.lerp(lin(L.rim), .08);
      const e = cur.ex, f = cur.film, a = W / H, FF = a < .8 ? FILM.p : FILM.l; U.t.value = ms / 1000; U.cl.value = (1 - f * .85) * ss(.02, .55, e); U.gr.value = ss(.02, .4, e);
      LAY.forEach(([n, , y], i) => { grp[n].position.y = y * e; }); grp.rock.visible = true; sheets.grid.visible = e > .01; metal.envMapIntensity = 1.5; grp.base.visible = grp.shadow.visible = f < .985;
      rig.rotation.y = 0;
      const vf = 26 * Math.PI / 180, hf = FF.h, fv = 2 * Math.atan(Math.tan(hf / 2) / (a >= FF.a ? a : FF.a)), o = f * f * (3 - 2 * f);
      const ty = mixN(cur.ty, 11.2, e), r = mixN(cur.r, cur.r * 1.42, e); tg.set(0, ty, 0); v.set(Math.sin(cur.yaw) * Math.cos(cur.pitch) * r, ty + Math.sin(cur.pitch) * r, Math.cos(cur.yaw) * Math.cos(cur.pitch) * r);
      if (o > 0) { v2.fromArray(FF.p); const A = Math.atan2(v.x, v.z), B = Math.atan2(v2.x, v2.z); let dA = B - A; dA = Math.atan2(Math.sin(dA), Math.cos(dA)); const ra = Math.hypot(v.x, v.z), rb = Math.hypot(v2.x, v2.z), an = A + dA * o, rr = Math.exp(mixN(Math.log(ra), Math.log(rb), o)), y = mixN(v.y, v2.y, o); v.set(Math.sin(an) * rr, y, Math.cos(an) * rr); tg.lerp(v2.fromArray(FF.t), o); }
      cam.fov = mixN(vf, fv, o) * 180 / Math.PI; cam.aspect = a; cam.position.copy(v); cam.lookAt(tg); cam.setViewOffset(W, H, -cur.sx * W * (1 - o), -cur.sy * H * (1 - o), W, H); cam.updateProjectionMatrix(); R.render(S, cam);
    },
    /* where to put the layer labels, in canvas pixels */
    label(i) { const [n, , y] = LAY[i]; v.set(0, 0, 0); let best = null; for (const [x, z] of [[11, 11], [-11, 11], [11, -11], [-11, -11]]) { v.set(x, (n === 'cloud' ? 4.6 : 4.4) + y * cur.ex, z).project(cam); if (!best || v.x < best[0]) best = [v.x, v.y]; } return [(best[0] * .5 + .5) * W, (-best[1] * .5 + .5) * H]; },
    fitR: (w, h, km) => km / (2 * Math.tan(13 * Math.PI / 180) * Math.min(1, w / h))
  };
};
