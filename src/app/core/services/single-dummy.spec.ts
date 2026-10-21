import { TestBed } from '@angular/core/testing';

import { SingleDummyService } from './single-dummy.service';
import { provideTranslocoForTests } from '../i18n/transloco-testing';

describe('SingleDummy', () => {
  let service: SingleDummyService;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideTranslocoForTests()] });
    service = TestBed.inject(SingleDummyService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
