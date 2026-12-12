import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { provideTranslocoForTests } from '../i18n/transloco-testing';
import type { Deal } from '../models/deal';
import type { Player } from '../models/players';
import { DealDisplayComponent } from './deal-display';

const deal: Deal = {
  first: 'NORTH',
  hands: {
    NORTH: ['SA', 'SK', 'SQ', 'SJ', 'ST', 'S9', 'S8', 'S7', 'S6', 'S5', 'S4', 'S3', 'S2'],
    SOUTH: ['HA', 'HK', 'HQ', 'HJ', 'HT', 'H9', 'H8', 'H7', 'H6', 'H5', 'H4', 'H3', 'H2'],
  },
};

describe('DealDisplayComponent', () => {
  let fixture: ComponentFixture<DealDisplayComponent>;
  let sent: Player[];

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [DealDisplayComponent],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideTranslocoForTests()],
    });

    fixture = TestBed.createComponent(DealDisplayComponent);
    fixture.componentRef.setInput('deal', deal);
    fixture.componentRef.setInput('showEastWest', false);
    sent = [];
    fixture.componentInstance.sendToLeadSimulator.subscribe((player) => sent.push(player));
    fixture.detectChanges();
    // hand evaluations are not under test
    TestBed.inject(HttpTestingController).match(() => true);
  });

  function cell(seat: string): HTMLElement {
    return fixture.nativeElement.querySelector(`.cell.${seat}`) as HTMLElement;
  }

  it('makes complete hands focusable and describes the context menu', () => {
    const south = cell('south');

    expect(south.getAttribute('tabindex')).toBe('0');
    const hintId = south.getAttribute('aria-describedby');
    expect(hintId).toBeTruthy();
    expect(fixture.nativeElement.querySelector(`#${hintId}`)).not.toBeNull();
  });

  it('emits the seat when "Send to Lead Simulator" is chosen from the context menu', async () => {
    cell('south').dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, button: 2, clientX: 10, clientY: 10 }));
    fixture.detectChanges();
    await fixture.whenStable();

    const item = document.querySelector('.mat-mdc-menu-item') as HTMLButtonElement | null;
    expect(item).not.toBeNull();
    item!.click();

    expect(sent).toEqual(['SOUTH']);
  });

  it('offers no menu for an incomplete hand', () => {
    fixture.componentRef.setInput('deal', { ...deal, hands: { ...deal.hands, NORTH: ['SA'] } });
    fixture.detectChanges();

    expect(cell('north').hasAttribute('tabindex')).toBe(false);
    const event = new MouseEvent('contextmenu', { bubbles: true, cancelable: true, button: 2 });
    cell('north').dispatchEvent(event);

    expect(event.defaultPrevented).toBe(false);
    expect(document.querySelector('.mat-mdc-menu-item')).toBeNull();
  });

  it('highlights vulnerable seats', () => {
    fixture.componentRef.setInput('deal', { ...deal, vulnerability: 'NS' });
    fixture.detectChanges();

    const northLabel = fixture.nativeElement.querySelector('.north .seat-label');
    const southLabel = fixture.nativeElement.querySelector('.south .seat-label');

    expect(northLabel.classList.contains('vulnerable')).toBe(true);
    expect(southLabel.classList.contains('vulnerable')).toBe(true);

    fixture.componentRef.setInput('deal', { ...deal, vulnerability: 'EW' });
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('.north .seat-label').classList.contains('vulnerable')).toBe(false);
  });
});
