// Lasting health (v0.15.0): fights start with the health you have now and save what is left.
// Health is kept as a share of your maximum (characters.hp_frac) and refills fully in 15 minutes.
import * as G from './engine.js';

const since2 = (c: any) => (c.pools_at ? Date.now() - Date.parse(c.pools_at) : 0);

export function poolsNow(c: any) {
  const p: any = G.poolsOf(c);
  const since = c.hp_at ? Date.now() - Date.parse(c.hp_at) : 0;
  const f = Math.min(1, Math.max(0, c.hp_frac ?? 1) + Math.max(0, since) / 900000);
  p.php = Math.max(1, Math.round(p.pmax * f));
  // stamina and chakra last too (v0.62.0): what you have now, but never below 40% at the start of a fight
  const sf = Math.min(1, Math.max(0, c.st_frac ?? 1) + Math.max(0, since2(c)) / 900000);
  const cf = Math.min(1, Math.max(0, c.ch_frac ?? 1) + Math.max(0, since2(c)) / 900000);
  const floor = (c.level ?? 99) < 6 ? 0.7 : 0.4;
  p.pst = Math.max(1, Math.round(p.pstmax * Math.max(floor, sf)));
  p.pch = Math.max(1, Math.round(p.pchmax * Math.max(floor, cf)));
  return p;
}

// duelPools: also save stamina and chakra (solo fights that use the lasting pools, duels and raids)
export async function saveHp(admin: any, units: any[], duelPools = true) {
  for (const u of units) {
    if (!u || !u.uid || !u.hpmax) continue;
    const { error } = await admin.rpc('set_hp', { p_user: u.uid, p_frac: Math.max(0, u.hp) / u.hpmax });
    if (error) console.error('set_hp', error.message);
    if (!duelPools) continue;
    const r2 = await admin.rpc('set_pools', { p_user: u.uid, p_st: u.stmax ? Math.max(0, u.st) / u.stmax : 1, p_ch: u.chmax ? Math.max(0, u.ch) / u.chmax : 1 });
    if (r2.error) console.error('set_pools', r2.error.message);
  }
}
