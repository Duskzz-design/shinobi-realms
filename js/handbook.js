// Ninja Handbook: short help pages for every system. Opened from the 📖 button, the menu or the guide.

const h = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };

export const PAGES = [
  { id: 'start', icon: '🧭', title: 'Getting started', body: `
    <p><b>Walk</b> by tapping the ground. <b>Enter a building</b> by tapping it, and your ninja walks there.</p>
    <p>Your first goals:</p>
    <ol><li>Win the sparring lessons at the <b>Academy</b>.</li><li>Spend your energy on <b>⭐ Train</b>.</li><li>Do missions at the <b>Mission Hall</b>.</li><li>Reach level 5 and pass the <b>Genin Exam</b>.</li></ol>
    <p>The 🧭 <b>Next step</b> card guides you through all of this. Tap <b>–</b> to tuck it away.</p>
    <p class="hb-tip">💡 A daily rhythm that works: train whenever your energy is full, and do your 10 full-reward missions each day.</p>` },
  { id: 'train', icon: '⭐', title: 'Training & energy', body: `
    <p><b>Training is the main way to level up.</b> Each training costs <b>10 energy</b>. It raises a stat or a jutsu, and gives a big chunk of <b>XP</b>.</p>
    <p>Energy refills by itself: <b>+1 every 9 seconds</b>, so it fills from empty in about <b>15 minutes</b>. A gold dot on ⭐ Train means your energy is full. Spend it, or the refill is wasted.</p>
    <ul><li><b>Strength</b>: harder taijutsu and weapon hits, more HP and stamina.</li><li><b>Agility</b>: dodge, critical hits, extra AP and acting first.</li><li><b>Intelligence</b>: stronger ninjutsu and more chakra.</li><li><b>Willpower</b>: stronger genjutsu, more chakra, and your debuffs land more often.</li></ul>
    <p>Each rank has a stat limit: 20 for Academy, then 50, 100 and 200.</p>` },
  { id: 'missions', icon: '📜', title: 'Missions', body: `
    <p>The <b>Mission Hall</b> has missions for every rank: <b>D</b> for Academy students, <b>C</b> for Genin, <b>B</b> for Chunin and <b>A</b> for Jonin. <b>S-rank</b> is the toughest Jonin challenge, from level 45. You can always take easier missions too.</p>
    <p>Missions pay <b>ryo</b> (money) and XP. Your first <b>10 missions each day</b> give full rewards. After that they pay 20% XP and ryo, so missions are best as a short daily session.</p>
    <p><b>📜 Wanted Posters:</b> every day, 3 rogue ninjas are pinned at the top of the Mission Board. Beat one within your 10 full-reward missions and you collect a <b>triple ryo bounty</b>, once per poster. New posters every midnight (London time).</p>
    <p><b>⭐ Most Wanted (weekly):</b> catch 5 Wanted Posters in a week (Monday to Sunday) and that week's boss appears at the top of the Mission Board. Beat him once for a big pile of XP, ryo and materials. If you lose, nothing is lost and you can try again.</p>
    <p>A Genin with a <b>sensei</b> earns +10% XP on missions.</p>
    <p>The board shows how many full-reward missions you have left today.</p>` },
  { id: 'crafting', icon: '🔨', title: 'Gathering & crafting', body: `
    <p>Gather materials on <b>2-minute trips</b> to the ⛏️ <b>Mine</b>, 🏹 <b>Hunting Grounds</b> and 🌿 <b>Herb Garden</b> in your village. You can keep playing while you're out; your haul is collected automatically. Your first <b>12 trips each day</b> bring full hauls, then 20%.</p>
    <p>Each spot sells a <b>tool</b> (⛏️ Pickaxe, 🪤 Snare Kit, 🌾 Herb Sickle) for ryo and materials. Levels 1 to 3 add +1, +1, +2 materials to every full trip and raise your chance of a 💎 <b>rare find</b>: a double haul plus one of the next, better material. Level 2 needs Chunin, level 3 needs Jonin.</p>
    <p>Won missions, quests and boss raids also drop materials: beasts drop leather and hides, enemy ninja drop ore and sometimes <b>Blast Powder</b>, serpents drop herbs. Chunin and Jonin unlock better areas and better materials: Chunin can pick <b>Spirit Resin</b> in the Spirit Grove, and you may sometimes find a <b>Raven Feather</b> at the Forest Edge or a <b>Deep Pearl</b> in the Chakra Caverns.</p>
    <p>At the 🔨 <b>Forge</b>, make kunai, shuriken, pills, antidotes, smoke bombs and <b>🧃 tonics</b> (might, iron skin, eagle eye, swift, mending), <b>Feather Darts</b> (Raven Feathers) and <b>Resin Salve</b> (Spirit Resin) (and each day the Forge posts a <b>📜 Smith's Order</b>: hand in one item for ryo and crafting XP) (might, iron skin and eagle eye: a short boost in a fight) on the spot, for far less than the shop. Weapons and armour take <b>5 to 30 minutes</b> on the anvil, plus a small fee. Each crafted set beats the shop's gear for your rank, and a full set adds health. Jonin can make <b>Greater Healing</b> and <b>Greater Chakra Pills</b>, which no shop sells.</p>
    <p>Every trip and craft raises your <b>crafting level</b> (up to 20), which opens better recipes. Sell spare materials and crafted gear at the ⚖️ Auction House.</p>` },
  { id: 'ranks', icon: '🎓', title: 'Ranks & exams', body: `
    <table class="hb-t"><tr><th>Rank</th><th>Exam at level</th><th>Unlocks</th></tr>
    <tr><td>Academy Student</td><td>Start</td><td>Lessons, missions</td></tr>
    <tr><td>Genin</td><td>5</td><td>Duels, Arena, Library scrolls</td></tr>
    <tr><td>Chunin</td><td>15</td><td>A second element (about a month of daily training), harder content</td></tr>
    <tr><td>Jonin</td><td>30</td><td>Jonin quests and bosses, up to level 60</td></tr></table>
    <p>Your level stops at your rank's limit until you pass the next exam at the <b>Academy</b>. An exam is several rounds in a row. If you fail, rest 5 minutes and try again.</p>` },
  { id: 'battle', icon: '⚔️', title: 'How battles work', body: `
    <p>Battles are turn-based on a hex grid. Each turn you have <b>action points (AP)</b> to move and attack.</p>
    <ul><li><b>Yellow hexes</b> show where you can move; blue water is slow (2 AP). Rocks give cover.</li><li>🌾 <b>Tall grass</b> makes you harder to hit (+10% dodge).</li><li>💧 <b>Shallow water</b> costs 2 AP to step into. Water jutsu cast from it hit 20% harder, but lightning hits anyone standing in it 20% harder.</li><li><b>Jutsu</b> cost chakra. Stronger jutsu have a <b>cooldown</b> of a few turns.</li><li>Before each fight you pick a <b>loadout</b>: the jutsu and items to bring.</li><li>Stuns, burns, slows and more wear off after a few turns. Antidotes cure poison and confusion.</li></ul>
    <p><b>Counter scrolls</b> (Library, Genin and above) are always ready and don't take a loadout slot:</p>
    <ul><li>🪵 <b>Substitution</b> escapes a hit.</li><li>✨ <b>Chakra Release</b> breaks a stun.</li><li>🚫 <b>Dispel</b> removes the enemy's buffs.</li></ul>` },
  { id: 'elements', icon: '🔥', title: 'Elements & bloodlines', body: `
    <p>Every ninja is born with one <b>element</b>. Each element deals <b>+25% damage</b> to the next one in the circle:</p>
    <p class="hb-wheel">🔥 Fire → 🌪️ Wind → ⚡ Lightning → 🪨 Earth → 💧 Water → 🔥 Fire</p>
    <p>At <b>Chunin</b> you can train a <b>second element</b>. It takes about a month of steady play: you can put in up to ⚡100 of training a day, and it needs 30 days' worth.</p>
    <p><b>Bloodlines</b> are inherited powers. Your blood is tested when you pass the <b>Genin exam</b>; if nothing awakens, the <b>Chunin exam</b> tests it once more at half the odds. A bloodline gives a passive bonus and its own jutsu, but it never makes a ninja unbeatable.</p>
    <table class="hb-tiers"><tr><th>Tier</th><th>Chance</th><th>What you get</th></tr>
      <tr><td><span class="btier sm" style="--bt:#e8b030">S</span></td><td>1 in 200</td><td>🐉 Dragon Blood, 🌀 Void Eye. The strongest passives and 4 jutsu (Academy to Jonin).</td></tr>
      <tr><td><span class="btier sm" style="--bt:#a05ad8">A</span></td><td>1 in 50</td><td>🌳 Verdant, ❄️ Frost, 🌋 Magma, 👁️ Storm Eye, ⚔️ Steel. Strong passives and 4 jutsu.</td></tr>
      <tr><td><span class="btier sm" style="--bt:#3c8ad8">B</span></td><td>1 in 20</td><td>🐺 Beast, 💎 Crystal, 🌑 Shadow, 🦴 Bone. Good passives and 3 jutsu (Genin to Jonin).</td></tr>
      <tr><td><span class="btier sm" style="--bt:#4aa858">C</span></td><td>1 in 8</td><td>💨 Swift, 🎯 Keen Eye, 🪨 Hardy, 🕯️ Spirit. Small passives and 3 jutsu (Genin to Jonin).</td></tr></table>` },
  { id: 'pvp', icon: '🏟️', title: 'Duels & the Arena', body: `
    <p>From <b>Genin</b> on, tap another ninja in the village to <b>challenge them to a duel</b>.</p>
    <p>The <b>Arena</b> has ranked fights for Arena points. The top ninja get a statue in the village.</p>
    <p><b>🏆 Seasons:</b> every month is an Arena season. When it ends, the top 10 of your rank win ryo (Chunin double, Jonin four times), and the winner earns an <b>Arena Champion</b> title. Prizes arrive automatically the next time you log in.</p>
    <p>Want a break? Choose <b>💤 Go to sleep</b> in the menu, and nobody can challenge you.</p>` },
  { id: 'hospital', icon: '🍜', title: 'Health, Ramen & the Hospital', body: `
    <p><b>Your health carries over</b> from one fight to the next: missions, quests, lessons, exams, duels, the Arena and boss fights all start with the health you have now. The ❤ bar under your name shows it.</p>
    <p>Health <b>refills on its own</b>, fully in <b>15 minutes</b>. Levelling up or passing a rank exam fills it straight away. In a hurry? Eat at the <b>🍜 Ramen Shop</b>: Small (25%), Large (50%) or Deluxe (full). Prices grow with your level.</p>
    <p>If you <b>lose</b> a fight you're also <b>injured for 15 minutes</b>: you can't fight or train until you heal. Wait it out, or pay the <b>Hospital</b> to heal you instantly (this also fills your health).</p>` },
  { id: 'ryo', icon: '💰', title: 'Ryo & trading', body: `
    <p>Earn ryo from missions, quests and bosses. Spend it at:</p>
    <ul><li><b>Tool Shop</b>: weapons, armour and battle items.</li><li><b>Library</b>: counter scrolls.</li><li><b>Ramen Shop</b>: bowls that restore health.</li><li><b>Hospital</b>: instant heals after an injury, and from Genin the <b>🩹 healing skill</b>: spend your chakra to heal other ninjas of your village and level up your healing.</li><li><b>Auction House</b>: buy from other players.</li></ul>
    <p>At the Auction House you set a fixed price. Listings last <b>48 hours</b>, you can have up to <b>10</b> at once, and a <b>10% sales tax</b> is taken when an item sells.</p>` },
  { id: 'summons', icon: '🐾', title: 'Summoning & new techniques', body: `
    <p>Every animal has its own <b>3-part contract quest</b> on the World Map: the 🐺 Hound, 🐗 Boar, 🐍 Serpent, 🐈‍⬛ Cat and 🐄 Cow (the tank: its bellow taunts enemies into attacking it). <b>Tier 1</b> opens at level 15 (Chunin), <b>tier 2</b> at level 30, and <b>tier 3</b>, the strongest and hardest, is for level 50+ Jonin. Win a tier's fight and the 📚 <b>Library</b> will let you sign that tier's contract. Higher tiers bring a bigger beast that stays longer.</p>
    <p>A contract is a jutsu that takes a loadout slot. In battle it calls your beast next to you. It acts on its own right after each of your turns for <b>4 to 6 turns</b> (more for higher tiers), then vanishes. Enemies can attack it, and you can give each beast you own its own <b>name</b> (📚 Library → Name), and it grows stronger as you train the jutsu.</p>
    <p>New techniques bring new tricks: <b>Dynamic Entry</b> leaps to an enemy, <b>Cyclone Push</b> and <b>Chain Sickle</b> shove and drag enemies around, <b>Earth Wall</b> raises rocks that block movement and ranged attacks, <b>Water Barrier</b> soaks up damage, <b>Hunter's Mark</b> makes a target take 20% more damage, and <b>Nightmare Seal</b> and <b>Static Field</b> can 🤐 <b>silence</b> enemies so they can't use chakra jutsu. <b>Phoenix Flowers</b> and <b>Hidden Lotus</b> strike several times in a row.</p>` },
  { id: 'clans', icon: '🏯', title: 'Clans, daily rewards & achievements', body: `
    <p><b>🏯 Clans</b> (☰ Menu → Clan): groups of up to <b>20 ninja</b> from any village. A Chunin or Jonin can found one for 10,000 ryo. The leader invites ninja by name and can make officers, who can invite too.</p>
    <ul><li><b>Clan chat:</b> a Clan tab in the chat box, just for members.</li><li><b>Clan bank:</b> members donate ryo. Weekly goals add more.</li>
      <li><b>🚩 War Banner:</b> 15,000 ryo from the bank gives every member +10% mission XP and ryo for 7 days.</li>
      <li><b>🍵 Tea House:</b> 12,000 ryo: every member's energy refills 15% faster for 7 days.</li><li><b>🧬 Bloodline Shrine:</b> 20,000 ryo: pick an A, B or C-tier bloodline. Members are more likely to awaken it at the Genin and Chunin exams.</li>
      <li><b>🏆 Ranking:</b> the Ranking tab shows the top clans this week and last week, scored by fights members win. The top 3 each week win ryo for their bank.</li><li><b>Weekly goals:</b> win fights, quest fights and lair bosses together. New goals every Monday.</li><li>Your clan tag shows beside your name in the village.</li></ul>
    <p><b>🎁 Daily rewards:</b> log in each day for ryo or materials. Day 7 is the big one. Miss a day and the week starts again.</p>
    <p><b>🏅 Achievements:</b> milestones like your first duel win or reaching level 20 earn a badge on your profile and a one-off ryo prize.</p>
    <p><b>🤝 Invite friends</b> (☰ Menu → Invite friends): share your invite link. When a friend who joins through it passes the Genin exam, they get 500 ryo and you get 1,000 ryo (up to 10 friends).</p>` },
  { id: 'world', icon: '🗺️', title: 'Quests, bosses & villages', body: `
    <p>Leave through the <b>Village Gate</b> to open the <b>World Map</b>. Quest lines tell a story over several fights and end with a <b>boss</b>, which can drop rare gear. Bosses can be fought by a team of up to 3: one ninja can <b>😤 Provoke</b> to draw the boss's attacks while another heals the team with <b>Mending Light</b> (both learned at Genin), and a third rallies the team with <b>📣 Battle Cry</b> (Chunin) for 30% more damage. The big Jonin bosses <b>charge for a turn</b> and then blast the whole team: use <b>Guard</b> or a shield, and have a healer ready. <b>Genin</b> can take <b>The Missing Caravan</b> from level 6 and <b>Wolves of the Old Forest</b> from level 10. Chunin quest lines start at level 15, and Jonin lines open at levels 30, 40 and 50.</p>
    <p><b>End-game (Jonin, level 55+):</b> <b>The Thousand-Year Storm</b> leads to <b>Raiju, the Storm Dragon</b>. Level-55+ enemies and bosses drop rare <b>Storm Scales</b>, used to forge the legendary <b>Storm-Forged</b> set and the <b>Stormbrand</b> sword.</p>
    <p>Everything you do earns points for your <b>village</b>. In the <b>Kage Tower</b> you can see your village's standing, its <b>Kage</b>, its upgrades, and its wars over territory.</p>` },
];

