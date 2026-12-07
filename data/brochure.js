// Brochura do empreendimento.
// - viewer: página /brochura (brochura digital para folhear, com download lá dentro)
// - href:   PDF para descarregar (em /public/docs)
// - pages:  imagens das páginas em /public/brochura/pagina-01.jpg, pagina-02.jpg, …
//   Para atualizar a brochura: substituir as imagens (mesmos nomes) e o PDF, e acertar `count`.
export const BROCHURE = {
  viewer: '/brochura',
  href: '/docs/icon-sailor-brochura-v2.pdf',
  filename: 'Icon-Sailor-Brochura.pdf',
  cover: '/brochura/pagina-01.jpg',
  meta: 'PDF · 24 páginas · 4,9 MB',
  count: 24,
  page: (n) => `/brochura/pagina-${String(n).padStart(2, '0')}.jpg`,
};

// Capítulos (página inicial de cada um) — usados no menu "Ir para" da brochura digital.
export const CHAPTERS = [
  [1, 'Capa'],
  [2, 'Gafanha da Nazaré'],
  [3, 'Praia da Barra'],
  [4, 'Ria de Aveiro'],
  [5, 'O projeto'],
  [7, 'Localização'],
  [8, 'Arquitetura'],
  [10, 'Materiais'],
  [11, 'Características'],
  [12, 'Interiores'],
  [14, 'Tipologias'],
  [15, 'Plantas T2'],
  [18, 'T4 Duplex'],
  [22, 'Cobertura'],
  [23, 'Contactos'],
];
