export const environment = {
  production: false,
  apiBaseUrl: `http://localhost:5200/api`,

  keycloak: {
    url: 'http://localhost:8080',
    realm: 'repertoire-dev',
    client: 'repertoire-web',
    bearerPrefix: 'Bearer',
    urlPattern: /^(http:\/\/localhost:5200)(\/.*)?$/i
  }
}
