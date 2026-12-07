'use client';
// Tour virtual 360° com navegação entre divisões e pelas plantas.
// A configuração (divisões, ligações, posições) está em data/tour360.js.
// Visualizador próprio em three.js (MIT), copiado para /public/vendor/three/.
// Passagem entre divisões ao estilo "walk-through": a câmara anda para a frente
// dentro da imagem 360 enquanto a divisão seguinte aparece à volta.
import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { TITULO, SUBTITULO, PRIMEIRA, PISOS, DIVISOES } from '@/data/tour360';
import './Tour360.css';

// Movimento — ajuste aqui (tempos em milissegundos)
const MOV = {
  campo: 100,        // abertura normal da câmara (graus)
  minCampo: 50,      // zoom máximo
  maxCampo: 120,     // zoom mínimo
  passo: 1300,       // duração do "andar" até à divisão seguinte
  distancia: 0.6,    // quanto a câmara anda dentro da imagem (0 = nada · 0.85 = muito)
  virar: 1,          // quanto a câmara se vira para onde vai durante o passo (0 = nada · 1 = de frente)
  alinhar: false,    // false = ao chegar, a câmara continua virada para onde se andou (como numa visita real)
                     // true  = ao chegar, a câmara vira-se para o "inicio" da divisão (data/tour360.js)
  olhar: -4,         // inclinação da câmara ao chegar (graus; 0 = horizonte, negativo = um pouco para baixo)
  parado: 4000,      // tempo parado até começar a rodar sozinho
  velocidade: -2.2,  // velocidade da rotação automática (graus/segundo; negativo = para a esquerda)
};

