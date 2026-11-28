import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { catchError, Observable, throwError } from 'rxjs';

import { environment } from '../../../environments/environment';
import { I18nService } from '../../core/i18n/i18n.service';
import type { OpeningLeadRequest, OpeningLeadResponse } from '../models/opening-lead.models';

@Injectable({
  providedIn: 'root',
})
export class OpeningLeadService {
  private readonly serviceUrl = environment.baseUrl + '/opening-lead';

  private readonly http = inject(HttpClient);
  private readonly i18n = inject(I18nService);

  simulate(request: OpeningLeadRequest): Observable<OpeningLeadResponse> {
    return this.http
      .post<OpeningLeadResponse>(this.serviceUrl, request)
      .pipe(catchError((error: HttpErrorResponse) => throwError(() => new Error(this.toErrorMessage(error)))));
  }

  private toErrorMessage(error: HttpErrorResponse): string {
    if (error.status === 422) {
      return this.i18n.t('openingLead.errors.noMatchingDeals');
    }
    if (error.status === 400) {
      const detail = typeof error.error?.message === 'string' ? error.error.message : null;
      return detail
        ? this.i18n.t('openingLead.errors.invalidRequestDetail', { detail })
        : this.i18n.t('openingLead.errors.invalidRequest');
    }
    return error.message || this.i18n.t('openingLead.errors.failed');
  }
}
