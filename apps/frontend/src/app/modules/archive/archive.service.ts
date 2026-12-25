import { Inject, Injectable } from '@angular/core'
import { HttpClient } from '@angular/common/http'
import { Observable } from 'rxjs'
import { Post } from '../../models/Post'
import { API_URL } from '../../api-url'
import { limitedOnServer } from '../../timeout.interceptor'

export interface Stats {
  count: number
  year: number
  month: number
}

@Injectable({
  providedIn: 'root',
})
export class ArchiveService {
  constructor(private http: HttpClient, @Inject(API_URL) private apiURL: string) {}

  getArchives(): Observable<Stats[]> {
    return this.http.get<Stats[]>(`${this.apiURL}/archive`, limitedOnServer)
  }

  getDetailedArchives({ year, month }: { year: number; month: number }): Observable<Post[]> {
    return this.http.get<Post[]>(`${this.apiURL}/archive/${year}/${month}`)
  }
}
