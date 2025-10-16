import { HttpClient } from "@angular/common/http"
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
import { Song } from '../models/song'
import { FlatIconPipe } from "../pipe/icons.pipe"

@Component({
  selector: 'app-search',
  styleUrl: 'search.component.css',
  template: `
    <div class="flex justify-center m-20">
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
      <ng-template #body let-product>
        <tr>
          <td>
            <div class="flex justify-between">
              <p>
                {{ product.name }}
              </p>
              <span>
                @for (iconName of product.properties; track iconName) {
                  <i
                      class="text-base p-0.5"
                      [attr.aria-label]="(iconName | flatIconPipe).tooltip"
                      [ngClass]="(iconName | flatIconPipe).value"
                      [pTooltip]="(iconName | flatIconPipe).tooltip"
                      tooltipPosition="top">
                  </i>
                }
              </span>
            </div>
          </td>
          <td>
            {{ product.audio }}
          </td>
        </tr>
      </ng-template>
      <ng-template #emptymessage>
        <tr>
          <td colspan="5">No customers found.</td>
        </tr>
      </ng-template>
    </p-table>
  `,
  imports: [AutoFocusModule, CardModule, CommonModule, ReactiveFormsModule, InputTextModule, TableModule, TooltipModule, FlatIconPipe]
})
export class SearchComponent implements OnInit {
  
  private readonly http = inject(HttpClient)
  private readonly destroyRef = inject(DestroyRef)

  searchFormCtrl = new FormControl<string>('', { nonNullable: true })
  songs = signal<Song[]>([])
  loading = signal(false)
  composing = false

  private cache = new Map<string, Song[]>()
  
  ngOnInit (): void {
    this.searchFormCtrl.valueChanges
        .pipe(
          filter(() => !this.composing),
          map(v => v.trim()),
          startWith(''),
          filter(v => v.length >= 2 || v.length === 0),
          debounceTime(300),
          distinctUntilChanged(),
          switchMap(v => {
            if (v.length === 0) {
              this.songs.set([])
              return of(null)
            }

            if (this.cache.has(v)) {
              this.songs.set(this.cache.get(v)!)
              return of(null)
            }

            this.loading.set(true)

            return this.http.get<Song[]>('assets/mocks/songs.json', { params: { query: v } }).pipe(
                catchError(() => of([])),
                map(response => {
                  this.cache.set(v, response)
                  this.songs.set(response)
                  this.loading.set(false)
                  return null
                })
            )
          }),
          takeUntilDestroyed(this.destroyRef)
        )
        .subscribe()
  }

}