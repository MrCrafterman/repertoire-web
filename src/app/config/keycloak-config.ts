import {
  AutoRefreshTokenService,
  createInterceptorCondition,
  IncludeBearerTokenCondition,
  provideKeycloak,
  UserActivityService,
  withAutoRefreshToken
} from 'keycloak-angular'
import { environment } from '../../environments/environment.development'

export const urlCondition = createInterceptorCondition<IncludeBearerTokenCondition>({
  urlPattern: environment.keycloak.urlPattern,
  bearerPrefix: environment.keycloak.bearerPrefix
})

export const provideKeycloakAngular = () =>
  provideKeycloak({
    config: {
      url: environment.keycloak.url,
      realm: environment.keycloak.realm,
      clientId: environment.keycloak.client
    },
    initOptions: {
      onLoad: 'check-sso',
      pkceMethod: 'S256',
      silentCheckSsoRedirectUri: globalThis.location.origin + '/assets/keycloak/silent-check-sso.html'
    },
    features: [
      withAutoRefreshToken(
      /*
      {
        onInactivityTimeout: 'logout',
        sessionTimeout: 60000
      }
      */
      )
    ],
    providers: [ AutoRefreshTokenService, UserActivityService ]
  })