import { Component, inject } from '@angular/core'
import { ButtonModule } from 'primeng/button'
import Keycloak from 'keycloak-js'

@Component({
  selector: 'app-create-song',
  template: `
    <div class="block">Esta es una ruta protegida</div>

    <p-button label="Logout" [raised]="true" severity="secondary" (click)="tryLogout()" />

  `,
  imports: [ ButtonModule ]
})
export class CreateSongComponent {

  private readonly keycloak = inject(Keycloak)

  tryLogout (): void {
    this.keycloak.logout({ redirectUri: location.origin })
  }
  
}