import { Component, computed, inject, signal, ChangeDetectionStrategy } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';
import { I18nService } from '../i18n/i18n.service';
import { MatButton } from '@angular/material/button';
import { MatDialogActions, MatDialogClose, MatDialogContent, MatDialogRef, MatDialogTitle } from '@angular/material/dialog';
import { MatButtonToggle, MatButtonToggleGroup } from '@angular/material/button-toggle';
import { MatCard, MatCardContent, MatCardHeader, MatCardTitle } from '@angular/material/card';
import { MatCheckbox } from '@angular/material/checkbox';

import {
  type CardCode,
  compareCardsBySuitThenRankDesc,
  RANK_CHARS,
  SUIT_CHARS,
  type SuitChar,
} from '../models/cards';

type PickerSeat = 'NORTH' | 'SOUTH';

@Component({
  selector: 'app-hand-picker-dialog',
  templateUrl: './hand-picker-dialog.html',
  styleUrl: './hand-picker-dialog.scss',
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [
    MatDialogTitle,
    MatDialogContent,
    MatDialogActions,
    MatDialogClose,
    MatButton,
    MatButtonToggleGroup,
    MatButtonToggle,
    MatCard,
    MatCardHeader,
    MatCardTitle,
    MatCardContent,
    MatCheckbox,
    TranslocoPipe,
  ],
})
export class HandPickerDialog {
  private readonly i18n = inject(I18nService);
  private readonly dialogRef = inject(MatDialogRef<HandPickerDialog>);

  protected readonly activeSeat = signal<PickerSeat>('NORTH');
  protected readonly north = signal<CardCode[]>([]);
  protected readonly south = signal<CardCode[]>([]);
  /** North will be described by hand constraints in the analyzer, so only South is picked. */
  protected readonly northByConstraints = signal(false);

  protected readonly suits = SUIT_CHARS;
  protected readonly ranksDesc = [...RANK_CHARS].reverse();

  protected readonly northCount = computed(() => this.north().length);
  protected readonly southCount = computed(() => this.south().length);

  protected readonly isValid = computed(() =>
    this.northByConstraints()
      ? this.southCount() === 13
      : this.northCount() === 13 && this.southCount() === 13 && this.allSelectedCards().size === 26,
  );

  protected readonly helpText = computed(() => {
    if (!this.northByConstraints() && this.northCount() !== 13) return this.missingCardsText('NORTH', 13 - this.northCount());
    if (this.southCount() !== 13) return this.missingCardsText('SOUTH', 13 - this.southCount());
    return this.i18n.t('handPicker.ready');
  });

  protected cardsForSuit(suit: SuitChar): CardCode[] {
    return this.ranksDesc.map((rank) => `${suit}${rank}` as CardCode);
  }

  protected suitSymbol(suit: SuitChar): string {
    switch (suit) {
      case 'S': return '♠';
      case 'H': return '♥';
      case 'D': return '♦';
      case 'C': return '♣';
    }
  }

  protected suitRanksForSeat(seat: PickerSeat, suit: SuitChar): string {
    const cards = seat === 'NORTH' ? this.north() : this.south();
    const ranks = cards
      .filter((card) => card[0] === suit)
      .map((card) => card[1])
      .join('');

    return ranks || '—';
  }


  protected assignmentOf(card: CardCode): PickerSeat | null {
    if (this.north().includes(card)) return 'NORTH';
    if (this.south().includes(card)) return 'SOUTH';
    return null;
  }

  protected toggleCard(card: CardCode): void {
    const current = this.assignmentOf(card);
    const target = this.activeSeat();

    if (current === target) {
      this.removeFrom(target, card);
      return;
    }

    if (current) {
      this.removeFrom(current, card);
    }

    if (this.countOf(target) >= 13) {
      return;
    }

    this.addTo(target, card);
  }

  protected setNorthByConstraints(value: boolean): void {
    this.northByConstraints.set(value);
    if (value) {
      this.north.set([]);
      this.activeSeat.set('SOUTH');
    }
  }

  protected clearSeat(seat: PickerSeat): void {
    if (seat === 'NORTH') this.north.set([]);
    else this.south.set([]);
  }

  protected continue(): void {
    if (!this.isValid()) return;

    this.dialogRef.close({
      north: this.sorted(this.north()),
      south: this.sorted(this.south()),
    });
  }

  private missingCardsText(seat: PickerSeat, count: number): string {
    const key = count === 1 ? 'handPicker.needsOne' : 'handPicker.needsOther';
    return this.i18n.t(key, { seat: this.i18n.t(`players.${seat}`), count });
  }

  private countOf(seat: PickerSeat): number {
    return seat === 'NORTH' ? this.northCount() : this.southCount();
  }

  private addTo(seat: PickerSeat, card: CardCode): void {
    if (seat === 'NORTH') this.north.update((cards) => [...cards, card]);
    else this.south.update((cards) => [...cards, card]);
  }

  private removeFrom(seat: PickerSeat, card: CardCode): void {
    if (seat === 'NORTH') this.north.update((cards) => cards.filter((c) => c !== card));
    else this.south.update((cards) => cards.filter((c) => c !== card));
  }

  private allSelectedCards(): Set<CardCode> {
    return new Set([...this.north(), ...this.south()]);
  }

  private sorted(cards: CardCode[]): CardCode[] {
    return [...cards].sort(compareCardsBySuitThenRankDesc);
  }
}
