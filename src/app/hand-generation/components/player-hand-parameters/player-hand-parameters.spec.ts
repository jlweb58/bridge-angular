import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PlayerHandParametersComponent } from './player-hand-parameters';
import { provideTranslocoForTests } from '../../../core/i18n/transloco-testing';
import { SUIT_CHARS } from '../../../core/models/cards';
import {
  createHandConstraintState,
  SUIT_OPTIONS,
  SUIT_QUALITY_RANK_OPTIONS,
} from '../../utils/hand-constraint-state';

describe('PlayerHandParameters', () => {
  let component: PlayerHandParametersComponent;
  let fixture: ComponentFixture<PlayerHandParametersComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PlayerHandParametersComponent],
      providers: [provideTranslocoForTests()],
    })
    .compileComponents();

    fixture = TestBed.createComponent(PlayerHandParametersComponent);
    component = fixture.componentInstance;

    const state = createHandConstraintState();
    const ref = fixture.componentRef;
    ref.setInput('player', 'WEST');
    ref.setInput('title', 'players.WEST');
    ref.setInput('mode', state.mode);
    ref.setInput('minPoints', state.minPoints);
    ref.setInput('maxPoints', state.maxPoints);
    ref.setInput('suitRanges', state.suitRanges);
    ref.setInput('query', state.query);
    ref.setInput('suitOptions', SUIT_OPTIONS);
    ref.setInput('suitChars', [...SUIT_CHARS]);
    ref.setInput('suitQualitySelections', state.suitQualitySelections);
    ref.setInput('suitQualityRankOptions', SUIT_QUALITY_RANK_OPTIONS);
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
