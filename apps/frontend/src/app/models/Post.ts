import { SafeHtml } from '@angular/platform-browser'

export interface Post {
  id: number
  author: Author
  color?: string
  content?: string | SafeHtml
  date: string
  description?: string
  images?: Image[]
  indexImage: string
  labels?: Label[]
  title: string
  type: string
  backgroundDark?: boolean
}

/** A page of a post list, the newest post first. The next, older page is asked for with `before=<endCursor>`. */
export interface PostList {
  items: Post[]
  pageInfo: {
    endCursor: string | null
    hasPreviousPage: boolean
  }
}

export interface Author {
  id: number
  name: string
  description: string
  image: Image
}

export interface Image {
  id: number
  url: string
}

export interface Label {
  id: number
  color: string
  name: string
}
