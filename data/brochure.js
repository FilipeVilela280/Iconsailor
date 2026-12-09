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
  meta: 'PDF · Alta qualidade · 13,4 MB',
  count: 26,
  page: (n) => `/brochura/pagina-${String(n).padStart(2, '0')}.jpg`,
};

// Capítulos (página inicial de cada um) — usados no menu "Ir para" da brochura digital.
export const CHAPTERS = [
  [1, 'Capa'],
  [4, 'Gafanha da Nazaré'],
  [5, 'Praia da Barra'],
  [6, 'Ria de Aveiro'],
  [7, 'O projeto'],
  [9, 'Localização'],
  [10, 'Arquitetura'],
  [12, 'Materiais'],
  [13, 'Características'],
  [14, 'Interiores'],
  [16, 'Tipologias'],
  [17, 'Plantas T2'],
  [20, 'T4 Duplex'],
  [24, 'Cobertura'],
  [25, 'Contactos'],
];
