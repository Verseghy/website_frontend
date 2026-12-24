import { Inject, Injectable } from '@angular/core'
import { Post } from '../../../models/Post'
import { Observable, throwError } from 'rxjs'
import { HttpClient } from '@angular/common/http'
import { catchError } from 'rxjs/operators'
import { API_URL } from '../../../api-url'

@Injectable({
  providedIn: 'root',
})
export class RequestService {
  constructor(private http: HttpClient, @Inject(API_URL) private apiURL: string) {}

  getPostById(id: number): Observable<Post> {
    return this.http.get<Post>(`${this.apiURL}/posts/${id}`)
  }

  getPostByIdPreview(id: number, token: string): Observable<Post> {
    return this.http.get<Post>(`${this.apiURL}/posts/${id}?token=${encodeURIComponent(token)}`).pipe(
      // An HttpErrorResponse holds the address of the request, and with it the token, which must not get into a log.
      catchError(({ status }) => throwError({ status }))
    )
  }
}
