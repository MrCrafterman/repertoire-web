export type SongProperty = 'letter' | 'chords' | 'voice' | 'piano' | 'audio' | 'flute' | (string & {})

export interface Song {
  id: string
  name: string
  audio: string
  properties: SongProperty[]
}