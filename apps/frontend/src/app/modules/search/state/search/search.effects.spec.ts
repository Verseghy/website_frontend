import { HttpErrorResponse } from '@angular/common/http'
import { TestBed } from '@angular/core/testing'
import { EffectsModule } from '@ngrx/effects'
import { Store, StoreModule } from '@ngrx/store'
import { Subject } from 'rxjs'
import { Post } from '../../../../models/Post'
import { SearchService } from '../../services/search.service'
import { leaveSearch, queryAuthor, queryTerm } from './search.actions'
import { SearchEffects } from './search.effects'
import { reducer, SEARCH_FEATURE_KEY, State } from './search.reducer'

describe('SearchEffects', () => {
  let store: Store<any>
  let state: State
  let author$: Subject<Post[]>
  let term$: Subject<Post[]>

  beforeEach(() => {
    author$ = new Subject()
    term$ = new Subject()
    TestBed.configureTestingModule({
      imports: [StoreModule.forRoot({ [SEARCH_FEATURE_KEY]: reducer }), EffectsModule.forRoot([SearchEffects])],
      providers: [{ provide: SearchService, useValue: { queryAuthor: () => author$, queryTerm: () => term$ } }],
    })
    store = TestBed.inject(Store)
    store.subscribe((value) => (state = value[SEARCH_FEATURE_KEY]))
  })

  it('shows the posts that a query finds', () => {
    store.dispatch(queryAuthor({ authorID: 7 }))
    expect(author$.observers.length).toBe(1)
    author$.next([{ id: 1 } as Post])

    expect(state).toEqual({ posts: [{ id: 1 } as Post], loaded: true, error: null })
  })

  it('ends the query when the visitor leaves the page', () => {
    store.dispatch(queryAuthor({ authorID: 7 }))
    store.dispatch(leaveSearch())

    expect(author$.observers.length).toBe(0)
  })

  it('ends the query when another one starts', () => {
    store.dispatch(queryAuthor({ authorID: 7 }))
    store.dispatch(queryTerm({ term: 'őszi' }))
    expect(author$.observers.length).toBe(0)
    expect(term$.observers.length).toBe(1)

    store.dispatch(queryTerm({ term: 'tavaszi' }))
    expect(term$.observers.length).toBe(1)
  })

  it('keeps only the status of an error, which can be written into the page', () => {
    store.dispatch(queryTerm({ term: 'őszi' }))
    const event: any = {}
    event.target = event
    term$.error(new HttpErrorResponse({ status: 503, error: event }))

    expect(state.error).toEqual({ status: 503 })
    expect(state.loaded).toBeFalse()
  })
})
