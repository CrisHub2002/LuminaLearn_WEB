export const environment = {
  production: true,
  // Backend público de Render. Se mantiene separado de environment.prod.ts
  // para que Docker Compose siga usando el proxy local /api.
  apiUrl: 'https://lumina-learn-api.onrender.com/api',
};
