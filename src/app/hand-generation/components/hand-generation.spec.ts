import { ComponentFixture, TestBed } from '@angular/core/testing';

import { HandGeneration } from './hand-generation';
import { provideTranslocoForTests } from '../../core/i18n/transloco-testing';

describe('HandGeneration', () => {
  let component: HandGeneration;
  let fixture: ComponentFixture<HandGeneration>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HandGeneration],
      providers: [provideTranslocoForTests()],
    })
    .compileComponents();

    fixture = TestBed.createComponent(HandGeneration);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
