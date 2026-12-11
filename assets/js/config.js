/* ===== CONFIGURAÇÃO — troque aqui, sem mexer no resto do código ===== */
window.OIKOS = {
  PIXEL_ID: '',                       // [TROCAR] ID do Meta Pixel (só números). Vazio = pixel desligado
  WHATSAPP: '553132835777',           // WhatsApp da Oikos (31) 3283-5777 — troque se o atendimento for outro número (55 + DDD + número, só dígitos)
  APPS_SCRIPT_URL: 'https://script.google.com/macros/s/AKfycbykqpNJPAQwqveiPYLz5lcyDRrxf9LtypG6MNY8YFiwIF29iUF34yCWVubBiB9NNutZ/exec',                // URL do App da Web (grava as respostas na planilha Lista 2027)
  DESTINO_FORM: 'ambos'               // 'sheets' | 'whatsapp' | 'ambos'
};
/* Meta Pixel — código base (dispara PageView) */
if (window.OIKOS.PIXEL_ID) {
  !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?
  n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;
  n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;
  t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,
  document,'script','https://connect.facebook.net/en_US/fbevents.js');
  fbq('init', window.OIKOS.PIXEL_ID);
  fbq('track', 'PageView');
}
window.track = function (ev, params) { if (window.fbq) fbq('track', ev, params || {}); };
