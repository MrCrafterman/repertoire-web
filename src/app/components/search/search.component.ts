import { HttpClient, HttpHeaders } from "@angular/common/http"
import { Component, DestroyRef, inject, OnInit, signal } from "@angular/core"
import { FormControl, ReactiveFormsModule } from "@angular/forms"
import { AutoFocusModule } from 'primeng/autofocus'
import { CardModule } from 'primeng/card'
import { CommonModule } from "@angular/common"
import { InputTextModule } from 'primeng/inputtext'
import { TableModule } from 'primeng/table'
import { catchError, debounceTime, distinctUntilChanged, filter, map, of, startWith, switchMap } from "rxjs"
import { takeUntilDestroyed } from '@angular/core/rxjs-interop'
import { TooltipModule } from 'primeng/tooltip'
import { Song, SongSearchResult } from '../../models/song'
import { APIResponse, ResponseSuccessData } from "../../models/response"
import { normalizeKey } from "../../utils/helper"
import { CreateSongComponent } from "../create-song/create-song.component"

@Component({
  selector: 'app-search',
  template: `
    <div class="flex flex-col w-full items-center">

      <div class="flex flex-col w-[50rem] p-20 gap-12">

        <app-create-song />

        <p-card>
          <label class="font-noto-sans text-" for="searchSong">
            Buscar:
          </label>
          <input
            pInputText
            [pAutoFocus]="true"
            [formControl]="searchFormCtrl"
            (compositionstart)="composing = true"
            (compositionend)="composing = false"
            id="searchSong"
            name="searchSong"
            type="text"
            class="font-noto-sans"
            pSize="large"
            placeholder="Ej: Buscar..."
          />
        </p-card>
      </div>

      <p-table [value]="songs()" class="min-w-96 m-20 rounded-3xl">
        <ng-template #header>
          <tr>
            <th>Nombre</th>
            <th style="width: 20%;">Audio</th>
          </tr>
        </ng-template>
        <ng-template #body let-song>
          <tr>
            <td>
              <div class="flex justify-between">
                <p>
                  {{ song.name }}
                </p>
                <span>
                  @for (tag of song.tags; track tag) {
                    <i
                        class="text-base p-0.5"
                        [attr.aria-label]="tag.description"
                        [ngClass]="'fi ' + tag.icon">
                    </i>
                  }
                </span>
              </div>
            </td>
            <td>
              {{ song.audio }}
            </td>
          </tr>
        </ng-template>
        <ng-template #emptymessage>
          <tr>
            <td colspan="5">No customers found.</td>
          </tr>
        </ng-template>
      </p-table>
    </div>
  `,
  imports: [ AutoFocusModule, CardModule, CommonModule, CreateSongComponent, ReactiveFormsModule, InputTextModule, TableModule, TooltipModule ]
})
export class SearchComponent implements OnInit {
  
  private readonly http = inject(HttpClient)
  private readonly destroyRef = inject(DestroyRef)

  private readonly LIMIT  = 200
  private readonly OFFSET = 0
  private readonly cache = new Map<string, Song[]>()

  searchFormCtrl = new FormControl<string>('', { nonNullable: true })
  songs = signal<Song[]>([])
  loading = signal(false)
  composing = false
  
  ngOnInit (): void {
    this.searchFormCtrl.valueChanges
        .pipe(
          filter(() => !this.composing),
          map(q => q.trim()),
          startWith(''),
          filter(q => q.length >= 2 || q.length === 0),
          debounceTime(300),
          distinctUntilChanged(),
          switchMap((q: string) => {
            const key = normalizeKey(q)
            if (key.length === 0) {
              this.songs.set([])
              return of(null)
            }

            const cached = this.cache.get(key)

            if (cached) {
              this.songs.set(this.cache.get(q)!)
            }

            this.loading.set(true)

            return this.http.get<APIResponse<SongSearchResult>>('http://localhost:8080/api/songs', {
                params: {
                  name: q,
                  // limit: String(this.LIMIT),
                  // offset: String(this.OFFSET)
                },
                headers: new HttpHeaders({ 'Cache-Control': 'no-cache' })
              }).pipe(
                map(resp => {
                  if (this.isSuccess<SongSearchResult>(resp)) {
                    const { list, count } = resp.data.result

                    const current = this.songs()
                    const currentIds = new Set(current.map(s => s.id))
                    const onlyNew = list.filter(s => !currentIds.has(s.id))

                    if (onlyNew.length) {
                      const merged = [...onlyNew, ...current]
                      this.songs.set(merged)
                      this.cache.set(key, merged)
                    } else if (!cached) {
                      this.songs.set(list)
                      this.cache.set(key, list)
                    }
                  } else {
                    console.log('Error en la búsqueda')
                    this.songs.set([])
                  }
                  this.loading.set(false)
                  return null
                }),
                catchError(() => {
                  console.log('Error en la petición')
                  if (!cached) this.songs.set([])
                  this.loading.set(false)
                  return of (null)
                })
            )
          }),
          takeUntilDestroyed(this.destroyRef)
        )
        .subscribe()
  }

  isSuccess<T>(r: APIResponse<T>): r is { status: number; data: ResponseSuccessData<T> } {
    return (r as any)?.data?.result !== undefined
  }

}