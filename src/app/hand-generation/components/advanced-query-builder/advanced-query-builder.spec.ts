import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AdvancedQueryBuilderComponent } from './advanced-query-builder';
import { provideTranslocoForTests } from '../../../core/i18n/transloco-testing';
import { createDefaultQueryGroup } from '../../utils/hand-generation-query-tree';
import { SUIT_OPTIONS } from '../../utils/hand-constraint-state';

describe('AdvancedQueryBuilder', () => {
  let component: AdvancedQueryBuilderComponent;
  let fixture: ComponentFixture<AdvancedQueryBuilderComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AdvancedQueryBuilderComponent],
      providers: [provideTranslocoForTests()],
    })
    .compileComponents();

    fixture = TestBed.createComponent(AdvancedQueryBuilderComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('query', createDefaultQueryGroup(1));
    fixture.componentRef.setInput('suitOptions', SUIT_OPTIONS);
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
