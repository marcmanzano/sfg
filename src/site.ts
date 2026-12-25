export const SITE = {
  name: 'Ganxons',
  url: 'https://ganxons.com',
  email: 'hola@ganxons.com',
  owner: 'Marc Manzano',
  town: 'Sant Feliu de Guíxols',
  // Town centre coordinates, used by the live "Guíxols right now" widget.
  lat: 41.7801,
  lon: 3.0302,
  timezone: 'Europe/Madrid',
  // Set via GitHub repository variable GA_MEASUREMENT_ID (e.g. G-XXXXXXXXXX).
  gaMeasurementId: (() => {
    const raw = (import.meta.env.PUBLIC_GA_MEASUREMENT_ID ?? '').trim();
    return /^G-[A-Z0-9]+$/i.test(raw) ? raw : '';
  })(),
};
