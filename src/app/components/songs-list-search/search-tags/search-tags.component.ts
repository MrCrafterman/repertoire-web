import { NgClass } from '@angular/common'
import { Component, inject, OnInit, signal } from '@angular/core'
import { ChipModule } from 'primeng/chip'
import { MultiSelectModule } from 'primeng/multiselect'
import { TagListResponseDTO, TagResponseDTO } from '../../../models/tag'
import { APIResponse } from '../../../models/response'
import { finalize } from 'rxjs'
import { isSuccessResponse } from '../../../utils/helper'
import { FormsModule } from '@angular/forms'
import { SongsSearchState } from '../songs-search.state'
import { TagsService } from '../../../services/tags.service'

@Component({
  selector: 'app-search-tags',
  templateUrl: './search-tags.component.html',
  imports: [ FormsModule, MultiSelectModule, ChipModule, NgClass ]
})
export class SearchTagsComponent implements OnInit {

  readonly state = inject(SongsSearchState)
  
  tags        = signal<TagResponseDTO[]>([])
  loadingTags = false

  tagsService = inject(TagsService)

  ngOnInit (): void {
    this.getTags()
  }

  private getTags (): void {
    this.loadingTags = true
    this.tagsService.getTags<APIResponse<TagListResponseDTO>>()
    .pipe(finalize(() => this.loadingTags = false))
    .subscribe({
      next: (resp) => {
        if (isSuccessResponse<TagListResponseDTO>(resp)) {
          this.tags.set(resp.data.result.list)
        }
      },
      error: (error) => {
        console.log(error)
      }
    })
  }

}