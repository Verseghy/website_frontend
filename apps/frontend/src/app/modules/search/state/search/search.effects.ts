import { Injectable } from '@angular/core'
import { Actions, createEffect, ofType } from '@ngrx/effects'

import * as SearchActions from './search.actions'
import { catchError, concatMap, map, takeUntil } from 'rxjs/operators'
import { of } from 'rxjs'
import { SearchService } from '../../services/search.service'

// Only the status of an error goes into the store: the server writes the state into the page as JSON, which a whole
// HttpErrorResponse cannot always become.
@Injectable()
export class SearchEffects {
  // Ends the running query, so that the rest of a long author or label list is not asked for in vain.
  private stop$ = this.actions$.pipe(
    ofType(SearchActions.queryTerm, SearchActions.queryLabel, SearchActions.queryAuthor, SearchActions.leaveSearch)
  )

  queryTerm$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SearchActions.queryTerm),
      concatMap((action) =>
        this.service.queryTerm(action.term).pipe(
          map((posts) => SearchActions.loadSearchSuccess({ posts })),
          catchError(({ status }) => of(SearchActions.loadSearchFailure({ error: { status } }))),
          takeUntil(this.stop$)
        )
      )
    )
  )

  queryLabel$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SearchActions.queryLabel),
      concatMap((action) =>
        this.service.queryLabel(action.labelID).pipe(
          map((posts) => SearchActions.loadSearchSuccess({ posts })),
          catchError(({ status }) => of(SearchActions.loadSearchFailure({ error: { status } }))),
          takeUntil(this.stop$)
        )
      )
    )
  )

  queryAuthor$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SearchActions.queryAuthor),
      concatMap((action) =>
        this.service.queryAuthor(action.authorID).pipe(
          map((posts) => SearchActions.loadSearchSuccess({ posts })),
          catchError(({ status }) => of(SearchActions.loadSearchFailure({ error: { status } }))),
          takeUntil(this.stop$)
        )
      )
    )
  )

  constructor(private actions$: Actions, private service: SearchService) {}
}
