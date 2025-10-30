import { Component, effect, inject, OnInit } from '@angular/core'
import { Router, RouterOutlet } from '@angular/router'
import { KEYCLOAK_EVENT_SIGNAL, KeycloakEventType, ReadyArgs, typeEventArgs } from 'keycloak-angular'
import { MenubarModule } from 'primeng/menubar'
import Keycloak, { KeycloakProfile } from 'keycloak-js'
import { AvatarModule } from 'primeng/avatar'
import { NgClass } from '@angular/common'
import { ButtonModule } from 'primeng/button'
import { MenuModule } from 'primeng/menu'
import { MenuItem } from 'primeng/api'
import { TooltipModule } from 'primeng/tooltip'

@Component({
  selector: 'app-root',
  imports: [AvatarModule, RouterOutlet, MenubarModule, NgClass, ButtonModule, MenuModule, TooltipModule ],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App implements OnInit {

  authenticated = false
  userProfile: null | KeycloakProfile = null
  menuitems: MenuItem[] | undefined
  profileItems: MenuItem[] | undefined

  private readonly keycloak = inject(Keycloak)
  private readonly keycloakSignal = inject(KEYCLOAK_EVENT_SIGNAL)
  private readonly router = inject(Router)
  
  constructor () {
    effect(() => {
      const keycloakEvent = this.keycloakSignal()

      if (keycloakEvent.type === KeycloakEventType.Ready) {
        this.authenticated = typeEventArgs<ReadyArgs>(keycloakEvent.args)

        if (this.authenticated) {
          this.loadUserProfile()
        }
      }

      if (keycloakEvent.type === KeycloakEventType.AuthLogout) {
        this.authenticated = false
        this.userProfile = null
      }
    })
  }

  ngOnInit (): void {
    this.menuitems = [{
        label: 'Páginas',
        items: [{
          label: 'Canciones',
          icon: 'fi fi-rr-music-alt',
          command: () => {
            this.router.navigate(['/'])
          }
        }]
      }, {
        label: 'CRUD',
        items: [{
          label: 'Canciones',
          icon: 'fi fi-rr-list-music',
          command: () => {
            this.router.navigate(['/create-song'])
          }
        }, {
          label: 'Tags',
          icon: 'fi fi-rr-tags',
          routerLink: '/crud/songs'
        }]
      }
    ]

    this.profileItems = [{
      label: 'Perfil',
      items: [{
        label: 'Settings',
        icon: 'fi fi-rr-gears',
        disabled: true
      }, {
        label: 'Cerrar sesión',
        icon: 'fi fi-rr-exit',
        command: () => {
          this.keycloak.logout({ redirectUri: globalThis.location.origin })
        }
      }]
    }]

  }

  tryLogin (): void {
    this.keycloak.login()
  }

  private async loadUserProfile() {
    this.userProfile = await this.keycloak.loadUserProfile()
  }

}
