// Filme principal (ficheiro próprio em /public/video) e clipes curtos em /public/video
// srcMobile: versão 720p, usada em ecrãs pequenos (mais leve para dados móveis)
export const FILM = { src: '/video/icon-sailor-filme.mp4', srcMobile: '/video/icon-sailor-filme-m.mp4', poster: '/video/icon-sailor-filme.jpg' };

export const CLIPS = [
  ['drone-ria', 'Vista aérea · Barra e Ria'],
  ['fachada-rua', 'Fachada principal'],
  ['fachada-esquina', 'A esquina'],
  ['fachada-passeio', 'Na rua'],
  ['fachada-varandas', 'Varandas e floreiras'],
  ['cobertura-terraco', 'Terraço da cobertura'],
  ['cobertura-lounge', 'Lounge exterior'],
  ['cobertura-pergola', 'Pérgola e solário'],
  ['momento-sala', 'Sala de estar'],
  ['momento-estar', 'Fim de tarde'],
  ['momento-jantar', 'Sala de jantar'],
  ['momento-cozinha', 'Cozinha'],
  ['momento-ilha', 'Ilha da cozinha'],
  ['momento-vinho', 'À mesa'],
  ['momento-quarto', 'Suite'],
  ['momento-calma', 'Detalhe'],
  ['momento-luz', 'Luz do entardecer'],
  ['momento-banho', 'Casa de banho'],
];

// Pontos de interesse do mapa do catálogo. Tempos aproximados — confirmar.
export const DISTANCES = [
  { p: 'ria', name: 'Passadiço sobre a Ria', v: 3, u: 'min a pé' },
  { p: 'praia', name: 'Praia do Paredão (Praia Velha)', v: 8, u: 'min a pé' },
  { p: 'farol', name: 'Farol da Barra', v: 8, u: 'min a pé' },
  { p: 'escola', name: 'Escola e creche', v: 5, u: 'min a pé' },
  { p: 'parque', name: 'Parque infantil Quinta da Barra', v: 10, u: 'min a pé' },
  { p: 'costa', name: 'Costa Nova', v: 5, u: 'min de carro' },
  { p: 'aveiro', name: 'Centro de Aveiro', v: 15, u: 'min de carro' },
  { p: 'porto', name: 'Aeroporto do Porto', v: 60, u: 'min de carro' },
];
