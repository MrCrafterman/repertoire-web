import { Component, inject } from '@angular/core'
import { ButtonModule } from 'primeng/button'
import { CardModule } from 'primeng/card'
import { IconFieldModule } from 'primeng/iconfield'
import { InputGroupModule } from 'primeng/inputgroup'
import { InputGroupAddonModule } from 'primeng/inputgroupaddon'
import { InputIconModule } from 'primeng/inputicon'
import { PopoverModule } from 'primeng/popover'
import { AdvancedSongFiltersComponent } from '../advanced-song-filters/advanced-song-filters.component'
import { SongsSearchState } from '../songs-search.state'
import { FormsModule } from '@angular/forms'
import { AutoFocusModule } from 'primeng/autofocus'
import { NgClass } from '@angular/common'
import { InputTextModule } from 'primeng/inputtext'

@Component({
  selector: 'app-search-song',
  template: `
    <p-card class="w-full">
      <p-inputgroup>
        <p-iconfield>
          <p-inputicon [ngClass]="{ 'pi pi-spinner pi-spin' : state.loading(), 'pi pi-search' : !state.loading() }" /> 
          <input
            class="z-0"
            pInputText
            [pAutoFocus]="true"
            [ngModel]="state.name()"
            (ngModelChange)="state.setName($event)"
            (compositionstart)="state.setComposing(true)"
            (compositionend)="state.setComposing(false)"
            id="searchSong"
            name="searchSong"
            type="text"
            placeholder="Buscar..."
          />
        </p-iconfield>
        <p-inputgroup-addon>
            <p-button icon="fi fi-rr-settings-sliders" severity="secondary" variant="text" (click)="menuFilters.toggle($event)" />
        </p-inputgroup-addon>
      </p-inputgroup>
      <div class="flex h-4">
        @if (state.total() > 0) {
        <small>Se encontraron <strong>{{ state.total() }}</strong> canciones.</small>
        }
      </div>
      <p-popover #menuFilters>
        <ng-template #content>
          <app-advanced-song-filters />
        </ng-template>
      </p-popover>
    </p-card>
  `,
  imports: [ CardModule, InputTextModule, InputGroupModule, InputIconModule, IconFieldModule, InputGroupAddonModule, ButtonModule, PopoverModule, AdvancedSongFiltersComponent, FormsModule, AutoFocusModule, NgClass ]
})
export class SearchSongComponent {
  
  readonly state = inject(SongsSearchState)

}
