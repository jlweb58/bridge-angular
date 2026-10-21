export const PLAYERS = ['NORTH', 'EAST', 'SOUTH', 'WEST'] as const;
export type Player = typeof PLAYERS[number];

export const PLAYER_PBN_CHAR: Record<Player, 'N' | 'E' | 'S' | 'W'> = {
  NORTH: 'N',
  EAST: 'E',
  SOUTH: 'S',
  WEST: 'W',
} as const;

// Display names are translated via the `players.<PLAYER>` keys in public/i18n/*.json.
