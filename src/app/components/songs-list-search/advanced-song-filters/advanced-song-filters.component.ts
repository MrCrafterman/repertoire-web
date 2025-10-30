import { Component, inject } from '@angular/core'
import { FormsModule } from '@angular/forms'
import { ButtonModule } from 'primeng/button'
import { ToggleSwitchModule } from 'primeng/toggleswitch'
import { ToolbarModule } from 'primeng/toolbar'
import { SearchTagsComponent } from '../search-tags/search-tags.component'
import { SongsSearchState } from '../songs-search.state'
import { TooltipModule } from 'primeng/tooltip'

@Component({
  selector: 'app-advanced-song-filters',
  templateUrl: `./advanced-song-filters.component.html`,
  imports: [ButtonModule, ToolbarModule, TooltipModule, ToggleSwitchModule, FormsModule, SearchTagsComponent]
})
export class AdvancedSongFiltersComponent {

  readonly state = inject(SongsSearchState)

}
