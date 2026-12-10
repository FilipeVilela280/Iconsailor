import Image from 'next/image';
import Link from 'next/link';
import SeaLines from '@/components/SeaLines';
import { Hero, Figure } from '@/components/Media';
import Carousel from '@/components/Carousel';
import { TYPES, TYPE_ORDER, plan } from '@/data/types';

export const metadata = { title: 'Apartamentos' };

const MATERIALS = [
  ['oak', 'Carvalho natural', 'Pavimento em soalho de carvalho e ripados em madeira maciça.', '/img/materiais/carvalho.jpg'],
  ['tile', 'Azulejo verde-água', 'Cerâmica vidrada artesanal na fachada e nas cozinhas.', '/img/materiais/azulejo-verde.jpg'],
  ['terr', 'Terrazzo claro', 'Pavimentos e paredes das casas de banho em grande formato.', '/img/materiais/terrazzo.jpg'],
  ['trav', 'Betão aparente', 'Estrutura de fachada em betão, mate e intemporal.', '/img/materiais/betao-travertino.jpg'],
  ['blue', 'Azul atlântico', 'Azulejo de banho em tons profundos de oceano.', '/img/materiais/azulejo-azul.jpg'],
];
const FEELINGS = [
  ['/img/interiores/t4-sala-vista.jpg', 'Luz', 'Vãos generosos que trazem o céu da Barra para dentro de casa.'],
  ['/img/interiores/t4-quarto.jpg', 'Calma', 'Tons naturais, texturas suaves e um silêncio que convida a abrandar.'],
  ['/img/exterior/cobertura-terraco.jpg', 'Brisa', 'Terraços que prolongam a casa para o exterior.'],
  ['/img/interiores/t4-jantar.jpg', 'Família', 'Espaços para crescer apenas nove apartamentos exclusivos num lugar com alma.'],
];

// Galeria do T4 Duplex: [imagem em /img/interiores, legenda, lugar no mosaico]
// As que têm lugar (m1–m4) aparecem no mosaico; as restantes só aparecem no carrossel ao clicar.
// A ordem desta lista é a ordem do carrossel.
const T4_GALLERY = [
  ['t4-sala', 'Sala e jantar', 'm4'],
  ['t4-quarto-2', 'Quarto', 'm3'],
  ['t4-cozinha', 'Cozinha', 'm2'],
  ['t4-quarto', 'Suite', 'm1'],
  ['t4-estar', 'Zona de estar'],
  ['t4-jantar', 'Sala de jantar'],
  ['t4-sala-vista', 'Sala com vista'],
  ['t4-sala-noite', 'Sala ao anoitecer'],
  ['t4-wc', 'Casa de banho'],
];
const MOSAIC_SIZES = { m4: '65vw', m3: '35vw', m2: '40vw', m1: '60vw' };

export default function Apartamentos() {
  return (
    <main>
      <Hero short video={[ 'momento-jantar', 'momento-cozinha', 'momento-ilha', 'momento-quarto', 'momento-banho', 'momento-estar']} eyebrow="Apartamentos">
        <h1>Interiores <em>que respiram.</em></h1>
      </Hero>

      <section className="blk">
        <div className="wrap split">
          <div className="reveal">
            <p className="eyebrow">Luz e serenidade</p>
            <h2 className="h2">O privilégio <em>de abrandar.</em></h2>
            <p className="lead">Sob a luz da Praia da Barra, os dias ganham um ritmo próprio, embalados pelo oceano e pela tranquilidade da ria. Em cada espaço, uma harmonia silenciosa une o exterior ao conforto privado um estilo de vida feito de despertares calmos e da paz de saber que a pressa do mundo fica sempre à porta.</p>
            
          </div>
          <Figure className="tall" src="/img/interiores/t4-estar.jpg" cap="Zona de estar · T4 Duplex" />
        </div>
      </section>

      <section className="blk" style={{ background: 'var(--white)' }}>
        <div className="wrap">
          <p className="eyebrow">Tipologias</p>
          <h2 className="h2">Cinco plantas, <em>uma para cada forma de viver.</em></h2>
          <div className="types">
            {TYPE_ORDER.map((k) => {
              const t = TYPES[k];
              return (
                <Link key={k} href={`/disponibilidade?tipo=${k === 'T4' ? 'T4' : t.name}`} className="type reveal">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <div className="pl"><img src={plan(t.plans[0])} alt={`Planta ${t.name}`} loading="lazy" /></div>
                  <div className="tx"><h4>{t.name}</h4><small className="type-units">Frações {t.units}</small><p>{t.desc}</p><span className="go">Ver frações →</span></div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      <section className="blk">
        <div className="wrap mosaic">
          {T4_GALLERY.map(([name, cap, slot]) => slot ? (
            <Figure key={name} className={slot} group="t4" src={`/img/interiores/${name}.jpg`} cap={cap} sizes={MOSAIC_SIZES[slot]} />
          ) : (
            // escondida: só entra no carrossel do visualizador
            <span key={name} hidden data-lb data-lb-group="t4" data-src={`/img/interiores/${name}.jpg`} data-cap={cap} />
          ))}
        </div>
      </section>

      <section className="blk" style={{ background: 'var(--white)' }}>
        <div className="wrap">
          <p className="eyebrow">Materiais</p>
          <h2 className="h2">Uma paleta <em>tirada da costa.</em></h2>
          <div className="mats">
            {MATERIALS.map(([sw, h, p, src]) => (
              <div key={sw} className="mat reveal">
                <div
                  className={`sw ${sw}${src ? ' zoomable' : ''}`}
                  {...(src && { 'data-lb': true, 'data-lb-group': 'materiais', 'data-src': src, 'data-cap': `${h} · ${p}`, role: 'button', tabIndex: 0, 'aria-label': `Ver textura: ${h}` })}
                >
                  {src && <Image src={src} alt={h} fill sizes="(max-width: 900px) 50vw, 20vw" style={{ objectFit: 'cover' }} />}
                  {src && <span className="zoom" aria-hidden="true">+</span>}
                </div>
                <h4>{h}</h4>
                <p>{p}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="blk">
        <div className="wrap split rev">
          <div className="reveal">
            <p className="eyebrow">Casas de banho</p>
            <h2 className="h2">Um ritual <em>diário de spa.</em></h2>
            <p className="lead">Bases de duche ao nível do chão, torneiras encastradas em preto mate, móveis suspensos em carvalho e uma parede de azulejo vidrado que muda com a luz.</p>
          </div>
          <Carousel
            slides={[
              { src: '/img/interiores/wc-verde.jpg', cap: 'Casa de banho · azulejo verde' },
              { src: '/img/interiores/wc-azul.jpg', cap: 'Casa de banho · azulejo azul' },
            ]}
          />
        </div>
      </section>

      <section className="blk dark sea">
        <SeaLines />
        <div className="wrap">
          <p className="eyebrow">Sentir</p>
          <h2 className="h2">Mais do que metros quadrados, <em>uma forma de estar.</em></h2>
          <div className="clips feelings">
            {FEELINGS.map(([src, h, p]) => (
              <div key={src} className="reveal">
                <Figure src={src} alt={h} style={{ aspectRatio: '4/5' }} sizes="(max-width: 900px) 50vw, 25vw" />
                <h3 className="feel-h">{h}</h3>
                <p className="feel-p">{p}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
