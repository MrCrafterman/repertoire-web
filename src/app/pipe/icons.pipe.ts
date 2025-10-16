import { Pipe, PipeTransform } from '@angular/core'
import { SongProperty } from '../models/song'

export interface IconSpec {
  value: string;
  tooltip: string;
}

@Pipe({
  name: 'flatIconPipe',
  standalone: true
})
export class FlatIconPipe implements PipeTransform {
  
  ICON_MAP: Record<string, IconSpec> = {
    letter: { value: 'fi fi-rr-memo', tooltip: 'Letra' },
    chords: { value: 'fi fi-rr-guitar', tooltip: 'Acordes' },
    voice: { value: 'fi fi-rr-microphone-alt', tooltip: 'Voz' },
    piano: { value: 'fi fi-rr-piano', tooltip: 'Piano' },
    audio: { value: 'fi fi-rr-waveform-path', tooltip: 'Audio' },
    flute: { value: 'fi fi-rr-flute', tooltip: 'Flauta' }
  }

  FALLBACK: IconSpec = { value: 'pi pi-question-circle', tooltip: 'Desconocido' }

  private getFlatIconProps (iconName: SongProperty): IconSpec {
    return this.ICON_MAP[iconName] ?? this.FALLBACK
  }

  transform(iconName: SongProperty): IconSpec {
    return this.getFlatIconProps(iconName)
  }
}