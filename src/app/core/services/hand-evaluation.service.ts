import {HttpClient, HttpErrorResponse} from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import {catchError, map, type Observable, throwError} from 'rxjs';

import type { CardCode } from '../models/cards';
import {environment} from '../../../environments/environment';
import {I18nService} from '../i18n/i18n.service';

interface HandEvaluationResponse {
  handValue: number;
}

interface HandEvaluationRequest {
  cards: CardCode[]
}

@Injectable({
  providedIn: 'root',
})
export class HandEvaluationService {
  private readonly http = inject(HttpClient);
  private readonly i18n = inject(I18nService);

  // Replace with your real base URL, or move it into environment.ts
  private serviceUrl = environment.baseUrl + '/hand-evaluation';

  evaluateHand(cards: CardCode[]): Observable<number> {
    return this.http
      .post<HandEvaluationResponse>(this.serviceUrl, {
        cards,
      })
      .pipe(
        map((response) => response.handValue),
        catchError((error: HttpErrorResponse) => {
          // Customize the error message
          const errorMessage = error.message || this.i18n.t('handEvaluation.errors.failed');
          return throwError(() => new Error(errorMessage));
        })
      );
  }
}
