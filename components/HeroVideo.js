'use client';
// Vídeo de fundo do hero em sequência: passa pelos clipes da lista, um a seguir ao outro,
// com uma transição suave (crossfade), e recomeça no fim. Usa duas camadas de vídeo que alternam.
// Para mudar a sequência de uma página, edite a lista `video={[...]}` no <Hero> dessa página.
// Em ecrãs pequenos usa a versão leve de cada clipe (nome-m.mp4, 960 px) se existir na lista MOBILE.
import { useEffect, useRef, useState } from 'react';

const FADE = 1.1; // segundos de transição entre clipes

// Clipes que têm versão leve para telemóvel em /public/video/<nome>-m.mp4
const MOBILE = ['cobertura-lounge', 'cobertura-pergola', 'cobertura-terraco', 'drone-ria', 'fachada-esquina', 'fachada-passeio',
  'fachada-varandas', 'momento-banho', 'momento-calma', 'momento-cozinha', 'momento-estar', 'momento-ilha', 'momento-jantar',
  'momento-luz', 'momento-quarto', 'momento-sala', 'momento-vinho'];

export default function HeroVideo({ list }) {
  const a = useRef(null);
  const b = useRef(null);
  const [front, setFront] = useState(0); // camada visível: 0 = a, 1 = b

  useEffect(() => {
    const layers = [a.current, b.current];
    const n = list.length;
    const small = window.innerWidth < 900;
    const src = (i) => {
      const name = list[i % n];
      return `/video/${name}${small && MOBILE.includes(name) ? '-m' : ''}.mp4`;
    };
    layers[0].src = src(0); // o primeiro clipe só é escolhido aqui, para o telemóvel não descarregar a versão grande
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // Só um clipe, ou movimento reduzido: um vídeo em loop, como antes
    if (n < 2 || reduce) {
      layers[0].loop = true;
      layers[0].play()?.catch(() => {});
      return;
    }

    layers[0].autoplay = false; // a partir daqui somos nós que mandamos tocar (a camada escondida espera pela sua vez)
    let idx = 0;      // clipe na camada da frente
    let cur = 0;      // índice da camada da frente
    let busy = false;
    let timer;

    layers[1].src = src(1);
    layers[1].load();

    const next = () => {
      if (busy) return;
      busy = true;
      const from = layers[cur];
      const to = layers[1 - cur];
      to.currentTime = 0;
      to.play()?.catch(() => {});
      cur = 1 - cur;
      idx += 1;
      setFront(cur);
      timer = setTimeout(() => {
        from.pause();
        from.src = src(idx + 1); // prepara o clipe seguinte na camada escondida
        from.load();
        busy = false;
      }, FADE * 1000 + 100);
    };

    const onTime = (e) => {
      const v = e.target;
      if (v !== layers[cur] || !v.duration) return;
      if (v.duration - v.currentTime <= FADE) next();
    };
    const onEnded = (e) => { if (e.target === layers[cur]) next(); };

    layers.forEach((v) => {
      v.addEventListener('timeupdate', onTime);
      v.addEventListener('ended', onEnded);
    });
    layers[0].play()?.catch(() => {});

    // pausa quando o separador do browser não está visível
    const onVis = () => { if (document.hidden) layers[cur].pause(); else layers[cur].play()?.catch(() => {}); };
    document.addEventListener('visibilitychange', onVis);

    return () => {
      clearTimeout(timer);
      document.removeEventListener('visibilitychange', onVis);
      layers.forEach((v) => {
        v.removeEventListener('timeupdate', onTime);
        v.removeEventListener('ended', onEnded);
        v.pause();
      });
    };
  }, [list.join('|')]); // eslint-disable-line react-hooks/exhaustive-deps

  const first = list[0];
  return (
    <>
      <video ref={a} className={`bg hv ${front === 0 ? 'on' : ''}`} poster={`/video/${first}.jpg`} muted playsInline autoPlay preload="auto" />
      <video ref={b} className={`bg hv ${front === 1 ? 'on' : ''}`} muted playsInline preload="auto" />
    </>
  );
}
