import { Component, inject } from '@angular/core'
import { SongsSearchState } from '../songs-search.state'
import { TableModule } from 'primeng/table'
import { NgClass } from '@angular/common'
import { ButtonModule } from 'primeng/button'
import { TagModule } from 'primeng/tag'

@Component({
  selector: 'app-songs-list-table',
  templateUrl: './songs-list-table.component.html',
  imports: [ TableModule, NgClass, ButtonModule, TagModule ]
})
export class SongsListTableComponent {

  readonly state = inject(SongsSearchState)

}