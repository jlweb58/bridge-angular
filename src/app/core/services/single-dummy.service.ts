import { inject, Injectable } from '@angular/core';
import {I18nService} from '../i18n/i18n.service';
import {HttpClient, HttpErrorResponse} from '@angular/common/http';
import {environment} from '../../../environments/environment';
import {SingleDummyAnalyzeRequest, SingleDummyAnalyzeResponse} from '../models/single-dummy';
import {catchError, Observable, throwError} from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class SingleDummyService {

  private serviceUrl = environment.baseUrl + '/single-dummy';

  private readonly http = inject(HttpClient);
  private readonly i18n = inject(I18nService);


  singleDummyAnalyze(request: SingleDummyAnalyzeRequest): Observable<SingleDummyAnalyzeResponse> {
    return this.http.post<SingleDummyAnalyzeResponse>(this.serviceUrl, request)
      .pipe(
        catchError((error: HttpErrorResponse) => throwError(() => new Error(this.toErrorMessage(error))))
      );
  }

  private toErrorMessage(error: HttpErrorResponse): string {
    if (error.status === 422) {
      return this.i18n.t('singleDummy.errors.noMatchingDeals');
    }
    if (error.status === 400) {
      const detail = typeof error.error?.message === 'string' ? error.error.message : null;
      return detail
        ? this.i18n.t('singleDummy.errors.invalidRequestDetail', { detail })
        : this.i18n.t('singleDummy.errors.invalidRequest');
    }
    return error.message || this.i18n.t('singleDummy.errors.failed');
  }
}
