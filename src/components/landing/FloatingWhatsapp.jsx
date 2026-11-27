import React from 'react';
import { MessageCircle } from 'lucide-react';
import { useContact } from '../../hooks/useContact';
import { waLink } from '../../hooks/useWhatsapp';

export default function FloatingWhatsapp() {
  const { getContactValue, loading } = useContact();
  const whatsappLink = waLink(getContactValue('whatsapp'));

  if (loading || !whatsappLink) return null;

  return (
    <a href={whatsappLink} target="_blank" rel="noopener noreferrer" className="pl-float pl-chrome" aria-label="Chat lewat WhatsApp">
      <MessageCircle size={26} aria-hidden="true" />
    </a>
  );
}
