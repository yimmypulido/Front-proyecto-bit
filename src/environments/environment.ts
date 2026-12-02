export const environment = {
  production: false,
  /**
   * URL base de la API.
   * En desarrollo, el proxy envía /api/* al backend Express.
   * Si el backend se sirve desde otro origen, usa su URL con el prefijo /api.
   */
  apiBase: '/api',
};
