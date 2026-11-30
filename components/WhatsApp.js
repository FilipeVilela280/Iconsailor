'use client';
import { usePathname } from 'next/navigation';
import { whatsappHref } from '@/data/contacts';

/** Botão flutuante de WhatsApp. O número e a mensagem estão em data/contacts.js (WHATSAPP). */
export default function WhatsApp() {
  const path = usePathname();
  if (path.startsWith('/tour/')) return null; // visita 360° em ecrã inteiro
  return (
    <a className="wa-float" href={whatsappHref()} target="_blank" rel="noopener noreferrer" aria-label="Falar connosco no WhatsApp">
      <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
        {/* símbolo do WhatsApp em traço fino, como os ícones do site */}
        <path d="M3.6 20.4l1.2-4.1A8.6 8.6 0 1 1 8 19.3z" />
        <path d="M9.2 8.3c.3-.6.6-.6.9-.6h.5c.2 0 .4.1.5.4l.7 1.7c.1.2 0 .4-.1.6l-.5.6c-.1.2-.1.3 0 .5.5.9 1.3 1.7 2.3 2.2.2.1.3.1.5 0l.6-.7c.2-.2.4-.2.6-.1l1.6.8c.2.1.3.3.3.5 0 .5-.3 1.3-1 1.6-.6.3-1.4.3-2.4-.1-2.1-.8-3.8-2.5-4.6-4.6-.4-1-.3-1.9.1-2.5z" />
      </svg>
      <span>Fale connosco</span>
    </a>
  );
}
