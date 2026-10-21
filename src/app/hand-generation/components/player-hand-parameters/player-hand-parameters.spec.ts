import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PlayerHandParametersComponent } from './player-hand-parameters';
import { provideTranslocoForTests } from '../../../core/i18n/transloco-testing';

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
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
