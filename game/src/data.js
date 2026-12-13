// data.js — every named thing in WRONG TURN PAYS, and the counts the title
// promises. Nothing here is decorative: the audit script counts these tables
// and the engine deals mazes, dead ends, bells and shells out of them.

export const TIDES = [
  { name: 'Dawn Slack', note: 'the pans are glass', tideGrace: 16 },
  { name: 'Gull Tide', note: 'gulls steal bright things', tideGrace: 15 },
  { name: 'Market Tide', note: 'the ferry bell rings twice', tideGrace: 14 },
  { name: 'Amber Tide', note: 'brine turns to honey-light', tideGrace: 14 },
  { name: 'Storm Tide', note: 'wind pushes the water', tideGrace: 12 },
  { name: 'Lantern Tide', note: 'dusk comes early', tideGrace: 13 },
  { name: 'Kite Tide', note: 'grandpa flies the red kite', tideGrace: 13 },
  { name: 'Ninth Bell', note: 'the last pan before home', tideGrace: 11 },
];

export const PANS_PER_TIDE = 12; // 8 tides x 12 pans = 96 salt mazes

const PAN_A = ['First', 'Low', 'High', 'Long', 'Round', 'Narrow', 'Bright',
  'Quiet', 'Broken', 'Golden', 'Shallow', 'Last'];
const PAN_B = ['Pan', 'Mirror', 'Table', 'Garden', 'Yard', 'Floor', 'Plate',
  'Field', 'Court', 'Terrace', 'Basin', 'Flat'];

export const PAN_NAMES = [];
for (let t = 0; t < TIDES.length; t++)
  for (let p = 0; p < PANS_PER_TIDE; p++)
    PAN_NAMES.push(`${PAN_A[p]} ${PAN_B[(p + t * 5) % 12]} of the ${TIDES[t].name}`);

// 384 named dead ends: 32 first words x 12 second words, dealt 4 to a pan.
const DEAD_A = ['Reed', 'Gull', 'Tin', 'Salt', 'Crab', 'Shell', 'Kite', 'Bell',
  'Ferry', 'Mud', 'Pearl', 'Amber', 'Coral', 'Drift', 'Foam', 'Harbour',
  'Lantern', 'Market', 'Mussel', 'Oyster', 'Pebble', 'Ribbon', 'Sail', 'Silt',
  'Stone', 'Tide', 'Velvet', 'Whelk', 'Willow', 'Copper', 'Brass', 'Ivory'];
const DEAD_B = ['Nook', 'Cove', 'Cupboard', 'Corner', 'Pocket', 'Alcove',
  'Hollow', 'Bend', 'Landing', 'Stair', 'Window', 'Door'];
export const DEAD_END_NAMES = [];
for (const a of DEAD_A) for (const b of DEAD_B) DEAD_END_NAMES.push(`${a} ${b}`);

// 24 lost things. The first three are the purse of the cover run, in order:
// Copper Coin 150, Brass Key 300, Pearl Button 450 — (150+300+450) x8 = 7,200.
export const LOST_THINGS = [
  ['Copper Coin', 150, 'coin'], ['Brass Key', 300, 'key'],
  ['Pearl Button', 450, 'button'], ['Tin Whistle', 600, 'whistle'],
  ['Red Boot', 600, 'boot'], ['Blue Marble', 750, 'marble'],
  ['Kite Spool', 750, 'spool'], ['Salt Bell', 900, 'bell'],
  ['Ferry Token', 900, 'token'], ['Shell Comb', 900, 'comb'],
  ['Paper Boat', 1050, 'boat'], ['Silver Thimble', 1050, 'thimble'],
  ['Glass Float', 1200, 'float'], ['Ribbon of Nine Knots', 1200, 'ribbon'],
  ['Pocket Watch', 1350, 'watch'], ['Amber Bead', 1350, 'bead'],
  ['Ivory Die', 1500, 'die'], ['Crab Claw Charm', 1500, 'claw'],
  ['Mermaid Hairpin', 1650, 'pin'], ['Storm Lantern', 1800, 'lantern'],
  ['Golden Sardine', 1950, 'fish'], ['Moon Shell', 2100, 'shell'],
  ['Sun Compass Rose', 2400, 'rose'], ["Grandpa's Compass", 3000, 'compass'],
].map(([name, value, icon]) => ({ name, value, icon }));