const R = 10; // raio da esfera 360
const byId = Object.fromEntries(DIVISOES.map((d) => [d.id, d]));
const r1 = (n) => Math.round(n);
const rad = (d) => (d * Math.PI) / 180;
const deg = (r) => (r * 180) / Math.PI;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const smooth = (a, b, t) => { const x = clamp((t - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
const angDiff = (a, b) => ((((b - a) % 360) + 540) % 360) - 180; // menor diferença entre dois ângulos
// yaw/pitch (graus, como no Pannellum: yaw 0 = centro da imagem) ↔ direção 3D
const dirOf = (yaw, pitch) => [-Math.cos(rad(pitch)) * Math.cos(rad(yaw)), Math.sin(rad(pitch)), -Math.cos(rad(pitch)) * Math.sin(rad(yaw))];
const yawPitchOf = (x, y, z) => [deg(Math.atan2(-z, -x)), deg(Math.asin(clamp(y / Math.hypot(x, y, z), -1, 1)))];

// Carrega o three.js uma só vez (fora do bundler, a partir de /public)
let loader;
function loadThree() {
  if (!loader) loader = new Function('u', 'return import(u)')('/vendor/three/three.module.min.js');
  return loader;
}

const HS_HTML = (nome) => `<span class="t360-hs-dot"><svg viewBox="0 0 24 24"><path d="M12 5v14M5 12l7-7 7 7" fill="none" stroke="currentColor" stroke-width="2"/></svg></span><span class="t360-hs-label">${nome}</span>`;

// ---------------------------------------------------------------------------
// Motor do visualizador
// ---------------------------------------------------------------------------
function createViewer(THREE, box, inicial, { onScene, onError, onMove }) {
  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.domElement.className = 't360-canvas';
  box.appendChild(renderer.domElement);
  const layer = document.createElement('div');
  layer.className = 't360-hslayer';
  box.appendChild(layer);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(75, 1, 0.01, 100);
  const geo = new THREE.SphereGeometry(R, 96, 64);
  geo.scale(-1, 1, 1);
  const maxAniso = renderer.capabilities.getMaxAnisotropy();
  // tamanho máximo das imagens 360 neste aparelho (telemóveis: 4096 px, para não esgotar a memória)
  const movel = window.matchMedia?.('(pointer: coarse)').matches;
  const maxLado = Math.min(renderer.capabilities.maxTextureSize, movel ? 4096 : 8192);

  // versão escolhida (ex.: 'Cozinha branca'); cada divisão com "versoes" mostra a que tiver este nome
  let versao = null;
  const imgOf = (id) => {
    const d = byId[id];
    const v = d?.versoes?.find((x) => x.nome === versao);
    return v?.imagem || d?.versoes?.[0]?.imagem || d?.imagem;
  };
  const st = {
    id: null, url: null, fade: null, mesh: null, yaw: 0, pitch: 0, hfov: MOV.campo,
    vYaw: 0, vPitch: 0, auto: 0, busy: false, trans: null, hs: [],
    cam: new THREE.Vector3(), tgt: new THREE.Vector3(),
  };

  // texturas (com cache; as divisões vizinhas são pré-carregadas)
  const texCache = {};
  const texLoader = new THREE.TextureLoader();
  const loadTex = (id) => loadUrl(imgOf(id));
  const loadUrl = (url) => {
    const id = url;
    if (!texCache[id]) {
      texCache[id] = texLoader.loadAsync(url).then((t) => {
        const img = t.image;
        if (img && img.width > maxLado) { // reduz imagens grandes demais para este aparelho
          const c = document.createElement('canvas');
          c.width = maxLado; c.height = Math.round(maxLado * img.height / img.width);
          c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
          t.image = c;
          t.needsUpdate = true;
        }
        t.colorSpace = THREE.SRGBColorSpace;
        t.anisotropy = maxAniso;
        return t;
      });
      texCache[id].catch(() => { delete texCache[id]; });
    }
    return texCache[id];
  };
  // liberta da memória as divisões que já não estão perto (imagens 8K ocupam muita memória)
  const prune = (id) => {
    const keep = new Set([imgOf(id), ...(byId[id].versoes || []).map((x) => x.imagem), ...(byId[id].ligacoes || []).map((l) => imgOf(l.para))]);
    for (const k of Object.keys(texCache)) {
      if (keep.has(k)) continue;
      texCache[k].then((t) => t.dispose()).catch(() => {});
      delete texCache[k];
    }
  };
  const preloadNeighbours = (id) => {
    setTimeout(() => {
      (byId[id].ligacoes || []).forEach((l) => byId[l.para] && loadTex(l.para).catch(() => {}));
      (byId[id].versoes || []).forEach((x) => loadUrl(x.imagem).catch(() => {})); // troca de versão instantânea
    }, 300);
  };
  const makeMesh = (tex) => {
    const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthTest: false, depthWrite: false }));
    scene.add(m);
    return m;
  };

  // setas da divisão atual (HTML por cima do 3D)
  let goRef = () => {};
  const buildHotspots = (id) => {
    layer.innerHTML = '';
    st.hs = (byId[id].ligacoes || []).filter((l) => byId[l.para]).map((l) => {
      const el = document.createElement('div');
      el.className = 't360-hs';
      el.innerHTML = HS_HTML(byId[l.para].nome);
      el.addEventListener('pointerdown', (e) => e.stopPropagation());
      el.addEventListener('click', (e) => { e.stopPropagation(); goRef(l.para, l.yaw, l.pitch ?? -8); });
      layer.appendChild(el);
      const [x, y, z] = dirOf(l.yaw, l.pitch ?? -8);
      return { el, p: new THREE.Vector3(x * R * 0.8, y * R * 0.8, z * R * 0.8) };
    });
  };

  const show = (id, tex) => {
    st.id = id;
    st.url = imgOf(id);
    st.mesh = makeMesh(tex);
    const d = byId[id];
    st.yaw = d.inicio?.yaw ?? 0;
    st.pitch = d.inicio?.pitch ?? 0;
    buildHotspots(id);
    preloadNeighbours(id);
    onScene(id);
  };

  // tamanho
  const resize = () => {
    const w = box.clientWidth || 1, h = box.clientHeight || 1;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
  };
  const ro = new ResizeObserver(resize);
  ro.observe(box);
  resize();

  // ------------------------- arrastar / zoom -------------------------
  const pointers = new Map();
  let last = null, pinch = null, lastMoveT = 0;
  const el = renderer.domElement;
  const onDown = (e) => {
    if (st.trans) return;
    try { el.setPointerCapture?.(e.pointerId); } catch { }
    pointers.set(e.pointerId, [e.clientX, e.clientY]);
    st.vYaw = st.vPitch = 0;
    if (pointers.size === 1) last = [e.clientX, e.clientY, performance.now()];
    if (pointers.size === 2) { const [a, b] = [...pointers.values()]; pinch = { d: Math.hypot(a[0] - b[0], a[1] - b[1]), h: st.hfov }; }
    el.classList.add('drag');
    onMove();
  };
  const onMoveP = (e) => {
    if (!pointers.has(e.pointerId) || st.trans) return;
    pointers.set(e.pointerId, [e.clientX, e.clientY]);
    if (pointers.size === 2 && pinch) {
      const [a, b] = [...pointers.values()];
      st.hfov = clamp(pinch.h * pinch.d / Math.max(1, Math.hypot(a[0] - b[0], a[1] - b[1])), MOV.minCampo, MOV.maxCampo);
      return;
    }
    if (!last) return;
    const now = performance.now();
    const k = st.hfov / (box.clientWidth || 1);
    const dYaw = -(e.clientX - last[0]) * k, dPitch = (e.clientY - last[1]) * k;
    st.yaw += dYaw;
    st.pitch = clamp(st.pitch + dPitch, -85, 85);
    const dt = Math.max(1, now - last[2]);
    st.vYaw = dYaw / dt; st.vPitch = dPitch / dt; lastMoveT = now;
    last = [e.clientX, e.clientY, now];
  };
  const onUp = (e) => {
    pointers.delete(e.pointerId);
    if (pointers.size < 2) pinch = null;
    if (pointers.size === 0) {
      last = null;
      el.classList.remove('drag');
      if (performance.now() - lastMoveT > 80) st.vYaw = st.vPitch = 0; // parou antes de largar: sem inércia
    }
  };
  const onWheel = (e) => {
    e.preventDefault();
    st.hfov = clamp(st.hfov + e.deltaY * 0.05, MOV.minCampo, MOV.maxCampo);
    onMove();
  };
  el.addEventListener('pointerdown', onDown);
  el.addEventListener('pointermove', onMoveP);
  el.addEventListener('pointerup', onUp);
  el.addEventListener('pointercancel', onUp);
  el.addEventListener('wheel', onWheel, { passive: false });

  // ------------------------- passagem entre divisões -------------------------
  const go = async (id, yaw, pitch) => {
    if (st.busy || st.fade || !byId[id] || id === st.id || !st.mesh) return false;
    st.busy = true;
    st.auto = 0; st.vYaw = st.vPitch = 0;
    let tex;
    try { tex = await loadTex(id); } catch { st.busy = false; onError(); return false; }
    const dest = byId[id];
    // direção em que se anda (horizontal): para a seta clicada ou, vindo da planta, em frente
    const walkYaw = typeof yaw === 'number' ? yaw : st.yaw;
    const [wx, , wz] = dirOf(walkYaw, 0);
    const T = new THREE.Vector3(wx, 0, wz).multiplyScalar(R * MOV.distancia);
    const yaw0 = st.yaw, pitch0 = st.pitch;
    const yaw1 = yaw0 + angDiff(yaw0, walkYaw) * MOV.virar;          // a câmara vira um pouco para onde vai
    const pitch1 = MOV.alinhar ? (dest.inicio?.pitch ?? pitch0) : MOV.olhar;
    // roda a nova imagem para que, ao chegar, a vista seja o "inicio" da divisão
    const off = MOV.alinhar ? (dest.inicio?.yaw ?? 0) - yaw1 : 0;
    const next = makeMesh(tex);
    next.position.copy(T);
    next.rotation.y = rad(off);
    next.material.opacity = 0;
    next.renderOrder = 1;
    st.hs.forEach((h) => { h.el.style.opacity = '0'; h.el.style.pointerEvents = 'none'; });
    st.trans = { t0: performance.now(), T, yaw0, yaw1, pitch0, pitch1, off, next, id, url: imgOf(id) };
    return true;
  };
  goRef = go;

  const finish = (tr) => {
    const old = st.mesh;
    scene.remove(old);
    old.material.dispose();
    tr.next.position.set(0, 0, 0);
    tr.next.rotation.y = 0;
    tr.next.renderOrder = 0;
    st.mesh = tr.next;
    st.cam.set(0, 0, 0);
    st.yaw = tr.yaw1 + tr.off; // mesma vista, agora nas coordenadas da nova divisão
    st.pitch = tr.pitch1;
    st.id = tr.id;
    st.url = tr.url;
    st.trans = null;
    st.busy = false;
    buildHotspots(tr.id);
    prune(tr.id);
    preloadNeighbours(tr.id);
    onScene(tr.id);
  };

  // ------------------------- ciclo de desenho -------------------------
  let raf, prev = performance.now();
  const v = new THREE.Vector3();
  const frame = (now) => {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(64, now - prev); prev = now;
    if (!st.mesh) return;
    const tr = st.trans;
    const fd = st.fade;
    if (fd) { // troca de versão: a nova imagem aparece por cima, sem mexer a câmara
      const t = clamp((now - fd.t0) / 650, 0, 1);
      fd.next.material.opacity = smooth(0, 1, t);
      if (t >= 1) {
        scene.remove(st.mesh); st.mesh.material.dispose();
        fd.next.renderOrder = 0; st.mesh = fd.next; st.fade = null;
      }
    }
    if (tr) {
      const t = clamp((now - tr.t0) / MOV.passo, 0, 1);
      const e = ease(t);
      st.cam.copy(tr.T).multiplyScalar(e);
      st.yaw = tr.yaw0 + (tr.yaw1 - tr.yaw0) * e;
      st.pitch = tr.pitch0 + (tr.pitch1 - tr.pitch0) * e;
      tr.next.material.opacity = smooth(0.12, 0.8, t);
      if (t >= 1) finish(tr);
    } else {
      // inércia depois de arrastar
      if (!pointers.size && (st.vYaw || st.vPitch)) {
        st.yaw += st.vYaw * dt; st.pitch = clamp(st.pitch + st.vPitch * dt, -85, 85);
        const f = Math.pow(0.9, dt / 16);
        st.vYaw *= f; st.vPitch *= f;
        if (Math.abs(st.vYaw) < 1e-4 && Math.abs(st.vPitch) < 1e-4) st.vYaw = st.vPitch = 0;
      }
      if (st.auto) st.yaw += st.auto * dt / 1000;
    }
    // câmara
    const vf = deg(2 * Math.atan(Math.tan(rad(st.hfov) / 2) / camera.aspect));
    camera.fov = Math.min(vf, 115);
    camera.updateProjectionMatrix();
    camera.position.copy(st.cam);
    const [dx, dy, dz] = dirOf(st.yaw, st.pitch);
    st.tgt.set(st.cam.x + dx, st.cam.y + dy, st.cam.z + dz);
    camera.lookAt(st.tgt);
    renderer.render(scene, camera);
    // setas
    if (!tr) {
      const w = box.clientWidth, h = box.clientHeight;
      for (const hs of st.hs) {
        v.copy(hs.p).project(camera);
        const vis = v.z < 1 && Math.abs(v.x) < 1.3 && Math.abs(v.y) < 1.3;
        hs.el.style.opacity = vis ? '' : '0';
        hs.el.style.pointerEvents = vis ? '' : 'none';
        if (vis) hs.el.style.transform = `translate3d(${((v.x + 1) / 2) * w}px, ${((1 - v.y) / 2) * h}px, 0)`;
      }
    }
  };
  raf = requestAnimationFrame(frame);

  // primeira divisão
  loadTex(inicial).then((t) => show(inicial, t)).catch(onError);

  return {
    go,
    getScene: () => st.id,
    // muda a versão (ex.: acabamento da cozinha) da divisão atual e das seguintes
    setVersao: async (nome) => {
      versao = nome;
      if (!st.mesh || st.trans || st.fade) return;
      const url = imgOf(st.id);
      if (url === st.url) return;
      let tex;
      try { tex = await loadUrl(url); } catch { onError(); return; }
      if (st.trans || imgOf(st.id) !== url) return;
      const next = makeMesh(tex);
      next.material.opacity = 0;
      next.renderOrder = 1;
      st.url = url;
      st.fade = { t0: performance.now(), next };
    },
    getYaw: () => st.yaw,
    getPitch: () => st.pitch,
    getHfov: () => st.hfov,
    setHfov: (h) => { st.hfov = clamp(h, MOV.minCampo, MOV.maxCampo); },
    isBusy: () => st.busy,
    isAuto: () => !!st.auto,
    startAutoRotate: (s) => { if (!st.trans) st.auto = s; },
    stopAutoRotate: () => { st.auto = 0; },
    mouseEventToCoords: (e) => {
      const r = el.getBoundingClientRect();
      v.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1, 0.5).unproject(camera).sub(camera.position);
      const [yy, pp] = yawPitchOf(v.x, v.y, v.z);
      return [pp, yy];
    },
    destroy: () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      el.removeEventListener('pointerdown', onDown);
      el.removeEventListener('pointermove', onMoveP);
      el.removeEventListener('pointerup', onUp);
      el.removeEventListener('pointercancel', onUp);
      el.removeEventListener('wheel', onWheel);
      Object.values(texCache).forEach((p) => p.then((t) => t.dispose()).catch(() => {}));
      scene.traverse((o) => o.material?.dispose?.());
      geo.dispose();
      renderer.dispose();
      el.remove();
      layer.remove();
    },
  };
}

