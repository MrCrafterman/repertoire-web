import { AfterViewInit, Component, ElementRef, inject, ViewChild } from '@angular/core'
import { ButtonModule } from 'primeng/button'
import { Editor } from '@tiptap/core'
import { Decoration, DecorationSet } from '@tiptap/pm/view'
import StarterKit from '@tiptap/starter-kit'
import { CHORD_LIST, ChordHighlighterList } from '../../components/editor/color-highlighter'

@Component({
  selector: 'app-create-song',
  template: `
    <div #tiptap class="bg-surface-0 rounded-lg"></div>
  `,
  imports: [ ButtonModule ]
})
export class CreateSongComponent implements AfterViewInit {

  @ViewChild('tiptap') tiptapElement!: ElementRef

  private readonly editor = new Editor({
      element: null,
      extensions: [
        StarterKit,
        ChordHighlighterList.configure({
          chords: CHORD_LIST,        // <== tu lista
          caseSensitive: false,
          useWordBoundary: true,
          className: 'chord-token',  // estilos abajo
      }),
     ],
      autofocus: 'end',
      content: `<p>C            D                   C         D</p><p>    Entra en mi vida, te abro la puerta</p><p>                  D              A7</p><p>    Sé que en tus brazos ya no habrá noches desiertas</p>`,
      injectCSS: false,
      parseOptions: { preserveWhitespace: 'full' },
      editorProps: {
        attributes: {
          class: 'max-h-[calc(100dvh-5.5rem)] overflow-y-scroll p-2 focus:outline-none',
        },
      }
    })

  ngAfterViewInit (): void {
    const canvas = this.tiptapElement.nativeElement
    if (!canvas) return

    this.editor.mount(canvas)
  }
  
}