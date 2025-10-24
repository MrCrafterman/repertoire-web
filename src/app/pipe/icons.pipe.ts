import { Pipe, PipeTransform } from '@angular/core'

export interface IconSpec {
  value: string;
  tooltip: string;
}

@Pipe({
  name: 'flatIconPipe',
  standalone: true
})
export class FlatIconPipe implements PipeTransform {
  transform(iconName: string): string {
    return iconName
  }
}