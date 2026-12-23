export function getWhatsAppUrl(gym, message = '') {
  if (gym.demo) return null;
  const number = (gym.contacts.whatsapp ?? '').replace(/[\s()+-]/g, '');
  if (!/^[1-9]\d{6,14}$/.test(number)) return null;
  const url = new URL(`https://wa.me/${number}`);
  if (message) url.searchParams.set('text', message);
  return url.href;
}

export function getInquiry(gym, offer) {
  const message = offer
    ? `Offer: ${offer.title}\n${offer.inquiry || gym.inquiry}`
    : gym.inquiry;
  return { message, url: getWhatsAppUrl(gym, message) };
}
