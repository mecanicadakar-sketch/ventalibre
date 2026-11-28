// Límites de cada plan. maxProducts: null significa ilimitado.
export const PLANS = {
  gratis: { label: 'Gratis', price: 0, maxProducts: 10, maxPhotos: 3 },
  emprendedor: { label: 'Emprendedor', price: 99000, maxProducts: 100, maxPhotos: 10 },
  empresario: { label: 'Empresario', price: 199000, maxProducts: null, maxPhotos: 30 },
};

export const PLAN_KEYS = Object.keys(PLANS);
export const planOf = (key) => PLANS[key] || PLANS.gratis;
