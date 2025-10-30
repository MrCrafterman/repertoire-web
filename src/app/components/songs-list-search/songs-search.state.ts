import { computed, DestroyRef, inject, Injectable, signal } from '@angular/core'
import { takeUntilDestroyed, toObservable } from '@angular/core/rxjs-interop'
import { catchError, debounceTime, distinctUntilChanged, filter, finalize, map, of } from 'rxjs'
import { normalizeKey } from '../../utils/helper'
import { Song, SongSearchResult } from '../../models/song'
import { TagResponseDTO } from '../../models/tag'
import { SongsService } from '../../services/songs.service'
import { APIResponse, ResponseSuccessData } from '../../models/response'
import Keycloak from 'keycloak-js'

@Injectable()
export class SongsSearchState {

  private readonly destroyRef = inject(DestroyRef)
  private readonly httpSongs  = inject(SongsService)
  private readonly keycloak = inject(Keycloak)

  private readonly cache     = new Map<string, Song[]>()
  private readonly composing = signal<boolean>(false)

  readonly name        = signal<string>('')
  readonly tags        = signal<TagResponseDTO[]>([])
  readonly allTags     = signal<boolean>(false)
  readonly showDeleted = signal<boolean>(false)
  readonly loading     = signal<boolean>(false)
  readonly results     = signal<Song[]>([])
  readonly total       = signal<number>(0)

  readonly key = computed(() => {
    const k = normalizeKey(this.name())
    const tagIds = this.tags().map(t => t.id).sort().join(',')
    return JSON.stringify({ k, tagIds, all: this.allTags(), del: this.showDeleted() })
  })

  constructor () {
    const name$ = toObservable(this.name).pipe(
        map(v => normalizeKey(v)),
        filter(() => !this.composing()),
        debounceTime(500),
        distinctUntilChanged(),
        takeUntilDestroyed(this.destroyRef)
    )

    name$.pipe(
      map(() => {
        const key = this.key()

        const cached = this.cache.get(key)

        if (cached) {
          this.results.set([...cached])
        }

        return this.fetch()
      })
    ).subscribe()
  }

  private fetch () {
    this.loading.set(true)
    const params = {
      name:        this.name(),
      allTags:     String(this.allTags()),
      showDeleted: String(this.showDeleted()),
      tags:        this.tags().map(t => t.id)
    }

    console.log('buscando')

    return this.httpSongs.getSongs<APIResponse<SongSearchResult>>(params).pipe(
      map(resp => this.handleResponse(resp)),
      catchError(() => {
        this.results.set([])
        return of(null)
      }),
      finalize(() => this.loading.set(false))
    ).subscribe()
  }

  private handleResponse (resp: APIResponse<SongSearchResult>) {
    if (this.isSuccess(resp)) {
      const { list, count } = resp.data.result

      this.total.set(count ?? 0)
      const arr = list ?? []
      this.results.set(arr)
      this.cache.set(this.key(), arr)
    } else {
      this.total.set(0)
      this.results.set([])
      this.cache.set(this.key(), [])
    }
  }

  resetFilters() {
    this.tags.set([])
    this.allTags.set(false)
    this.showDeleted.set(false)
    this.fetch()
  }

  setName (v: string) {
    this.name.set(v)
  }

  setTags (v: TagResponseDTO[]) {
    this.tags.set(v)
    this.fetch()
  }

  setAllTags (v: boolean) {
    this.allTags.set(v)
    this.fetch()
  }

  setShowDeleted (v: boolean){
    this.showDeleted.set(v)
    this.fetch()
  }

  setComposing (v: boolean) {
    this.composing.set(v)
  }

  hasRole(): boolean {
    return this.keycloak.hasResourceRole('songs:delete', 'repertoire-api')
  }

  private isSuccess<T>(r: APIResponse<T>): r is { status: number; data: ResponseSuccessData<T> } {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    return (r as any)?.data?.result !== undefined
  }
  

}
