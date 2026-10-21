import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { catchError, type Observable, throwError } from 'rxjs';

import { environment } from '../../../environments/environment';
import {HandGenerationRequest, HandGenerationResponse} from '../models/hand-generation-api.models';
import { I18nService } from '../../core/i18n/i18n.service';



@Injectable({
  providedIn: 'root',
})
export class HandGenerationService {
  private readonly http = inject(HttpClient);
  private readonly i18n = inject(I18nService);
  private readonly serviceUrl = environment.baseUrl + '/hand-generation';

  generateHands(request: HandGenerationRequest): Observable<HandGenerationResponse> {
    return this.http.post<HandGenerationResponse>(this.serviceUrl, request).pipe(
      catchError((error: HttpErrorResponse) => {
        const errorMessage = error.message || this.i18n.t('handGeneration.errors.generate');
        return throwError(() => new Error(errorMessage));
      }),
    );
  }
}
