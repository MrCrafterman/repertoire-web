import { HttpClient, HttpHeaders } from '@angular/common/http'
import { inject, Injectable } from '@angular/core'
import { Observable } from 'rxjs'
import { environment } from '../../environments/environment.development'

@Injectable({ providedIn: 'root' })
export class SongsService {
  
  http = inject(HttpClient)

  public getSongs <T>(queryParams: any): Observable<T> {
    return this.http.get<T>(
      `${ environment.apiBaseUrl }/public/songs`,
      {
        params: queryParams,
        headers: new HttpHeaders({ 'Cache-Control': 'no-cache' })
      }
    )
  }

}