// src/app/editor/chord-highlighter-list.extension.ts
import { Extension, Command } from '@tiptap/core'
import { Plugin, PluginKey } from '@tiptap/pm/state'
import { Decoration, DecorationSet } from '@tiptap/pm/view'

export const CHORD_LIST = [
  'A','A7','Am','Am7','Amaj7','Asus2','Asus4',
  'B','B7','Bm','Bm7','Bmaj7','Bsus2','Bsus4',
  'C','C7','Cm','Cm7','Cmaj7','Csus2','Csus4',
  'D','D7','Dm','Dm7','Dmaj7','Dsus2','Dsus4',
  'E','E7','Em','Em7','Emaj7','Esus2','Esus4',
  'F','F7','Fm','Fm7','Fmaj7','Fsus2','Fsus4',
  'G','G7','Gm','Gm7','Gmaj7','Gsus2','Gsus4',
  'F#m','F#m7','G/B','C/E','A/C#'
]

export interface ChordHighlighterListOptions {
  chords: string[]
  caseSensitive?: boolean
  useWordBoundary?: boolean
  className?: string
}

type Storage = {
  regex: RegExp | null
}

// ---- PluginKey para forzar recálculo de decoraciones
export const chordHighlighterPluginKey = new PluginKey('chordHighlighterList')

// ---- Module augmentation: agrega tu comando a TipTap
declare module '@tiptap/core' {
  interface Commands<ReturnType> {
    chordHighlighterList: {
      /**
       * Actualiza la lista de acordes y fuerza el repintado.
       */
      setChordList: (
        chords: string[],
        opts?: Partial<Pick<ChordHighlighterListOptions, 'caseSensitive' | 'useWordBoundary'>>
      ) => ReturnType
    }
  }
}

function escapeRegex(token: string) {
  return token.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

function buildRegexFromList(
  list: string[],
  caseSensitive = false,
  useWordBoundary = true,
): RegExp | null {
  const clean = (list ?? [])
    .map(t => t.trim())
    .filter(Boolean)
    .sort((a, b) => b.length - a.length) // prioriza tokens largos (evita que "A" se coma "A7")
    .map(escapeRegex)

  if (!clean.length) return null

  const body = clean.join('|')
  const boundary = useWordBoundary ? '\\b' : ''
  const flags = caseSensitive ? 'g' : 'gi'
  return new RegExp(`${boundary}(?:${body})${boundary}`, flags)
}

export const ChordHighlighterList = Extension.create<ChordHighlighterListOptions, Storage>({
  name: 'chordHighlighterList',

  addOptions() {
    return {
      chords: [],
      caseSensitive: false,
      useWordBoundary: true,
      className: 'chord-token',
    }
  },

  addStorage() {
    return {
      regex: buildRegexFromList(
        this.options.chords,
        this.options.caseSensitive,
        this.options.useWordBoundary,
      ),
    }
  },

  addCommands() {
    return {
      setChordList:
        (chords, opts): Command =>
        ({ tr, dispatch }) => {
          const cs = opts?.caseSensitive ?? this.options.caseSensitive
          const wb = opts?.useWordBoundary ?? this.options.useWordBoundary
          this.storage.regex = buildRegexFromList(chords, cs, wb)

          if (dispatch) {
            // fuerza al plugin a recomputar decoraciones
            dispatch(tr.setMeta(chordHighlighterPluginKey, { force: true }))
          }
          return true
        },
    }
  },

  addProseMirrorPlugins() {
    const className = this.options.className || 'chord-token'
    const getRegex = () => this.storage.regex

    const buildDecorations = (doc: any) => {
      const decos: any[] = []
      const rx = getRegex()
      if (!rx) return DecorationSet.create(doc, decos)

      doc.descendants((block: any, blockPos: number) => {
        if (!block.isTextblock) return

        const parts: { text: string; from: number; to: number }[] = []
        block.descendants((n: any, off: number) => {
          if (n.isText) {
            const from = blockPos + 1 + off
            const to = from + n.text.length
            parts.push({ text: n.text, from, to })
          }
        })
        if (!parts.length) return

        const full = parts.map(p => p.text).join('')
        const localRx = new RegExp(rx.source, rx.flags) // resetea lastIndex

        let m: RegExpExecArray | null
        while ((m = localRx.exec(full)) !== null) {
          const start = m.index
          const end = start + m[0].length

          // map offsets a rangos reales
          let cursor = 0
          for (const part of parts) {
            const next = cursor + part.text.length
            const segStart = Math.max(cursor, start)
            const segEnd   = Math.min(next, end)
            if (segEnd > segStart) {
              const from = part.from + (segStart - cursor)
              const to   = part.from + (segEnd - cursor)
              decos.push(Decoration.inline(from, to, { class: className }))
            }
            cursor = next
            if (cursor >= end) break
          }
        }
      })

      return DecorationSet.create(doc, decos)
    }

    return [
      new Plugin({
        key: chordHighlighterPluginKey,
        state: {
          init: (_, { doc }) => buildDecorations(doc),
          apply: (tr, old, _, state) => {
            const meta = tr.getMeta(chordHighlighterPluginKey)
            return (tr.docChanged || meta?.force) ? buildDecorations(state.doc) : old
          },
        },
        props: {
          decorations(state) {
            // @ts-ignore
            return this.getState(state)
          },
        },
      }),
    ]
  },
})
