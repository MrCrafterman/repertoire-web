import { Component } from "@angular/core"
import { SongsListSearchComponent } from "../../components/songs-list-search/songs-list-search.component"

@Component({
  selector: 'app-home',
  template: `
    <app-songs-list-search />
  `,
  imports: [ SongsListSearchComponent ]
})
export class HomeComponent {

}
