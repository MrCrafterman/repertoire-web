import { ApplicationConfig, provideBrowserGlobalErrorListeners, provideZonelessChangeDetection } from '@angular/core'
import { provideRouter } from '@angular/router'
import { provideAnimationsAsync } from '@angular/platform-browser/animations/async'
import { providePrimeNG } from 'primeng/config'
import { provideHttpClient, withInterceptors } from '@angular/common/http'
import { INCLUDE_BEARER_TOKEN_INTERCEPTOR_CONFIG, includeBearerTokenInterceptor } from 'keycloak-angular'

import { routes } from './app.routes'
import { PrimeNgConfig } from './config/theme-config'
import { provideKeycloakAngular, urlCondition } from './config/keycloak-config'

export const appConfig: ApplicationConfig = {
  providers: [
    provideAnimationsAsync(),
    providePrimeNG(PrimeNgConfig),
    provideBrowserGlobalErrorListeners(),
    provideKeycloakAngular(),
    provideZonelessChangeDetection(),
    provideRouter(routes),
    {
      provide: INCLUDE_BEARER_TOKEN_INTERCEPTOR_CONFIG,
      useValue: [ urlCondition ]
    },
    provideHttpClient(withInterceptors([includeBearerTokenInterceptor]))
  ]
}

