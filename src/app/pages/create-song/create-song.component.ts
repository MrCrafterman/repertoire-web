import { AfterViewInit, Component, ElementRef, inject, OnDestroy, ViewChild } from '@angular/core'
import { Editor, JSONContent } from '@tiptap/core'
import { TiptapEditorDirective } from 'ngx-tiptap'
import { FormsModule } from '@angular/forms'
import { ChordsMention } from '../../components/editor/chords-mention/chords-mention.component'
import Mention from '@tiptap/extension-mention'
import Document from '@tiptap/extension-document';
import Paragraph from '@tiptap/extension-paragraph';
import Text from '@tiptap/extension-text';
import { HttpClient } from '@angular/common/http'
import { Popover, PopoverModule } from 'primeng/popover'
import { CommonModule } from '@angular/common'
import { TooltipModule } from 'primeng/tooltip';

@Component({
  selector: 'app-create-song',
  template: `
  <button pTooltip="Confirm to proceed" showDelay="1000" hideDelay="300">Hola</button>
    <tiptap-editor [editor]="editor" [(ngModel)]="value"></tiptap-editor>

    <!-- Ancla invisible donde se “pega” el popover -->
    <span #suggestionAnchor class="suggestion-anchor"></span>

    <!-- Popover de PrimeNG -->
    <p-popover #chordsPopover [dismissable]="true">
      @if (suggestionVisible) {
      <ng-template #content styleClass="p-0-5">
        <app-chords-mention [props]="suggestionProps" />
      </ng-template>
      }
    </p-popover>
  `,
  styles: `
    .suggestion-anchor {
      position: fixed;
      top: 0;
      left: 0;
      width: 0;
      height: 0;
      pointer-events: none;
    }
  `,
  imports: [ TiptapEditorDirective, TooltipModule, FormsModule, PopoverModule, CommonModule, ChordsMention ]
})
export class CreateSongComponent implements AfterViewInit, OnDestroy {

  @ViewChild('chordsPopover') chordsPopover!: Popover;
  @ViewChild('suggestionAnchor') suggestionAnchor!: ElementRef<HTMLElement>;
  @ViewChild(ChordsMention) chordsMentionCmp?: ChordsMention;

  private readonly http = inject(HttpClient)

  private readonly mentionItems = ['A', 'A7', 'B', 'C', 'D']

  suggestionVisible = false;
  suggestionProps: any = null;
  value!: string
  
  editor = new Editor({
    extensions: [
      Document,
      Paragraph,
      Text,
      Mention.configure({

        renderHTML: ({ node }): any => {
          return [
            'span',
            {
              'data-type': 'mention',
              'data-id': node.attrs['id'],
              'pTooltip': "tooltipContent",
              class: 'font-bold text-blue-600'
            },
            node.attrs['label'] || node.attrs['id']
          ]
        },
        
        suggestion: {
          items: ({ query }: { query: string }) => {
            return this.mentionItems.filter(i => i.toLowerCase().startsWith(query.toLowerCase()));
          },
          render: () => {
            return {
              onStart: (props) => {
                this.updateSuggestion(props);
                this.openPopover();
              },
              onUpdate: (props) => {
                this.updateSuggestion(props);
                this.repositionPopover(props);
              },
              onKeyDown: () => false,
              onExit: () => {
                this.closePopover()
              }
            }
          }
        }
      })
    ],
    parseOptions: {
      preserveWhitespace: 'full'
    },
    editorProps: {
      attributes: {
        class:
          'p-2 bg-surface-0 rounded-lg outline-none',
      },
    },
    autofocus: 'end'
  })

  ngOnDestroy (): void {
    this.editor.view.dom.removeEventListener('click', this.handleEditorClick);
    this.editor.destroy()
  }

  ngAfterViewInit (): void {
    if (this.editor) {
      this.http.get('/assets/mocks/editor.json').subscribe({
        next: (response: JSONContent) => {
          this.editor.commands.setContent(response);
        }
      })

      this.editor.view.dom.addEventListener('click', this.handleEditorClick);
    }
  }

  private handleEditorClick = (event: MouseEvent) => {
  const target = event.target as HTMLElement | null;
  if (!target) return;

  // Solo nos interesa si clickean una mención
  if (target.dataset['type'] !== 'mention') {
    return;
  }

  event.preventDefault();
  event.stopPropagation();

  const rect = target.getBoundingClientRect();

  // Props similares a los de suggestion, pero hechos a mano
  const props = {
    editor: this.editor,
    items: this.mentionItems,
    // command específico para EDITAR la mención actual
    command: ({ id }: { id: string }) => {
      this.editor
        .chain()
        .focus()
        .updateAttributes('mention', { id, label: null })
        .run();

      this.closePopover();
      this.editor.commands.focus();
    },
    clientRect: () => rect,
  };

  this.updateSuggestion(props);
  this.openPopover();
};


  private updateSuggestion(props: any) {
    this.suggestionProps = {
      ...props,
      closePopover: () => this.closePopover(),
    };
    this.suggestionVisible = true;
    this.repositionPopover(props);
  }

  private repositionPopover(props: any) {
    if (!props.clientRect || !this.suggestionAnchor) {
      return;
    }

    const rect = props.clientRect();
    if (!rect) {
      return;
    }

    const el = this.suggestionAnchor.nativeElement;
    el.style.top = `${rect.bottom}px`;
    el.style.left = `${rect.left}px`;

    if (this.chordsPopover && (this as any).chordsPopover?.overlayVisible) {
      (this.chordsPopover as any).alignOverlay?.();
    }
  }

  private openPopover() {
    if (!this.chordsPopover || !this.suggestionAnchor) {
      return;
    }

    const fakeEvent = {
      currentTarget: this.suggestionAnchor.nativeElement
    } as any;

    this.chordsPopover.show(fakeEvent);
  }

  private closePopover() {
    this.suggestionVisible = false;
    if (this.chordsPopover) {
      this.chordsPopover.hide();
    }
  }


}
