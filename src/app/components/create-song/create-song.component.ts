import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms'
import { CardModule } from 'primeng/card'
import { ChipModule } from 'primeng/chip'
import { Component, inject, OnInit, signal } from '@angular/core'
import { InputTextModule } from 'primeng/inputtext'
import { MultiSelectModule } from 'primeng/multiselect'
import { HttpClient } from '@angular/common/http'
import { finalize } from 'rxjs'
import { APIResponse } from '../../models/response'
import { TagListResponseDTO, TagResponseDTO } from '../../models/tag'
import { isSuccessResponse } from '../../utils/helper'
import { CommonModule } from '@angular/common'
import { TooltipModule } from 'primeng/tooltip'
import { ButtonModule } from 'primeng/button'

@Component({
  selector: 'app-create-song',
  template: `

    <p-card class="w-full">

      <form class="flex flex-col gap-4" [formGroup]="songForm">

        <div class="flex flex-col gap-2">
          <label for="songname">Nombre * </label>
          <input pInputText id="songname" aria-describedby="songname-help" formControlName="name" />
          <small id="songname-help">Nombre de la canción (nombre único).</small>
        </div>

        <div class="flex flex-col gap-2">
          <label for="audioname">Url de la canción </label>
          <input pInputText id="audioname" aria-describedby="audioname-help" formControlName="audio" />
          <small id="audioname-help">Url de la canción.</small>
        </div>

        <div class="flex flex-col gap-2">
          <label for="tags">Tags </label>
          <p-multiselect
              [options]="tags()"
              [loading]="loadingTags"
              [filter]="false" 
              id="tags"
              aria-describedby="tags-help"
              formControlName="tags"
              placeholder="Selecciona los tags"
              optionLabel="name"
              class="w-full"
          >
            <ng-template let-tag #item>
              <div class="flex items-center gap-2">
                  <div class="flex items-center gap-2">
                    <i
                        class="flex text-base p-0.5"
                        [attr.aria-label]="tag.description"
                        [ngClass]="'fi ' + tag.icon"
                    >
                    </i>
                    <span>
                      {{ tag.description }}
                    </span>
                  </div>
              </div>
            </ng-template>
            <ng-template let-tags #selecteditems>
              <div class="flex gap-1">
                @for (tag of tags; track tag) {
                  <p-chip [icon]="'pi ' + tag.icon" [label]="tag.description" />
                }
              </div>
            </ng-template>
          </p-multiselect>
          <small id="tags-help">Tags asociados a la canción.</small>
        </div>

      </form>

    </p-card>
  `,
  imports: [ ButtonModule, CardModule, ChipModule, CommonModule, InputTextModule, MultiSelectModule, TooltipModule, ReactiveFormsModule ]
})
export class CreateSongComponent implements OnInit {

  songForm = new FormGroup({
    name: new FormControl('', [Validators.required, Validators.min(2), Validators.max(255)]),
    audio: new FormControl('', [Validators.max(255)]),
    tags: new FormControl([])
  })

  tags = signal<TagResponseDTO[]>([])
  loadingTags = false

  httpClient = inject(HttpClient)

  ngOnInit (): void {
    this.getTags()
  }

  private getTags (): void {
    this.loadingTags = true
    this.httpClient.get<APIResponse<TagListResponseDTO>>('http://localhost:5200/api/tags')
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
