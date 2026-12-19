// v0.20.0: daily login rewards and achievements. Matches supabase/p30_daily_achievements.sql.
import { MATERIALS } from './crafting.js?v=317a104';

// day 1-7 of the weekly cycle. Ryo grows with level (base = a Deluxe Ramen); materials follow rank.
export function dailyReward(day, level, rank) {
  const base = 20 + 8 * Math.max(1, level);
  const tier = rank === 'Jonin' ? ['chakra_ore', 'thunder_hide', 'moonpetal'] : rank === 'Chunin' ? ['steel_ore', 'hide', 'blossom'] : ['iron_ore', 'leather', 'herb'];
  const each = { 2: 2, 4: 3, 6: 3, 7: 4 }[day] || 0, materials = {};
  if (each) for (const k of tier) materials[k] = each;
  if (day === 6) materials.blast_powder = 2;
  return { day, ryo: ({ 1: 1, 3: 2, 5: 3, 7: 6 }[day] || 0) * base, materials };
}
export const rewardText = (r) => [r.ryo ? `💰 ${r.ryo.toLocaleString('en-GB')} ryo` : '', ...Object.entries(r.materials || {}).map(([k, n]) => `${n}× ${MATERIALS[k]?.name || k}`)].filter(Boolean);

// achievements (badges with a one-off ryo prize). Older badges (Kage, Arena Champion...) live in profile.js.
export const ACHIEVEMENTS = [
  { id: 'rank_genin', icon: '🎓', name: 'Graduate', how: 'Pass the Genin exam.', ryo: 300 },
  { id: 'rank_chunin', icon: '🦺', name: 'Chunin', how: 'Pass the Chunin exam.', ryo: 1000 },
  { id: 'rank_jonin', icon: '🥷', name: 'Jonin', how: 'Pass the Jonin exam.', ryo: 3000 },
  { id: 'level_20', icon: '🌟', name: 'Rising Star', how: 'Reach level 20.', ryo: 800 },
  { id: 'level_40', icon: '💫', name: 'Veteran', how: 'Reach level 40.', ryo: 2500 },
  { id: 'fights_10', icon: '⚔️', name: 'First Steps', how: 'Win 10 fights.', ryo: 200 },
  { id: 'fights_100', icon: '🗡️', name: 'Battle-Hardened', how: 'Win 100 fights.', ryo: 1000 },
  { id: 'fights_500', icon: '🏯', name: 'Living Legend', how: 'Win 500 fights.', ryo: 4000 },
  { id: 'duel_1', icon: '🤺', name: 'First Duel', how: 'Win a duel against another player.', ryo: 300 },
  { id: 'duel_25', icon: '🥋', name: 'Duellist', how: 'Win 25 duels.', ryo: 1500 },
  { id: 'quest_1', icon: '📜', name: 'Adventurer', how: 'Finish a quest line.', ryo: 800 },
  { id: 'boss_1', icon: '🐲', name: 'Boss Slayer', how: 'Defeat a lair boss.', ryo: 1000 },
  { id: 'beast_tamer', icon: '🐾', name: 'Beast Tamer', how: 'Sign a summoning contract.', ryo: 500 },
  { id: 'smith_5', icon: '🔨', name: 'Apprentice Smith', how: 'Reach crafting level 5.', ryo: 500 },
  { id: 'smith_15', icon: '⚒️', name: 'Master Smith', how: 'Reach crafting level 15.', ryo: 3000 },
  { id: 'recruiter', icon: '🤝', name: 'Recruiter', how: 'Invite a friend who passes the Genin exam.', ryo: 0 },
  { id: 'recruiter_5', icon: '🎌', name: 'Village Recruiter', how: 'Invite 5 friends who pass the Genin exam.', ryo: 1500 },
  { id: 'sensei_1', icon: '🎓', name: 'Sensei', how: 'Have a student graduate to Chunin.', ryo: 1000 },
  { id: 'sensei_3', icon: '🏫', name: 'Master Teacher', how: 'Have 3 students graduate to Chunin.', ryo: 4000 },
  { id: 'home_1', icon: '🏠', name: 'Home Sweet Home', how: 'Buy your first home.', ryo: 500 },
  { id: 'home_7', icon: '🏰', name: 'Palace Dweller', how: 'Own the Palace, the seventh home.', ryo: 20000 },
  { id: 'clan_join', icon: '🛡️', name: 'Clan Member', how: 'Join a clan.', ryo: 300 },
  { id: 'clan_leader', icon: '👑', name: 'Clan Founder', how: 'Lead a clan.', ryo: 1000 },
  { id: 'bloodline_awake', icon: '🧬', name: 'Awakened', how: 'Awaken a bloodline.', ryo: 500 },
  { id: 'bloodline_s', icon: '💎', name: 'Chosen Blood', how: 'Awaken an S-tier bloodline.', ryo: 3000 },
  { id: 'legend_gear', icon: '🌩️', name: 'Legend Forged', how: 'Own a legendary weapon (Stormbrand).', ryo: 2500 },
  { id: 'jutsu_master', icon: '📖', name: 'Jutsu Master', how: 'Train any jutsu to level 10.', ryo: 1500 },
  { id: 'summon_master', icon: '🐺', name: 'Summon Master', how: 'Train a summoning jutsu to level 8.', ryo: 2000 },
  { id: 'full_set', icon: '🛡️', name: 'Fully Forged', how: 'Own all four pieces of a crafted armour set.', ryo: 1500 },
  { id: 'storm_set', icon: '⛈️', name: 'Stormbound', how: 'Own all four pieces of the Storm-Forged set.', ryo: 5000 },
  { id: 'fights_1000', icon: '🌋', name: 'Thousand Victories', how: 'Win 1,000 fights.', ryo: 8000 },
  { id: 'duel_100', icon: '🏟️', name: 'Arena Veteran', how: 'Win 100 duels.', ryo: 4000 },
  { id: 'boss_5', icon: '🦁', name: 'Beast Hunter', how: 'Defeat five different lair bosses.', ryo: 3000 },
  { id: 'devoted', icon: '📅', name: 'Devoted', how: 'Collect all 7 daily rewards in a row.', ryo: 1000 },
];
export const ACH = Object.fromEntries(ACHIEVEMENTS.map((a) => [a.id, a]));
