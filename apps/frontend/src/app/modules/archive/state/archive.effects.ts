import { Injectable } from '@angular/core'
import { Actions, createEffect, ofType } from '@ngrx/effects'
import { catchError, map, concatMap } from 'rxjs/operators'
import { EMPTY, of } from 'rxjs'

import * as ArchiveActions from './archive.actions'
import { ArchiveService } from '../archive.service'

// Only the status of an error goes into the store: the server writes the state into the page as JSON, which a whole
// HttpErrorResponse cannot always become.
@Injectable()
export class ArchiveEffects {
  loadArchives$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ArchiveActions.loadArchives),
      concatMap(() =>
        this.archiveService.getArchives().pipe(
          map((data) => ArchiveActions.loadArchivesSuccess({ data })),
          catchError(({ status }) => of(ArchiveActions.loadArchivesFailure({ error: { status } })))
        )
      )
    )
  )

  loadArchivesDetailed$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ArchiveActions.loadArchivesDetail),
      concatMap(({ year, month }: { year: number; month: number }) =>
        this.archiveService.getDetailedArchives({ year, month }).pipe(
          map((data) => ArchiveActions.loadArchivesDetailSuccess({ data })),
          catchError(({ status }) => of(ArchiveActions.loadArchivesDetailFailure({ error: { status } })))
        )
      )
    )
  )

  constructor(private actions$: Actions, private archiveService: ArchiveService) {}
}