export function openHandbook(root, start = 'start') {
  root.querySelector('.ov.hb-wrap')?.remove();
  const el = h(`<div class="ov board-wrap hb-wrap"><div class="scroll board hb"><h3>📖 Ninja Handbook</h3>
    <div class="hb-grid"><nav class="hb-nav">${PAGES.map((p) => `<button data-p="${p.id}">${p.icon} <span>${p.title}</span></button>`).join('')}</nav><article class="hb-page"></article></div>
    <button class="btn ghost" data-x>Close</button></div></div>`);
  root.appendChild(el);
  const close = () => el.remove();
  el.querySelector('[data-x]').onclick = close;
  el.addEventListener('click', (e) => { if (e.target === el) close(); });
  const page = el.querySelector('.hb-page');
  const show = (id) => {
    const p = PAGES.find((x) => x.id === id) || PAGES[0];
    el.querySelectorAll('[data-p]').forEach((b) => b.classList.toggle('on', b.dataset.p === p.id));
    page.innerHTML = `<h4>${p.icon} ${p.title}</h4>${p.body}`; page.scrollTop = 0;
    el.querySelector(`[data-p="${p.id}"]`).scrollIntoView({ block: 'nearest', inline: 'nearest' });
  };
  el.querySelectorAll('[data-p]').forEach((b) => (b.onclick = () => show(b.dataset.p)));
  show(start);
  return el;
}
