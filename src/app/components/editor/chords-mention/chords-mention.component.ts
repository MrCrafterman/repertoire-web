import { CommonModule } from '@angular/common';
import { Component, Input, ViewChild } from '@angular/core'
import { FormsModule } from '@angular/forms';
import { AutoFocusModule } from 'primeng/autofocus';
import { CardModule } from 'primeng/card';
import { Listbox, ListboxModule } from 'primeng/listbox'

@Component({
  selector: 'app-chords-mention',
  template: `
    <p-listbox
      #chordslist
      [options]="items"
      [pAutoFocus]="true"
      [(ngModel)]="selectedItem"
      [metaKeySelection]="false"
      (onChange)="onChange($event)"
      (keydown.enter)="confirmSelection()"
      (keydown)="onKeyDown($event)"
      class="border-none"
    />
  `,
  imports: [ CommonModule, CardModule, FormsModule, ListboxModule, AutoFocusModule ]
})
export class ChordsMention {
  @ViewChild('chordslist') listbox!: Listbox;

  @Input() props!: Record<string, any>;

  selectedItem: string | null = null;

  get items(): string[] {
    return this.props['items'] ?? []
  }

  onChange(event: any) {
    const value = event.value as string;
    this.runCommand(value);
  }

  onKeyDown(event: KeyboardEvent) {
    if (event.key === 'Escape') {
      event.stopPropagation();
      event.preventDefault();

      if (this.props['closePopover']) {
        this.props['closePopover']();
      }

      if (this.props['editor']) {
        this.props['editor'].commands.focus();
      }
    }
  }

  confirmSelection() {
    if (!this.selectedItem) return;
    this.runCommand(this.selectedItem);
  }

  private runCommand(item: string) {
    if (item && this.props && typeof this.props['command'] === 'function') {
      this.props['command']({ id: item });
    }
  }

}
