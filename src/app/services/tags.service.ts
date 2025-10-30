import { HttpClient } from '@angular/common/http'
import { inject, Injectable } from '@angular/core'
import { Observable } from 'rxjs'
import { environment } from '../../environments/environment.development'

@Injectable({ providedIn: 'root' })
export class TagsService {
  
  http = inject(HttpClient)

  public getTags <T>(): Observable<T> {
    return this.http.get<T>(`${ environment.apiBaseUrl }/tags`)
  }

}