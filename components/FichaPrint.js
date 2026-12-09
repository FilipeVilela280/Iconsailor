// Ficha da fração para impressão — A4 horizontal, com o desenho da brochura.
// Só aparece ao imprimir (botão "Imprimir ficha" na ficha da fração). Estilos em FichaPrint.css.
//   1. Apresentação: tipologia, áreas e planta
//   2. Fotografias
//   3. Áreas por divisão, alçado e estacionamento
//   4. Contracapa com contactos
import Logo from './Logo';
import { KeyPlan, Elevation } from './BuildingSchema';
import ParkingPlan from './ParkingPlan';
import { TYPES, img, plan } from '@/data/types';
import { FLOORS, ST_NAME, extTotal, m2, floorLabel } from '@/data/units';
import { spotsOf, parkingArea, SPOT_TYPE } from '@/data/parking';
import { CONTACTS, PROMOTER, LEGAL } from '@/data/contacts';
import './FichaPrint.css';

const BACK = '/brochura/pagina-26.jpg'; // contracapa da brochura (textura verde com o logótipo ICON)

function Head({ t, u, n }) {
  return (
    <header className="fp-head">
      <Logo className="fp-logo" />
      <span>{t.name} · Fração {u.id}</span>
      <b>{String(n).padStart(2, '0')}</b>
    </header>
  );
}

function Row({ pt, en, children, strong }) {
  return (
    <div className={`fp-row ${strong ? 'strong' : ''}`}>
      <span>{pt}<i>{en}</i></span>
      <b>{children}</b>
    </div>
  );
}

export default function FichaPrint({ u }) {
  const t = TYPES[u.model];
  const ext = extTotal(u);
  const floors = u.floors || [u.floor];
  const spots = spotsOf(u.id);
  const lug = (n) => `${n} ${n === 1 ? 'lugar' : 'lugares'}`;
  const levels = u.levels || [{ name: null, rooms: u.rooms }];
  const photos = t.gal.slice(0, 3);
  const duplex = !!u.floors;

  return (
    <div className="fp">
      {/* ---------- 1. Apresentação ---------- */}
      <section className="fp-page">
        <Head t={t} u={u} n={1} />
        <div className="fp-p1">
          <div className="fp-data">
            <p className="fp-eyebrow">{duplex ? 'Duplex · Penthouse' : 'Apartamento · Apartment'}</p>
            <h1>{t.name}</h1>
            <p className="fp-sub">Fração {u.id} · {floorLabel(u)}</p>
            <div className="fp-rule" />
            <div className="fp-table">
              <Row pt="Fração" en="Unit">{u.id} <small>({u.code})</small></Row>
              <Row pt="Piso" en="Floor">{floorLabel(u)}</Row>
              <Row pt="Área interior" en="Interior area">{m2(u.int)}</Row>
              <Row pt="Área exterior" en="Outdoor area">{m2(ext)}</Row>
              <Row pt="Área total" en="Total area" strong>{m2(u.int + ext)}</Row>
              <Row pt="Estacionamento" en="Parking">{lug(spots.length)}</Row>
              <Row pt="Estado" en="Status">{ST_NAME[u.st]}</Row>
              <Row pt="Preço" en="Price">{u.price || 'Sob consulta'}</Row>
            </div>
            <p className="fp-desc">{t.desc}</p>
            <div className="fp-key">
              {floors.map((f) => (
                <figure key={f}>
                  <KeyPlan floor={f} selected={u.id} mono />
                  <figcaption>{FLOORS[f].name}</figcaption>
                </figure>
              ))}
            </div>
          </div>
          <div className={`fp-plans n${t.plans.length}`}>
            {t.plans.map((p, k) => (
              <figure key={p}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={plan(p)} alt="" />
                <figcaption>{t.plans.length > 1 ? t.planNames[k] : 'Planta · Floor plan'}</figcaption>
              </figure>
            ))}
          </div>
        </div>
        <p className="fp-legal">Sem escala · Not to scale. {LEGAL}</p>
      </section>

      {/* ---------- 2. Fotografias ---------- */}
      <section className="fp-page">
        <Head t={t} u={u} n={2} />
        <div className="fp-p2">
          <div className="fp-text">
            <p className="fp-eyebrow">Interiores · Interiors</p>
            <h2>Luz e serenidade</h2>
            <p className="fp-sub">Light and serenity</p>
            <div className="fp-rule" />
            <p>{t.desc}</p>
            <p className="fp-en">Natural tones, soft textures and generous openings that bring the light of Praia da Barra inside.</p>
          </div>
          <div className={`fp-photos n${photos.length}`}>
            {photos.map((n) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={n} src={img(n)} alt="" />
            ))}
          </div>
        </div>
        <p className="fp-legal">Imagens meramente ilustrativas · Images for illustrative purposes only.</p>
      </section>

      {/* ---------- 3. Áreas e estacionamento ---------- */}
      <section className="fp-page">
        <Head t={t} u={u} n={3} />
        <div className={`fp-p3 ${duplex ? 'duplex' : ''}`}>
          <div className="fp-rooms">
            <p className="fp-eyebrow">Áreas · Areas</p>
            <h2>Divisões</h2>
            <div className="fp-rule" />
            <div className="fp-levels">
              {levels.map((lv, k) => (
                <div key={k}>
                  {lv.name && <p className="fp-cap">{lv.name}</p>}
                  <div className="fp-table small">
                    {lv.rooms.map(([n, a], j) => <Row key={j} pt={n} en="">{m2(a)}</Row>)}
                  </div>
                </div>
              ))}
            </div>
            <p className="fp-cap">Exterior</p>
            <div className="fp-table small">
              {u.ext.map(([n, a], j) => <Row key={j} pt={n} en="">{m2(a)}</Row>)}
              <Row pt="Área total" en="Total area" strong>{m2(u.int + ext)}</Row>
            </div>
          </div>
          <div className="fp-elev">
            <p className="fp-eyebrow">Localização no edifício</p>
            <Elevation floors={floors} current={null} size="100%" />
          </div>
          <div className="fp-park">
            <p className="fp-eyebrow">Estacionamento · Parking</p>
            <div className="fp-parkmap"><ParkingPlan unit={u.id} /></div>
            <div className="fp-table small">
              {spots.map((s) => <Row key={s.n} pt={`Lugar nº ${s.n}`} en={SPOT_TYPE[s.t]}>{m2(s.a)}</Row>)}
              <Row pt="Total" en={lug(spots.length)} strong>{m2(parkingArea(u.id))}</Row>
            </div>
          </div>
        </div>
        <p className="fp-legal">Sem escala · Not to scale. Áreas brutas indicativas, sujeitas a alteração.</p>
      </section>

      {/* ---------- 4. Contracapa ---------- */}
      <section className="fp-page fp-back">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="fp-bg" src={BACK} alt="" />
        <div className="fp-backin">
          <p className="fp-eyebrow">Acompanhe cada detalhe do projeto · Follow every detail of the project</p>
          <div className="fp-contacts">
            {CONTACTS.map((c) => (
              <div key={c.name}>
                <small>{c.role}</small>
                <b>{c.name}</b>
                <span>{c.tel}</span>
                <span>{c.email}</span>
              </div>
            ))}
          </div>
          <p className="fp-addr">{PROMOTER.address.join(' · ')} · {PROMOTER.siteLabel}</p>
          <p className="fp-legal light">{LEGAL}</p>
        </div>
      </section>
    </div>
  );
}
