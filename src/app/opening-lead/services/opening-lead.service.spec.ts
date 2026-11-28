import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import { environment } from '../../../environments/environment';
import { provideTranslocoForTests } from '../../core/i18n/transloco-testing';
import type { OpeningLeadRequest } from '../models/opening-lead.models';
import { OpeningLeadService } from './opening-lead.service';

const request: OpeningLeadRequest = {
  contract: { level: 3, denomination: 'NOTRUMP' },
  declarer: 'SOUTH',
  hand: ['SK', 'SQ', 'SJ', 'S5', 'HT', 'H8', 'H3', 'D9', 'D7', 'D4', 'D2', 'CQ', 'C6'],
  leads: ['SK', 'D2'],
  samples: 500,
};

describe('OpeningLeadService', () => {
  let service: OpeningLeadService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting(), provideTranslocoForTests()],
    });
    service = TestBed.inject(OpeningLeadService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('posts the request to /dds/opening-lead', () => {
    let leader: string | undefined;
    service.simulate(request).subscribe((resp) => (leader = resp.leader));

    const req = http.expectOne(`${environment.baseUrl}/opening-lead`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(request);
    req.flush({ ...request, leader: 'WEST', samples: 500, leads: [] });

    expect(leader).toBe('WEST');
  });

  it('maps a 422 to the "no matching deals" message', () => {
    let message: string | undefined;
    service.simulate(request).subscribe({ error: (e: Error) => (message = e.message) });

    http.expectOne(`${environment.baseUrl}/opening-lead`).flush(null, { status: 422, statusText: 'Unprocessable' });

    expect(message).toBe('openingLead.errors.noMatchingDeals');
  });
});
