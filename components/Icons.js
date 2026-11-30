// Logótipo e ícones partilhados
import Logo from './Logo';

/** Símbolo Icon Sailor: duas velas + linha de água. Usa a cor do texto (currentColor). */
export function Mark({ className, style, color }) {
  return (
    <svg className={className} style={{ color, ...style }} viewBox="0 0 48 48" aria-hidden="true">
      <path d="M25 4 C33 13 38 24 40 37 H25 Z" fill="currentColor" />
      <path d="M21 12 C16 19 11 28 8 37 H21 Z" fill="currentColor" opacity=".45" />
      <rect x="6" y="41" width="36" height="2.4" rx="1.2" fill="currentColor" />
    </svg>
  );
}

/** Logótipo usado na navbar e no rodapé (L1 · Clássico, só lettering). */
export function Brand({ style, sub = true }) {
  return (
    <span className="brand" style={style}>
      <Logo sub={sub} />
    </span>
  );
}

export function Arrow() {
  return (
    <svg className="arrow" viewBox="0 0 18 10" aria-hidden="true">
      <path d="M0 5h16M12 1l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.3" />
    </svg>
  );
}

export function Play({ style }) {
  return (
    <svg viewBox="0 0 24 24" style={style} aria-hidden="true"><path d="M6 3v18l15-9z" fill="currentColor" /></svg>
  );
}

export function Download({ style }) {
  return (
    <svg className="arrow" viewBox="0 0 16 16" style={{ width: 14, height: 14, ...style }} aria-hidden="true">
      <path d="M8 1v10M3.5 6.5 8 11l4.5-4.5M2 14.5h12" fill="none" stroke="currentColor" strokeWidth="1.4" />
    </svg>
  );
}
