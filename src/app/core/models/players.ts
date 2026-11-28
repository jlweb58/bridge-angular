export const PLAYERS = ['NORTH', 'EAST', 'SOUTH', 'WEST'] as const;
export type Player = typeof PLAYERS[number];

export const PLAYER_PBN_CHAR: Record<Player, 'N' | 'E' | 'S' | 'W'> = {
  NORTH: 'N',
  EAST: 'E',
  SOUTH: 'S',
  WEST: 'W',
} as const;

// Display names are translated via the `players.<PLAYER>` keys in public/i18n/*.json.

export const PARTNER: Record<Player, Player> = {
  NORTH: 'SOUTH',
  SOUTH: 'NORTH',
  EAST: 'WEST',
  WEST: 'EAST',
};

/** The next player clockwise, e.g. the opening leader for a given declarer. */
export const LEFT_HAND_OPPONENT: Record<Player, Player> = {
  NORTH: 'EAST',
  EAST: 'SOUTH',
  SOUTH: 'WEST',
  WEST: 'NORTH',
};
