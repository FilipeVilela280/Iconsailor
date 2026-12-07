'use client';
// Brochura digital: folhear em dupla página como um livro aberto.
// A primeira página (capa) e a última (contracapa) aparecem sozinhas; o miolo em pares 2+3, 4+5, …
// Em ecrãs estreitos (telemóvel na vertical) mostra uma página de cada vez.
// Teclado: ← → (virar), Home/End, F (ecrã inteiro), Esc (sair do zoom). Toque: deslizar.
// Link direto para uma página: /brochura?p=7
import Link from 'next/link';
import { useCallback, useEffect, useRef, useState } from 'react';
import { BROCHURE, CHAPTERS } from '@/data/brochure';
import { Download, Arrow } from './Icons';
import './Flipbook.css';

const N = BROCHURE.count;
const clamp = (n) => Math.min(N, Math.max(1, n));
// Capa sozinha, depois pares 2+3, 4+5, … (página da esquerda par) e contracapa sozinha.
const pagesAt = (n, single) => {
  if (single || n === 1 || n === N) return [n];
  const l = n % 2 ? n - 1 : n;
  return [l, l + 1].filter((x) => x < N);
};
// Lugar de cada página no livro aberto: [esquerda, direita]. A capa fica à direita, a contracapa à esquerda.
const slots = (pg) => (pg.length === 2 ? pg : pg[0] === 1 ? [null, 1] : [pg[0], null]);

