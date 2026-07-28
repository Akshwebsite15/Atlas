import { WorldLocation } from './types';

export const WORLD_LOCATIONS: Omit<WorldLocation, 'discovered'>[] = [
  { id: 'ruins', name: 'Forgotten Ruins', description: 'Crumbling stone arches wrapped in luminescent moss. Ancient scripts pulse faintly on the walls.', icon: '🏛️', rarity: 'common', type: 'Ancient Ruins' },
  { id: 'portal', name: 'Shimmering Portal', description: 'A tear in reality hums with iridescent light. Something on the other side is calling.', icon: '🌀', rarity: 'rare', type: 'Hidden Portal' },
  { id: 'cave', name: 'Mystery Cave', description: 'A cool breath of air seeps from the dark mouth of the cavern. Echoes answer in unknown tongues.', icon: '🕳️', rarity: 'common', type: 'Mystery Cave' },
  { id: 'city', name: 'Sunken City', description: 'Glowing spires rise from beneath the waves. The streets are laid out in a pattern that matches no constellation.', icon: '🏙️', rarity: 'epic', type: 'Secret City' },
  { id: 'tech', name: 'Lost Technology Vault', description: 'A seamless chrome door set into living rock. Behind it: machines that still dream.', icon: '⚙️', rarity: 'rare', type: 'Lost Technology' },
  { id: 'temple', name: 'AI Temple', description: 'A floating shrine of light and logic. The air itself answers questions before you ask them.', icon: '⛩️', rarity: 'epic', type: 'AI Temple' },
  { id: 'island', name: 'Floating Island', description: 'An island adrift in the sky, tethered by chains of singing crystal.', icon: '🏝️', rarity: 'rare', type: 'Floating Island' },
  { id: 'lab', name: 'Underground Lab', description: 'Sterile corridors spiral far below the surface. The experiments here were never finished.', icon: '🧪', rarity: 'rare', type: 'Underground Lab' },
  { id: 'anomaly', name: 'Time Anomaly', description: 'A pocket where seconds loop and stutter. You watch a leaf fall upward, then fall again.', icon: '⏳', rarity: 'legendary', type: 'Time Anomaly' },
  { id: 'garden', name: 'Crystal Garden', description: 'Geometric flora blooms in absolute silence. Each flower stores a memory.', icon: '🌸', rarity: 'common', type: 'Hidden Collectibles' },
  { id: 'beacon', name: 'Signal Beacon', description: 'A monolith broadcasting a repeating number sequence into deep space. Or into your mind.', icon: '📡', rarity: 'rare', type: 'Lost Technology' },
  { id: 'archive', name: 'The Archive', description: 'Endless shelves carved into a canyon wall. Every book is blank, except one.', icon: '📚', rarity: 'epic', type: 'Secret City' },
];

export const QUEST_TEMPLATES: { type: QuestType; title: string; desc: string; flavor: string }[] = [
  { type: 'combat', title: 'Clear the {loc} Threat', desc: 'A hostile entity has nested in {loc}. Neutralize it.', flavor: 'The ground trembles. Something here does not want to be found.' },
  { type: 'puzzle', title: 'Decode the {loc} Cipher', desc: 'Ancient runes at {loc} hide a message. Decipher it.', flavor: 'The symbols rearrange themselves when you look away.' },
  { type: 'discovery', title: 'Survey {loc}', desc: 'No one has mapped {loc} in a century. Be the first.', flavor: 'Your scanner pings something new with every step.' },
  { type: 'rescue', title: 'Recover the Lost Relic', desc: 'A relic of the old world is buried somewhere in {loc}.', flavor: 'A faint signal leads you deeper.' },
  { type: 'collection', title: 'Gather Anomaly Shards', desc: 'Strange shards are scattered around {loc}. Collect them all.', flavor: 'Each shard hums at a different frequency.' },
];

import { QuestType } from './types';

export const ENEMY_POOL: { name: string; tier: string; icon: string }[] = [
  { name: 'Glitch Wraith', tier: 'minor', icon: '👻' },
  { name: 'Rust Sentinel', tier: 'minor', icon: '🤖' },
  { name: 'Echo Beast', tier: 'major', icon: '🐺' },
  { name: 'Hollow Knight', tier: 'major', icon: '⚔️' },
  { name: 'Void Leviathan', tier: 'elite', icon: '🐉' },
  { name: 'Atlas Warden', tier: 'boss', icon: '👁️' },
  { name: 'Static Horror', tier: 'minor', icon: '🔌' },
  { name: 'Crystal Golem', tier: 'major', icon: '🪨' },
  { name: 'Time Reaver', tier: 'elite', icon: '⏰' },
];

export const PUZZLE_POOL: { question: string; options: string[]; answerIndex: number }[] = [
  { question: 'A sequence reads 2, 6, 12, 20, 30... What comes next?', options: ['36', '40', '42', '44'], answerIndex: 2 },
  { question: 'Which symbol completes the pattern: ◆ ◇ ◆ ◇ ?', options: ['◆', '◇', '○', '●'], answerIndex: 0 },
  { question: 'If a portal opens every 7 hours, how many open in 2 days?', options: ['5', '6', '7', '8'], answerIndex: 2 },
  { question: 'A code shifts each letter forward by 3. What does "ATLAS" become?', options: ['DOWDV', 'DWODV', 'CWNBV', 'EXQFX'], answerIndex: 0 },
  { question: 'Which shape does not belong: ▲ ● ■ ▲ ?', options: ['▲', '●', '■', 'They are all the same'], answerIndex: 1 },
  { question: 'A temple has 3 doors. Door 1 lies. Door 2 tells truth. Door 3 lies. Which is safe?', options: ['Door 1', 'Door 2', 'Door 3', 'None'], answerIndex: 1 },
  { question: 'Complete: 1, 1, 2, 3, 5, 8, ?', options: ['11', '13', '15', '16'], answerIndex: 1 },
  { question: 'A signal repeats every 4, 8, 16 seconds. What is the next interval?', options: ['20', '24', '32', '40'], answerIndex: 2 },
];

export const REWARD_ITEMS: { name: string; rarity: string; icon: string }[] = [
  { name: 'Atlas Shard', rarity: 'common', icon: '🔷' },
  { name: 'Memory Crystal', rarity: 'rare', icon: '💎' },
  { name: 'Void Fragment', rarity: 'rare', icon: '🟣' },
  { name: 'Ancient Relic', rarity: 'epic', icon: '🏺' },
  { name: 'Stellar Core', rarity: 'legendary', icon: '⭐' },
  { name: 'Echo Essence', rarity: 'common', icon: '✨' },
  { name: 'Time Lens', rarity: 'epic', icon: '🔍' },
  { name: 'Warden Sigil', rarity: 'epic', icon: '🛡️' },
];
