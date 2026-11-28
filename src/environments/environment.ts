export const environment = {
  production: false,
  /**
   * URL base de la API.
   * En desarrollo queda vacía para que el proxy de `ng serve` (proxy.conf.json)
   * redirija /products → http://localhost:3000 (backend Express).
   * En producción, coloca aquí la URL real, ej: 'https://api.tudominio.com'.
   */
  apiBase: '',
};