// 12 tools exist in the salt pans; Mina carries the first four in her satchel.
export const TOOLS = [
  { name: 'Spade', verb: 'dig through a salt wall', icon: 'spade', carried: true },
  { name: 'Ladder', verb: 'climb over one wall', icon: 'ladder', carried: true },
  { name: 'Kite String', verb: 'chart the whole pan', icon: 'string', carried: true },
  { name: 'Bell Oil', verb: 'hold the tide 6 steps', icon: 'oil', carried: true },
  { name: 'Reed Raft', verb: 'cross one flooded tile', icon: 'raft' },
  { name: 'Salt Hook', verb: 'pull a shell to you', icon: 'hook' },
  { name: 'Brine Boots', verb: 'flooded tiles cost no step', icon: 'boots' },
  { name: 'Gull Whistle', verb: 'a gull marks the way home', icon: 'whistle' },
  { name: 'Mirror Shard', verb: 'see round one corner', icon: 'mirror' },
  { name: 'Chalk Stick', verb: 'mark a junction read wrong', icon: 'chalk' },
  { name: 'Cork Float', verb: 'the tide throws you to a bell', icon: 'cork' },
  { name: 'Nine-Knot Rope', verb: 'tie the purse: half survives', icon: 'rope' },
];

// 36 badges: 12 for daring, 12 for banking, 12 for coming home.
const BADGE_A = ['First Wrong Turn', 'Double Dare', 'Triple Dare', 'x8 Club',
  'x16 Club', 'Dead-End Diver', 'Nook Knocker', 'Cove Collector',
  'Purse Gambler', 'Tide Teaser', 'Last-Step Banker', 'Grandpa\'s Pride'];
const BADGE_B = ['Bell Ringer', 'Twice Banked', 'Full Purse', 'Clean Bank',
  'Oil Keeper', 'Spade Hand', 'Wall Breaker', 'Chart Maker',
  'Shell Gatherer', 'All Three Shells', 'Under Par', 'Junction Reader'];
const BADGE_C = ['Home Dry', 'Home Before Tide', 'Compass Bearer', 'Kite Runner',
  'Dawn Finisher', 'Race Finisher', 'Night Bell Finisher', 'Eight Tides',
  'Ninety-Six Pans', 'No Wrong Turns', 'All Wrong Turns', 'Salt Saint'];
export const BADGES = [...BADGE_A, ...BADGE_B, ...BADGE_C];

export const MODES = [
  { name: 'Dawn Run', note: 'the tide walks, you run', tideEvery: 1, graceBonus: 2 },
  { name: 'Tide Race', note: 'the tide runs too', tideEvery: 1, graceBonus: -3 },
  { name: 'Night Bell', note: 'dusk gold, bells glow', tideEvery: 1, graceBonus: 0 },
];

export const BELL_NAMES = ['Dawn Bell', 'Market Bell', 'Gull Bell', 'Ferry Bell',
  'Amber Bell', 'Storm Bell', 'Kite Bell', 'Home Bell'];
export const FORK_NAMES = ['Gull Fork', 'Market Cross', 'Reed Junction',
  'Kite Crossing', 'Ferry Fork', 'Amber Cross', 'Salt Junction', 'Bell Fork'];
export const SHELLS_PER_PAN = 3; // 96 pans x 3 = 288 shells
export const DEAD_ENDS_PER_PAN = 4; // 96 x 4 = 384
export const BELLS_PER_PAN = 2; // 96 x 2 = 192 bell stones

export const COUNTS = {
  tides: TIDES.length,
  mazes: TIDES.length * PANS_PER_TIDE,
  deadEnds: TIDES.length * PANS_PER_TIDE * DEAD_ENDS_PER_PAN,
  lostThings: LOST_THINGS.length,
  bellStones: TIDES.length * PANS_PER_TIDE * BELLS_PER_PAN,
  tools: TOOLS.length,
  shells: TIDES.length * PANS_PER_TIDE * SHELLS_PER_PAN,
  badges: BADGES.length,
  modes: MODES.length,
};

export const TITLE = 'WRONG TURN PAYS: every dead end doubles the purse — ' +
  'bank at a bell before the tide takes it — 96 salt mazes, 384 named ' +
  'dead ends, 24 lost things, 192 bell stones, 288 shells, 36 badges, 3 modes';
