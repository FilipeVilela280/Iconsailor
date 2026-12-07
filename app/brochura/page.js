import Flipbook from '@/components/Flipbook';

export const metadata = {
  title: 'Brochura digital',
  description: 'Folheie a brochura do Icon Sailor online e descarregue-a em PDF.',
  openGraph: { images: ['/brochura/pagina-01.jpg'] },
};

export default function Brochura() {
  return (
    <main>
      <Flipbook />
    </main>
  );
}
