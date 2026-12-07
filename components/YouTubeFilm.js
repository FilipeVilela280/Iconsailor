'use client';
import { useRef, useState } from 'react';
import { FILM } from '@/data/media';
import { Play } from './Icons';

/** Filme do empreendimento (ficheiro próprio em /public/video). Só carrega o vídeo depois do clique.
 *  (O nome do ficheiro ficou YouTubeFilm.js para não mudar os imports; já não usa o YouTube.) */
export default function YouTubeFilm({ poster = FILM.poster, title = 'Entre a Ria e o Mar' }) {
  const [playing, setPlaying] = useState(false);
  const ref = useRef(null);
  return (
    <div className={`film reveal ${playing ? 'playing' : ''}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={poster} alt="Filme Icon Sailor" />
      {playing ? (
        <video
          ref={ref} src={FILM.srcMobile && window.innerWidth < 900 ? FILM.srcMobile : FILM.src} poster={poster} controls autoPlay playsInline title="Filme Icon Sailor"
          style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'contain', background: '#000', zIndex: 3 }}
        />
      ) : (
        <button className="big" aria-label="Reproduzir filme" onClick={() => setPlaying(true)}>
          <Play style={{ color: 'var(--tile)' }} />
        </button>
      )}
      <div className="ttl"><small>Filme do empreendimento</small><h3>{title}</h3></div>
    </div>
  );
}