export default function Flipbook() {
  const [p, setP] = useState(1);
  const [single, setSingle] = useState(false);
  const [turn, setTurn] = useState(null); // { from:[..], to:[..], dir, key }
  const [zoom, setZoom] = useState(false);
  const [full, setFull] = useState(false);
  const root = useRef(null);
  const touch = useRef(null);

  // página inicial a partir de ?p= ; modo uma página em ecrãs estreitos
  useEffect(() => {
    const q = parseInt(new URLSearchParams(window.location.search).get('p'), 10);
    if (q) setP(clamp(q));
    const mq = window.matchMedia('(max-width: 760px)');
    const on = () => setSingle(mq.matches);
    on();
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);

  const shown = pagesAt(p, single);
  const first = shown[0];
  const last = shown[shown.length - 1];

  const go = useCallback((n) => {
    const target = clamp(n);
    const from = pagesAt(p, single);
    const to = pagesAt(target, single);
    if (to[0] === from[0]) return;
    setTurn({ from, to, dir: to[0] > from[0] ? 1 : -1, key: Date.now() });
    setZoom(false);
    setP(single ? target : to[0]);
  }, [p, single]);

  // URL + pré-carregar páginas vizinhas
  useEffect(() => {
    const url = new URL(window.location.href);
    if (p === 1) url.searchParams.delete('p'); else url.searchParams.set('p', p);
    window.history.replaceState(null, '', url);
    [last + 1, last + 2, first - 1, first - 2].filter((n) => n >= 1 && n <= N).forEach((n) => { const i = new window.Image(); i.src = BROCHURE.page(n); });
  }, [p, first, last]);

  useEffect(() => {
    if (!turn) return;
    const t = setTimeout(() => setTurn(null), 900);
    return () => clearTimeout(t);
  }, [turn]);

  // teclado
  useEffect(() => {
    const onKey = (e) => {
      if (e.target.closest?.('select,input,textarea')) return;
      if (e.key === 'ArrowRight' || e.key === 'PageDown') { e.preventDefault(); go(last + 1); }
      else if (e.key === 'ArrowLeft' || e.key === 'PageUp') { e.preventDefault(); go(first - 1); }
      else if (e.key === 'Home') { e.preventDefault(); go(1); }
      else if (e.key === 'End') { e.preventDefault(); go(N); }
      else if (e.key === 'f' || e.key === 'F') toggleFull();
      else if (e.key === 'Escape') setZoom(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  useEffect(() => {
    const onFs = () => setFull(!!document.fullscreenElement);
    document.addEventListener('fullscreenchange', onFs);
    return () => document.removeEventListener('fullscreenchange', onFs);
  }, []);

  function toggleFull() {
    if (document.fullscreenElement) document.exitFullscreen?.();
    else root.current?.requestFullscreen?.().catch(() => {});
  }

  const chapter = [...CHAPTERS].reverse().find(([n]) => n <= last)?.[0] ?? 1;
  const img = (n, cls = '') => <img className={cls} src={BROCHURE.page(n)} alt={`Brochura Icon Sailor — página ${n} de ${N}`} draggable="false" />;

  // camada da animação de virar a página
  function Leaf() {
    if (!turn) return null;
    const { from, to, dir, key } = turn;
    if (single) {
      // telemóvel: uma página de cada vez
      return <div key={key} className={`fb-leaf1 ${dir > 0 ? 'fwd' : 'back'}`}>{img(from[0])}</div>;
    }
    // Avançar: a página da direita antiga vira sobre a lombada e mostra no verso a nova página da esquerda.
    // Recuar: a página da esquerda antiga vira para a direita e mostra no verso a nova página da direita.
    const fwd = dir > 0;
    const [fl, fr] = slots(from), [tl, tr] = slots(to);
    const stay = fwd ? fl : fr;                   // metade que fica parada até ser coberta
    const front = fwd ? fr : fl;
    const back = fwd ? tl : tr;
    return (
      <div key={key} className="fb-turn">
        {stay && <div className={`fb-half ${fwd ? 'l' : 'r'}`}>{img(stay)}</div>}
        {front && (
          <div className={`fb-leaf ${fwd ? 'fwd' : 'back'}`}>
            <div className="face front">{img(front)}</div>
            <div className="face rear">{back ? img(back) : <span className="blank" />}</div>
          </div>
        )}
      </div>
    );
  }

  return (
    <section className={`fb ${full ? 'is-full' : ''} ${single ? 'is-single' : ''}`} ref={root}>
      <header className="fb-top">
        <div>
          <p className="eyebrow">Brochura digital</p>
          <h1>Icon Sailor</h1>
        </div>
        <div className="fb-tools">
          <label className="fb-chap">
            <span className="sr">Ir para capítulo</span>
            <select value={chapter} onChange={(e) => go(+e.target.value)}>
              {CHAPTERS.map(([n, t]) => <option key={n} value={n}>{t}</option>)}
            </select>
          </label>
          <button className="fb-ico" onClick={() => setZoom(!zoom)} aria-pressed={zoom} title="Zoom">
            <svg viewBox="0 0 20 20"><circle cx="8.5" cy="8.5" r="6" /><path d="M13 13l5 5M6 8.5h5" />{!zoom && <path d="M8.5 6v5" />}</svg>
          </button>
          <button className="fb-ico" onClick={toggleFull} title="Ecrã inteiro (F)">
            <svg viewBox="0 0 20 20">{full ? <path d="M7 2v5H2M13 2v5h5M7 18v-5H2M13 18v-5h5" /> : <path d="M2 7V2h5M18 7V2h-5M2 13v5h5M18 13v5h-5" />}</svg>
          </button>
          <a className="btn solid fb-dl" href={BROCHURE.href} download={BROCHURE.filename} target="_blank" rel="noopener">
            <span>Descarregar PDF</span> <Download />
          </a>
        </div>
      </header>

      <div
        className="fb-stage"
        onTouchStart={(e) => { touch.current = e.touches[0].clientX; }}
        onTouchEnd={(e) => {
          if (zoom || touch.current == null) return;
          const dx = e.changedTouches[0].clientX - touch.current;
          if (Math.abs(dx) > 50) go(dx < 0 ? last + 1 : first - 1);
          touch.current = null;
        }}
      >
        <button className="fb-nav prev" onClick={() => go(first - 1)} disabled={first === 1} aria-label="Página anterior">
          <Arrow />
        </button>

        <div className={`fb-book ${zoom ? 'zoomed' : ''}`}>
          <div className={`fb-spread ${single ? 'one' : 'two'} ${!single && shown.length === 1 ? 'closed' : ''}`} onClick={() => setZoom(!zoom)}>
            {single
              ? <div className="fb-half full">{img(shown[0])}</div>
              : slots(shown).map((n, i) => n && <div key={i} className={`fb-half ${i ? 'r' : 'l'}`}>{img(n)}</div>)}
            <Leaf />
          </div>
        </div>

        <button className="fb-nav next" onClick={() => go(last + 1)} disabled={last === N} aria-label="Página seguinte">
          <Arrow />
        </button>
      </div>

      <div className="fb-bar">
        <span className="fb-count" aria-live="polite">
          {String(first).padStart(2, '0')}{last !== first && `–${String(last).padStart(2, '0')}`} <i>/ {N}</i>
        </span>
        <div className="fb-progress"><span style={{ width: `${(last / N) * 100}%` }} /></div>
      </div>

      <div className="fb-end">
        <p>Gostou do que viu? Leve a brochura consigo ou fale connosco para agendar uma visita.</p>
        <div>
          <a className="btn" href={BROCHURE.href} download={BROCHURE.filename} target="_blank" rel="noopener">Descarregar brochura <Download /></a>
          <Link className="btn solid" href="/disponibilidade?contacto=1">Agendar visita <Arrow /></Link>
        </div>
        <small>{BROCHURE.meta}</small>
      </div>
    </section>
  );
}
