export function getContactLinks(value) {
  let digits = String(value || '').replace(/\D/g, '');
  if (digits.length === 10 && digits.startsWith('0')) digits = '94' + digits.slice(1);
  if (digits.length < 7 || digits.length > 15) return null;
  return { call: 'tel:+' + digits, whatsapp: 'https://wa.me/' + digits };
}
