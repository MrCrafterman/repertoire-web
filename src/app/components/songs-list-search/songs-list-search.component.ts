import { Component, inject } from '@angular/core'
import { SongsSearchState } from './songs-search.state'
import { SongsListTableComponent } from './songs-list-table/songs-list-table.component'
import { SearchSongComponent } from './search-song/search-song.component'

@Component({
  selector: 'app-songs-list-search',
  template: `
    <div class="flex flex-col w-full items-center gap-8 pt-4 max-h-[calc(100dvh-5.5rem)] overflow-y-hidden">

      <h1 class="font-bold text-2xl">Buscar canciones</h1>

      <app-search-song class="w-full xl:max-w-9/12" />

      <app-songs-list-table class="w-full xl:max-w-9/12 flex-[1_1_auto] overflow-y-scroll" />

    </div>
  `,
  imports: [
    SearchSongComponent,
    SongsListTableComponent
  ],
  providers: [ SongsSearchState ]
})
export class SongsListSearchComponent {
  
  readonly state = inject(SongsSearchState)

}