// ---------------------------------------------------------------------------
// Componente
// ---------------------------------------------------------------------------
export default function Tour360() {
  const params = useSearchParams();
  const editar = params.get('editar') === '1';
  // ?cena=id abre diretamente nessa divisão (vem da galeria do Tour)
  const inicial = useRef(byId[params.get('cena')] ? params.get('cena') : PRIMEIRA).current;
  const box = useRef(null);
  const viewer = useRef(null);
  const ultimoToque = useRef(Date.now());
  const [atual, setAtual] = useState(inicial);
  const [piso, setPiso] = useState(byId[inicial].piso);
  const [painel, setPainel] = useState(true);
  const [rodar, setRodar] = useState(true);
  const [erro, setErro] = useState(false);
  const [aviso, setAviso] = useState('');
  const [versao, setVersao] = useState(null); // versão escolhida (divisões com "versoes" em data/tour360.js)

  const copiar = useCallback((txt) => {
    navigator.clipboard?.writeText(txt).catch(() => { });
    setAviso(txt);
  }, []);

  // No telemóvel a planta começa escondida (abre no botão "Ver planta")
  useEffect(() => {
    if (window.innerWidth <= 820) setPainel(false);
  }, []);

  // Cria o visualizador
  useEffect(() => {
    let alive = true;
    loadThree()
      .then((THREE) => {
        if (!alive || !box.current) return;
        viewer.current = createViewer(THREE, box.current, inicial, {
          onScene: (id) => { setAtual(id); setPiso(byId[id].piso); ultimoToque.current = Date.now(); },
          onError: () => setErro(true),
          onMove: () => { ultimoToque.current = Date.now(); viewer.current?.stopAutoRotate(); },
        });
      })
      .catch(() => setErro(true));
    return () => {
      alive = false;
      try { viewer.current?.destroy(); } catch { }
      viewer.current = null;
    };
  }, [inicial]);

  // Modo de edição: clique na imagem 360 → linha de ligação pronta a colar
  useEffect(() => {
    if (!editar || !box.current) return;
    const el = box.current;
    let down = null;
    const onDown = (e) => { down = [e.clientX, e.clientY]; };
    const onUp = (e) => {
      if (!down || !viewer.current) return;
      const moved = Math.hypot(e.clientX - down[0], e.clientY - down[1]);
      down = null;
      if (moved > 5 || e.target.closest('.t360-hs')) return;
      const [pitch, yaw] = viewer.current.mouseEventToCoords(e);
      copiar(`{ para: '', yaw: ${r1(yaw)}, pitch: ${r1(pitch)} },`);
    };
    el.addEventListener('pointerdown', onDown);
    el.addEventListener('pointerup', onUp);
    return () => {
      el.removeEventListener('pointerdown', onDown);
      el.removeEventListener('pointerup', onUp);
    };
  }, [editar, copiar]);

  // Rotação suave quando ninguém mexe
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const mexeu = () => {
      ultimoToque.current = Date.now();
      viewer.current?.stopAutoRotate();
    };
    const evs = ['pointerdown', 'wheel', 'touchstart', 'keydown'];
    evs.forEach((e) => el.addEventListener(e, mexeu, { passive: true }));
    const t = setInterval(() => {
      const v = viewer.current;
      if (!v || !rodar || v.isBusy()) return;
      if (Date.now() - ultimoToque.current > MOV.parado && !v.isAuto()) v.startAutoRotate(MOV.velocidade);
    }, 500);
    if (!rodar) viewer.current?.stopAutoRotate();
    return () => {
      clearInterval(t);
      evs.forEach((e) => el.removeEventListener(e, mexeu));
    };
  }, [rodar]);

  useEffect(() => {
    if (!aviso) return;
    const t = setTimeout(() => setAviso(''), editar ? 6000 : 2500);
    return () => clearTimeout(t);
  }, [aviso, editar]);

  // Muda de divisão: a câmara anda para a frente até à divisão escolhida
  const ir = (id, yaw, pitch) => {
    const v = viewer.current;
    if (!v) return;
    ultimoToque.current = Date.now();
    v.go(id, yaw, pitch);
  };
  const zoom = (d) => viewer.current && viewer.current.setHfov(viewer.current.getHfov() + d);
  const ecra = () => {
    const el = document.querySelector('.t360');
    if (!document.fullscreenElement) el?.requestFullscreen?.(); else document.exitFullscreen?.();
  };

  const escolherVersao = (nome) => {
    setVersao(nome);
    ultimoToque.current = Date.now();
    viewer.current?.stopAutoRotate();
    viewer.current?.setVersao(nome);
  };

  const pisoAtual = PISOS.find((p) => p.id === piso) || PISOS[0];
  const divisoesPiso = DIVISOES.filter((d) => d.piso === pisoAtual.id);
  const d = byId[atual];

  const cliquePlanta = (e) => {
    if (!editar) return;
    const r = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width) * 100;
    const y = ((e.clientY - r.top) / r.height) * 100;
    copiar(`planta: { x: ${r1(x)}, y: ${r1(y)} },`);
  };

  return (
    <div className={`t360 ${painel ? 'with-panel' : ''}`}>
      <div className="t360-view" ref={box} />
      {erro && <p className="t360-erro">Não foi possível carregar a visita 360°.</p>}

      {/* Barra de topo */}
      <div className="t360-top">
        <div className="t360-title">
          <Link href="/tour" className="t360-back">← Tour</Link>
          <span>
            <b>{TITULO}</b> · {SUBTITULO}
          </span>
          <h1>{d?.nome}</h1>
        </div>
        <div className="t360-tools">
          <button onClick={() => zoom(-12)} aria-label="Aproximar">+</button>
          <button onClick={() => zoom(12)} aria-label="Afastar">−</button>
          <button className={rodar ? 'on' : ''} onClick={() => setRodar(!rodar)} aria-label="Movimento automático" title="Movimento automático quando está parado">⟳</button>
          <button onClick={ecra} aria-label="Ecrã inteiro">⛶</button>
          <button className="t360-toggle" onClick={() => setPainel(!painel)}>{painel ? 'Esconder planta' : 'Ver planta'}</button>
        </div>
      </div>

      {/* Painel com a planta */}
      <aside className="t360-panel" aria-label="Planta">
        <div className="t360-tabs">
          {PISOS.map((p) => (
            <button
              key={p.id}
              className={p.id === pisoAtual.id ? 'on' : ''}
              onClick={() => { setPiso(p.id); if (byId[atual]?.piso !== p.id) ir(p.entrada); }}
            >
              {p.nome}
            </button>
          ))}
        </div>

        {/* moldura de tamanho fixo: o painel tem as mesmas dimensões em todos os pisos */}
        <div className="t360-planbox">
          <div className={`t360-plan ${editar ? 'edit' : ''}`} onClick={cliquePlanta}>
            <img src={pisoAtual.planta} alt={`Planta ${pisoAtual.nome}`} draggable={false} />
            {divisoesPiso.map((x) => (
              <button
                key={x.id}
                className={`t360-pin ${x.id === atual ? 'on' : ''}`}
                style={{ left: `${x.planta?.x ?? 50}%`, top: `${x.planta?.y ?? 50}%` }}
                onClick={(e) => { if (editar) return; e.stopPropagation(); ir(x.id); }}
                title={x.nome}
              >
                <span>{x.nome}</span>
              </button>
            ))}
          </div>
        </div>

      </aside>

      <p className="t360-hint">Arraste para olhar à volta · clique nas setas para mudar de divisão</p>

      {/* Versões da divisão (ex.: cozinha verde / cozinha branca) — amostras de cor */}
      {d?.versoes?.length > 1 && (() => {
        const ativa = d.versoes.some((y) => y.nome === versao) ? versao : d.versoes[0].nome;
        return (
          <div className="t360-versoes" role="radiogroup" aria-label={d.versoesTitulo || 'Acabamento'}>
            <small>{d.versoesTitulo || 'Acabamento'}</small>
            <div className="t360-swatches">
              {d.versoes.map((x) => {
                const on = ativa === x.nome;
                return (
                  <button
                    key={x.nome} role="radio" aria-checked={on} title={x.nome}
                    className={`t360-swatch ${on ? 'on' : ''}`} onClick={() => escolherVersao(x.nome)}
                  >
                    <i style={{ background: x.cor || '#ccc' }} />
                    <span>{x.curto || x.nome}</span>
                  </button>
                );
              })}
            </div>
          </div>
        );
      })()}

      {/* Modo de edição */}
      {editar && (
        <div className="t360-edit">
          <b>Modo de edição</b>
          <span>Divisão: <code>{atual}</code></span>
          <span>Clique numa porta da imagem → linha de ligação · clique na planta → posição do ponto</span>
          <button onClick={() => {
            const v = viewer.current;
            if (v) copiar(`inicio: { yaw: ${r1(v.getYaw())}, pitch: ${r1(v.getPitch())} },`);
          }}>Copiar vista inicial</button>
        </div>
      )}
      {aviso && (
        <div className="t360-toast">
          {editar ? <>Copiado: <code>{aviso}</code></> : aviso}
        </div>
      )}
    </div>
  );
}
