import { CommonModule } from '@angular/common';
import { Component, inject, input } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';
import { I18nService } from '../../core/i18n/i18n.service';

import { ranksForSuit, type CardCode, SUIT_CHARS, type SuitChar } from '../../core/models/cards';
import type { ContractDenomination, GeneratedHandPair } from '../models/hand-generation-api.models';

@Component({
  selector: 'app-generated-hands-view',
  standalone: true,
  imports: [CommonModule, TranslocoPipe],
  templateUrl: './generated-hands-view.html',
  styleUrl: './generated-hands-view.scss',
})
export class GeneratedHandsViewComponent {
  readonly hands = input<GeneratedHandPair[]>([]);

  private readonly i18n = inject(I18nService);

  protected readonly suitChars = SUIT_CHARS;

  protected northOverviewDescription(): string | null {
    return this.hands().find((hand) => hand.northDescription?.overview)?.northDescription?.overview ?? null;
  }

  protected trackByIndex(index: number): number {
    return index;
  }

  protected suitSymbol(suit: SuitChar): string {
    switch (suit) {
      case 'S': return '♠';
      case 'H': return '♥';
      case 'D': return '♦';
      case 'C': return '♣';
    }
  }

  protected suitRanks(cards: CardCode[] | undefined, suit: SuitChar): string {
    return ranksForSuit(cards, suit, '—');
  }

  protected contractDenominationLabel(denomination: ContractDenomination): string {
    switch (denomination) {
      case 'SPADES': return '♠';
      case 'HEARTS': return '♥';
      case 'DIAMONDS': return '♦';
      case 'CLUBS': return '♣';
      case 'NOTRUMP': return this.i18n.t('denominationsShort.NOTRUMP');
    }
  }

  protected isRedDenomination(denomination: ContractDenomination): boolean {
    return denomination === 'HEARTS' || denomination === 'DIAMONDS';
  }

}
