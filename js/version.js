// Shinobi Realms version and changelog (CEO, 19 Nov 2026).
// Numbering: 0.MINOR.PATCH while in alpha (1.0.0 at public launch).
//   MINOR goes up for a feature or balance change, PATCH for a small fix or tweak.
// Every live release has its own number; tools/deploy.py tags it in GitHub (v0.13.0, ...).
// notice: true shows a one-time "What's new" note to players (bigger updates only).

export const VERSION = '0.70.3';

export const CHANGES = [
  { v: '0.70.3', date: '2 Jan 2027', notice: false, title: 'Faster first load', items: [
    'The game now arrives as a handful of files instead of about 70, so the sign-in page opens faster on a first visit, especially on phones.',
  ] },
  { v: '0.70.2', date: '1 Jan 2027', notice: false, title: 'Second element percent', items: [
    'The second-element progress no longer shows 100% before it is really finished.',
  ] },
  { v: '0.70.1', date: '1 Jan 2027', notice: false, title: 'Second element fix', items: [
    'Second element training shows a percentage, and asks before you switch element and lose progress.',
  ] },
  { v: '0.70.0', date: '1 Jan 2027', notice: false, title: 'Second element takes a month', items: [
    'Learning a second element at Chunin now takes about a month of steady training: up to 100 energy a day, 30 days in all. Ninjas who already have a second element keep it, and training already done still counts.',
  ] },
  { v: '0.69.9', date: '1 Jan 2027', notice: false, title: 'Spider Queen fix', items: [
    'Only the real Spider Queen is drawn as a spider, not a summoned animal that a player happened to name that.',
  ] },
  { v: '0.69.8', date: '1 Jan 2027', notice: false, title: 'Sharper Venomfang', items: [
    'The giant serpent boss Venomfang is drawn on the finer grid too, like the other animals and ninjas.',
  ] },
  { v: '0.69.7', date: '1 Jan 2027', notice: false, title: 'A real Spider Queen', items: [
    'The Spider Queen (Web of the Spider Queen mission) is now drawn as a big purple spider with a web mark, red eyes and fangs. She used to show up as a plain serpent.',
  ] },
  { v: '0.69.5', date: '1 Jan 2027', notice: false, title: 'Sharper animals', items: [
    'Wolves, boars, snakes, cats and cows in battle are drawn on the finer grid too: smoother outlines and a little more fur texture. Add ?art=2 to the address for the previous look.',
  ] },
  { v: '0.69.1', date: '1 Jan 2027', notice: false, title: 'Sharper ninjas and enemies', items: [
    'Ninjas, and every enemy that uses the ninja body (bandits, cultists, puppets, golems, shades, wraiths), are now drawn on a grid four times finer: smoother outlines and curves, finer hair, eyes with highlights, cloth seams and stitching. Same chunky look as before; small pictures (cards, rows, statues) keep the previous outline. Add ?art=2 to the address for the previous ninjas, or ?art=1 for the oldest look.',
  ] },
  { v: '0.68.7', date: '1 Jan 2027', title: 'Fewer villagers on the streets', items: [
    'Only a few villagers are out at a time now (fewer on phones), so the village feels less crowded. Guard Goro stays on duty; the others take turns through the day.',
  ] },
  { v: '0.68.6', date: '1 Jan 2027', notice: false, title: 'Wanted Poster names', items: [
    'Fixed some Wanted Posters showing "undefined" after the rogue\'s first name.',
  ] },
  { v: '0.68.5', date: '31 Dec 2026', notice: true, title: 'Big update: healing, lasting energy, bosses and stealth', items: [
    '<b>Heal your friends</b> at the Hospital: clanmates, your sensei and your students, for half price.',
    '<b>Stamina and chakra now last between fights.</b> You no longer start every fight full: you start with what you have left, but never below 40% (70% below level 6), and it refills over 15 minutes.',
    '<b>Healing skill</b> (Genin and up): at the Hospital, spend chakra to heal other ninja of your village. Healing is its own skill that grows with use.',
    '<b>Weekly Most Wanted:</b> catch 5 Wanted Posters in a week and that week\'s named boss steps out, once a week for a big reward.',
    '<b>Stealth pays:</b> the Archive Scroll sneak mission, now in pixel art, gives a reward once a day (up to 3 stars) and counts as one of your 10 missions.',
  ] },
  { v: '0.68.4', date: '31 Dec 2026', notice: false, title: 'Back to the old pace', items: [
    'Training XP is back to its original amounts and the four extra Chunin missions are removed again.',
  ] },
  { v: '0.68.3', date: '31 Dec 2026', notice: false, title: 'Stealth looks the part', items: [
    'The Stealth board is redrawn in pixel art: wooden floor, brick walls with depth and shadows, real bushes, a door, a scroll, a red-hatted guard and your ninja, with a pulsing red glow where guards can see and a night-time vignette.',
  ] },
  { v: '0.68.2', date: '31 Dec 2026', notice: false, title: 'Stealth reward fixes', items: [
    'Stealth: you cannot take the reward while asleep, a dropped connection gets a "Try the reward again" button, and no find drops after your 10 missions.',
  ] },
  { v: '0.68.1', date: '31 Dec 2026', notice: false, title: 'Stealth result on phones', items: [
    'On phones the Stealth result (stars and reward) now scrolls into view by itself.',
  ] },
  { v: '0.68.0', date: '31 Dec 2026', notice: false, title: 'Stealth pays', items: [
    'The Stealth mission (The Archive Scroll) now gives a reward once a day: XP, ryo and a find, more for a clean, quick escape (up to 3 stars). It counts as one of your 10 missions for the day. If a guard catches you, nothing is lost: try again.',
  ] },
  { v: '0.67.1', date: '30 Dec 2026', notice: false, title: 'Most Wanted boss tuning', items: [
    'The weekly Most Wanted boss is a little easier for Genin below level 16.',
  ] },
  { v: '0.67.0', date: '30 Dec 2026', notice: false, title: 'Weekly Most Wanted', items: [
    'Catch 5 Wanted Posters in a week (Monday to Sunday) and that week\'s Most Wanted boss steps out. Beat him once for about two missions\' worth of XP and ryo plus a haul of materials. Lose and you can try again; a new boss comes every Monday. Find him at the top of the Mission Board.',
  ] },
  { v: '0.66.1', date: '29 Dec 2026', notice: false, title: 'Mission board order', items: [
    'Missions with the same place on the board now sort by level, so the new Chunin missions never show above an easier one.',
  ] },
  { v: '0.64.1', date: '28 Dec 2026', notice: false, title: 'Focused training wording', items: [
    'Jonin no longer see the "training is the main way to level up" line, and the Handbook says it is the main way only until Chunin.',
  ] },
  { v: '0.64.0', date: '28 Dec 2026', notice: false, title: 'Focused training for Chunin', items: [
    'Chunin: your first 20 trainings each day now give 4x XP, so the mid-game levels come at a better pace. The Train screen shows how many focused sessions are left. Stats and jutsu progress are unchanged.',
    'The Train screen no longer says training is the main way to level up once you are a Chunin.',
  ] },
  { v: '0.63.11', date: '27 Dec 2026', notice: false, title: 'Trial ninjas no longer refill energy for free', items: [
    'Free-trial ninjas held at level 3 no longer get a full energy bar on every training click. Real level-ups still refill everything.',
  ] },
  { v: '0.63.10', date: '27 Dec 2026', notice: false, title: 'Level-up refills everything', items: [
    'Levelling up from a fight, lesson or the Endless Tower now refills your energy bar completely, even with a home (before it stopped at 100). Health, stamina and chakra refill too.',
  ] },
  { v: '0.63.9', date: '27 Dec 2026', notice: false, title: 'Quieter fights, part 2', items: [
    'Crafting messages also wait on the war field and between exam rounds.',
  ] },
  { v: '0.63.8', date: '27 Dec 2026', notice: false, title: 'Healing list skips fighters', items: [
    'The Hospital list of ninjas you can heal with chakra no longer shows ninjas who are in the middle of a fight.',
  ] },
  { v: '0.63.6', date: '27 Dec 2026', notice: false, title: 'Healing skill fixes', items: [
    'Healing a nearby ninja with chakra no longer fails oddly when two ninjas heal each other at the same moment, and a very small heal now always works.',
  ] },
  { v: '0.63.5', date: '27 Dec 2026', notice: false, title: 'Jutsu show that they grow with level', items: [
    'The Train window and the fight info box now say that attack jutsu get stronger with every level (about 8% more power each), and Mending Light shows how much it heals at your level. No numbers changed.',
  ] },
  { v: '0.63.7', date: '27 Dec 2026', notice: false, title: 'Quieter fights', items: [
    'Crafting messages (trip finished, gear ready, crafting level up) now wait until your fight or duel is over instead of popping up in the middle of it.',
  ] },
  { v: '0.63.3', date: '27 Dec 2026', notice: false, title: 'Healing skill heals others', items: [
    'The Hospital healing skill now heals other ninjas of your village instead of yourself. You spend your own chakra, they get their health back, and you earn healing XP. Paying the Hospital in ryo still works for yourself.',
  ] },
  { v: '0.63.1', date: '27 Dec 2026', notice: false, title: 'Healing skill fixes', items: [
    'You cannot heal yourself with chakra while in a duel or boss fight, and a very small heal no longer gives free healing XP.',
  ] },
  { v: '0.63.0', date: '27 Dec 2026', notice: false, title: 'Healing skill', items: [
    'Genin and above can now heal themselves at the Hospital by spending chakra. Healing is a skill with its own level (up to 20): each level makes every chakra point heal a little more, and every heal earns healing XP.',
  ] },
  { v: '0.62.3', date: '26 Dec 2026', notice: false, title: 'Mending Light grows with mastery', items: [
    'Mending Light now heals more as you level it up: 8% more per jutsu level, so at level 10 it heals about 27% of max health instead of 16%.',
  ] },
  { v: '0.62.2', date: '26 Dec 2026', title: 'Villagers keep a daily routine', items: [
    'Villagers now follow the time of day on your own clock: they stroll the plaza in the morning, work at their buildings, stop for ramen at lunchtime, relax by the pond in the evening, and go indoors for the night. The Guard stays at the gate. Tap a villager to see what they are doing.',
  ] },
  { v: '0.62.1', date: '26 Dec 2026', notice: false, title: 'Bars fit under your name', items: [
    'The new stamina and chakra bars are a thin double bar under your health bar, and the first-steps card sits a little lower so nothing is covered.',
  ] },
  { v: '0.62.0', date: '26 Dec 2026', notice: false, title: 'Stamina and chakra last between fights', items: [
    'Your stamina and chakra now carry over from one fight to the next, just like your health. Spend a lot in a mission and you start the next one with less.',
    'They refill on their own, fully in 15 minutes (faster when you sleep at home), and a level-up, a rank promotion or a paid Hospital heal fills them up.',
    'Every fight starts with at least 40% of both (70% for brand-new ninjas below level 6), so you can always fight. Academy lessons and exams always start full.',
    'Two new bars under your name show your stamina and chakra.',
  ] },
  { v: '0.61.6', date: '25 Dec 2026', notice: false, title: 'Faster duel challenges', items: [
    'Sending a duel or war challenge is quicker: the server checks everything together instead of one thing at a time.',
  ] },
  { v: '0.61.5', date: '25 Dec 2026', notice: false, title: 'Faster first fight move', items: [
    'The battle server is woken up as soon as you enter the village, so your first move in a fight no longer waits a few seconds.',
  ] },
  { v: '0.61.4', date: '25 Dec 2026', notice: false, title: 'Cow no longer stuns', items: [
    'Cows no longer stun. The cow fights in Beast Valley now headbutt and claw instead of goring, so stunning stays the boar\'s job. Your Cow summon only taunts and headbutts (a small slow).',
  ] },
  { v: '0.61.3', date: '25 Dec 2026', notice: false, title: 'Faster village entry', items: [
    'The village now appears straight away: it no longer waits for the other-players connection or the festival check. Game files are also smaller to download.',
  ] },
  { v: '0.61.2', date: '25 Dec 2026', title: 'Result screen fix on phones', items: [
    '<b>Fixed:</b> on a phone, a long "Mission complete" screen (for example finishing a Santa Claws helper elf step) could not be scrolled, so the Back to village button was out of reach. It now scrolls.',
  ] },
  { v: '0.61.1', date: '25 Dec 2026', notice: false, title: 'Faster start', items: [
    'The game finds all its files at once when it opens, and asks the server its start-of-game questions together, so it starts sooner, most of all on a phone.',
  ] },
  { v: '0.61.0', date: '24 Dec 2026', notice: false, title: 'Heal your friends', items: [
    '<b>Heal a friend.</b> Open the Hospital and you will see a <b>Heal a friend</b> list: hurt clanmates, your sensei and your students. Tap Heal to pay half the usual price and they are back to full health, injury gone. You cannot heal others while you are injured yourself.',
  ] },
  { v: '0.60.0', date: '23 Dec 2026', notice: true, title: 'The Cow summon, and name your beasts', items: [
    '<b>New summon: the Cow.</b> A tank that bellows to taunt enemies into attacking it, then soaks up the hits so you can strike in peace. Like the other animals it has three tiers: Taunting Cow (level 15), Highland Bull (level 30) and Golden Ox (Jonin, level 50+). Win each Beast Valley trial on the World Map, then sign the contract at the Library.',
    '<b>Name your beasts.</b> Open the Library, find a contract you have signed and type a name for it. Your beast appears in fights with that name.',
  ] },
  { v: '0.59.0', date: '23 Dec 2026', notice: true, title: 'Stealth missions (practice run)', items: [
    '<b>New: Stealth.</b> Open the Mission Board and tap <b>Stealth: The Archive Scroll</b>. Sneak past two guards, take the scroll and slip out. Red squares show what guards see now, pink shows where they will look next.',
    'Hide in bushes, wait, or throw a decoy to lure a guard away. The first sighting is only a warning. A second one is a fight (fights from stealth come in the next step).',
    'This is a practice run with no rewards yet.',
  ] },
  { v: '0.58.2', date: '23 Dec 2026', title: 'Arena sign clear of lines', items: [
    'The <b>ARENA</b> name board on the arena wall no longer has the stone lines drawn across it, and the Forge chimney no longer has roof tile lines across it.',
    'The path from the <b>Mine</b> door now joins the main road (it stopped one step short).',
    'One stray dirt tile inside the stone plaza (beside the Tool Shop road) is now a plaza square.',
  ] },
  { v: '0.58.1', date: '23 Dec 2026', title: 'Pop-up OK button always on screen', items: [
    'Tall pop-ups such as the "What\'s new" note now scroll inside the screen and keep their <b>OK</b> button in view, on PC and phone.',
  ] },
  { v: '0.58.0', date: '23 Dec 2026', notice: true, title: 'Villagers walk the streets', items: [
    '<b>Nine villagers now live in your village:</b> Granny Umi, Daigo the Cook, Smith Tetsu, Herbalist Sora, Nurse Kaede, Merchant Mei, Hunter Ryo, Little Kenta and Guard Goro. They wander near their own buildings and chat as you pass.',
    '<b>Tap a villager</b> to hear what they say, and press <b>Take me there</b> to be walked to the building they talk about.',
  ] },
  { v: '0.57.0', date: '23 Dec 2026', notice: true, title: 'The Endless Tower', items: [
    '<b>🗼 Endless Tower</b> in the Arena (Genin and up): climb floor after floor, one tougher foe each time, with XP, ryo and materials for every new floor. Every 10th floor a Guardian waits with triple XP and four times the ryo.',
    'Lose a fight and you keep your best floor. A <b>Top climbers board</b> shows who has climbed highest.',
  ] },
  { v: '0.56.0', date: '23 Dec 2026', notice: true, title: 'Daily bounties are now Wanted Posters', items: [
    '<b>Wanted Posters:</b> the three daily bounty missions at the top of the Mission Board are now posters for named rogue ninjas. Beat a rogue to collect <b>triple ryo</b>, once per poster. The posters change every midnight (London time) and the rogue is stamped CAUGHT when you win.',
  ] },
  { v: '0.55.0', date: '23 Dec 2026', notice: true, title: 'Two jutsu for every Genin, whatever your element', items: [
    '<b>Chakra Palm</b> (close range) and <b>Chakra Shot</b> (long range): plain chakra attacks with no element, so every Genin, Chunin and Jonin can learn them. Find them in your jutsu list.',
  ] },
  { v: '0.54.0', date: '23 Dec 2026', title: 'Sleep heals you faster, village paths tidied', items: [
    '<b>Sleeping in a home now refills your health faster too</b>, by the same amount as your energy (a bigger home means faster). Before, only energy sped up.',
    '<b>Village paths:</b> the Arena, Hospital, Ramen Shop and Auction House doors now have a path that joins the main road. Before, their paths ran into the forest and stopped.',
    '<b>The ARENA sign</b> now hangs clear above the gate instead of touching it.',
  ] },
  { v: '0.53.0', date: '22 Dec 2026', notice: true, title: 'Summoning contracts in three tiers', items: [
    '<b>Every summoning animal now has its own 3-part quest line</b> on the World Map: Hound, Boar, Serpent and Cat. Tier 1 opens at level 15, tier 2 at level 30, and tier 3, the strongest and hardest, is for level 50+ Jonin.',
    '<b>Library:</b> you can only sign a tier\'s contract after winning that tier\'s quest. Tier 2 and 3 bring bigger beasts (Ember Hound, Ironhide Boar, Venom Serpent, Dusk Panther, and the Storm Hound, Titan Boar, Coiled Wyrm and Moonfang Tiger) that hit harder and stay 5 or 6 turns.',
    '<b>Much easier first step:</b> the level 15 trials are clearly weaker than the old Summoning Trials serpent that was too strong at Chunin 19. If you already finished the old trials you can still sign all four tier 1 contracts.',
    '<b>The old Summoning Trials</b> are now "The Elder of Beasts", a lair for level 50 Jonin.',
  ] },
  { v: '0.52.1', date: '22 Dec 2026', title: 'Fight screen fixes on phones, loadout item names', items: [
    '<b>Loadout:</b> item names are no longer cut off, so you can read how many you have stored (for example "20 stored, a fight takes 10").',
    '<b>Fight screen on phones:</b> the run-away button at the end of the button row was cut off at the screen edge. It now fits.',
  ] },
  { v: '0.52.0', date: '22 Dec 2026', title: 'Shorter Substitution hop, fewer stun chains', items: [
    '<b>Substitution and Phantom Double:</b> you now reappear just one step away instead of up to three, so you stay near the fight.',
    "<b>Stuns:</b> after you are stunned you now cannot be stunned again for your next two turns (it used to be one), so you can no longer be frozen back to back.",
  ] },
  { v: '0.51.2', date: '22 Dec 2026', title: 'Keep more crafted items', items: [
    '<b>Forge:</b> you can now keep up to 99 of each item you make, even though a fight only takes 10 of each kind. The loadout screen shows how many you have stored.',
  ] },
  { v: '0.51.1', date: '22 Dec 2026', title: "Smith's Order wording, pouch note", items: [
    "<b>Forge:</b> the Smith's Order now comes with a short story line (three different ones, changing day by day). When your pouch already holds too many of an item to make another batch, the Forge now says so instead of just greying out the button.",
  ] },
  { v: '0.51.0', date: '22 Dec 2026', title: 'Feather Darts and Resin Salve', items: [
    '<b>Forge:</b> two new things to make, from Chunin up. <b>Feather Dart</b> (4 light throwing darts from Raven Feathers and iron ore) and <b>Resin Salve</b> (heals a quarter of your health and cures burning, poison and other troubles, made from Spirit Resin and herbs). Both are Forge-only and cannot be bought in shops.',
  ] },
  { v: '0.50.1', date: '22 Dec 2026', title: 'Fight screen: no tip box, fits on iPhone', items: [
    '<b>Fight screen:</b> the tip box is gone for everyone. On upright phones the buttons (Guard, Focus, scrolls, items, End turn) now sit in neat rows instead of running off the right edge, and the jutsu list gets the space the tips used to take.',
  ] },
  { v: '0.50.0', date: '22 Dec 2026', title: 'Three new materials', items: [
    '<b>Crafting:</b> new materials to gather: Spirit Resin (new Spirit Grove in the Herb Garden, Chunin and above), Raven Feather (sometimes found at the Forest Edge) and Deep Pearl (sometimes found in the Chakra Caverns). They show in your bag and the Handbook. Recipes that use them come next.',
  ] },
  { v: '0.49.2', date: '21 Dec 2026', title: 'Cleaner fight screen', items: [
    '<b>Fight screen:</b> the yellow "Goal" tip is gone, and once you are a Chunin the tips box is smaller so the jutsu list has more room.',
  ] },
  { v: '0.49.1', date: '21 Dec 2026', title: 'Fight screen fits on big PC windows', items: [
    '<b>⚔️ Fight screen on PC:</b> the row of buttons under the jutsu list (Guard, Focus, items, End turn) now wraps instead of running off the right edge, and the hint box is shorter so the jutsu list gets more room.',
  ] },
  { v: '0.49.0', date: '21 Dec 2026', notice: true, title: 'Winter festival: double XP and double ryo for everyone', items: [
    '<b>❄️⚡ Festival bonus for every rank:</b> from 24 December to 1 January, Academy students, Genin, Chunin and Jonin all earn <b>double XP and double ryo</b> from missions, lessons, quests and boss fights, double XP from training, and double crafting XP from mining, forging and crafting. The Smith\'s daily order pays double too.',
    '<b>Festival chip for everyone:</b> the ⚡ chip under the village name now shows for every rank during the festival, with a countdown. Tap it for details.',
  ] },
  { v: '0.48.2', date: '21 Dec 2026', title: 'Mining and training fixed', items: [
    '<b>⛏️ Mining and 💪 training:</b> fixed an error ("null is not an object") that stopped mining trips and stat training from working on some phones.',
  ] },
  { v: '0.48.1', date: '20 Dec 2026', title: 'A village that moves', items: [
    '<b>🍃 Village life:</b> trees sway in the breeze, lantern glow flickers, the fountain sparkles and the smithy chimney puffs smoke.',
    '<b>🥷 Livelier ninjas:</b> ninjas breathe while standing still and bounce a little as they walk.',
  ] },
  { v: '0.48.0', date: '20 Dec 2026', title: 'Livelier fights', items: [
    '<b>💥 Hits you can feel:</b> every hit now throws sparks and an impact ring in the jutsu colour, bigger on crits, and the ninja who is hit is shoved back and settles.',
    '<b>⚔️ Melee strikes:</b> ninjas step back to wind up, then lunge, with a slash arc where the strike lands.',
    '<b>🔥 Jutsu trails:</b> spells leave fire embers, water drops, wind streaks, earth chips or lightning zig-zags behind them.',
  ] },
  { v: '0.47.12', date: '20 Dec 2026', title: 'Shop front fixes', items: [
    '<b>🔧 Shop fronts:</b> removed speckle from shop signs, and the plank marks that showed through the door curtain.',
  ] },
  { v: '0.47.11', date: '20 Dec 2026', title: 'Building art fixes', items: [
    '<b>🔧 Shop fronts:</b> fixed stray marks on the Ramen shop sign, curtain and walls; detail is now only painted on the wall or wood it belongs to.',
  ] },
  { v: '0.47.10', date: '20 Dec 2026', title: 'Hand-painted village buildings', items: [
    '<b>🎨 Redrawn buildings:</b> every building now has individually shaded roof tiles with curved lips, wood-grain posts, plaster texture, finer paper-window lattices, plank doors with hinges and handles, curtain folds, mortared foundations and detailed arena walls.',
  ] },
  { v: '0.47.9', date: '20 Dec 2026', title: 'Textured village buildings and trees', items: [
    '<b>🎨 Textured scenery:</b> village buildings, roofs, trees and rocks gain fine grain (plaster speckle, leaf and tile texture) at twice the detail.',
  ] },
  { v: '0.47.8', date: '20 Dec 2026', title: 'Hand-painted bosses and summons', items: [
    '<b>🎨 Redrawn bosses:</b> robed bosses and enemies (cultists, witches, the Mist Reaper, the Eclipse Sage, Santa Claws), puppets, golems, shades, wraiths and the giant serpent Venomfang now have robe folds, glowing motes, joints, cracks and scales at twice the detail. Summoned beasts use the new animal art.',
  ] },
  { v: '0.47.7', date: '20 Dec 2026', title: 'Hand-painted animals', items: [
    '<b>🎨 Redrawn beasts:</b> cats, boars, wolves and snakes now have fur, scales, eye shine, whiskers and claw highlights at twice the detail.',
  ] },
  { v: '0.47.6', date: '20 Dec 2026', title: 'Hand-painted masks and helmets', items: [
    '<b>🎨 Redrawn headgear:</b> forehead protectors, helmets, hoods, ANBU masks, oni masks and cloth masks are repainted at twice the detail, with shine, shading and deeper eye holes.',
  ] },
  { v: '0.47.5', date: '20 Dec 2026', title: 'Hand-painted armour', items: [
    '<b>🎨 Redrawn armour:</b> chest armour, vests, bracers and leg guards now have bright edges, rivets, gloss streaks and dark undersides at twice the detail.',
  ] },
  { v: '0.47.4', date: '20 Dec 2026', title: 'Hand-painted ninja faces and clothes', items: [
    '<b>🎨 Redrawn ninjas:</b> ninja faces, hair, clothes folds, belts and sandals are repainted by hand at twice the detail (eyes with lashes and sparkle, hair strands, cloth creases). Gear and masks still use the older detail for now.',
  ] },
  { v: '0.47.3', date: '20 Dec 2026', title: 'Hand-painted fight arena tiles', items: [
    '<b>🎨 New arena tiles:</b> fight arena tiles are repainted by hand at twice the detail: raised, bevelled stones lit from the top-left, wind ripples in the sand, tufts of grass with tiny flowers, wood grain on dojo floors and cracks in stone. Add ?art=1 to the address to see the old look.',
  ] },
  { v: '0.47.2', date: '20 Dec 2026', title: 'Sharper graphics: icons, map and backdrops', items: [
    '<b>🎨 Sharper icons and maps:</b> item icons, the small pixel icons, the world map, the title backdrop and the war field are drawn at twice the detail. This finishes the sharper-graphics upgrade across the game. Add ?art=1 to the address to see the old look.',
  ] },
  { v: '0.47.1', date: '20 Dec 2026', title: 'Fighting Book, yellow walk hexes, weaker sparring partners', items: [
    '<b>📖 Fighting Book:</b> a flip-through book at the Academy (and behind the ? button in every fight) explains the goal, AP, moving, attacking, chakra, elements, cover and status icons. Before each sparring lesson it recaps just the pages that lesson needs.',
    '<b>🟡 Clearer moving:</b> hexes you can walk to now glow yellow instead of blue, so they are not mistaken for the blue water, which now says it costs 2 AP.',
    '<b>🥋 Weaker partners:</b> sparring partners in Lessons 1 to 4 are weaker still, and Lesson 5 is only slightly easier than an average ninja.',
  ] },
  { v: '0.47.0', date: '20 Dec 2026', title: 'Easier Academy and a fight coach for new ninjas', notice: true, items: [
    '<b>🥋 Easier Academy:</b> the sparring partners in Lessons 2 to 5 are weaker, and the first Academy and Genin missions are gentler, so a new ninja should win almost every time.',
    '<b>💡 Fight coach:</b> in your first fights a small yellow card tells you the one next thing to do (walk closer, attack, end your turn, use Focus) and how your element matches up. Press Got it to hide it.',
    '<b>❓ How fighting works:</b> a new ? button in every fight opens a short guide to the goal, AP, moving, attacking, chakra, elements and status icons.',
  ] },
  { v: '0.46.3', date: '20 Dec 2026', title: 'Sharper graphics, stage 4: village ground', items: [
    '<b>🎨 Sharper village ground:</b> grass, paths, paving stones and water in the village have finer grain, blades and edge highlights. Add ?art=1 to the address to see the old look.',
  ] },
  { v: '0.46.2', date: '20 Dec 2026', title: 'Sharper graphics, stage 3: village buildings, trees and rocks', items: [
    '<b>🎨 Sharper village:</b> buildings, trees, lamps, signs and fight-arena rocks are drawn at twice the detail with smoother outlines. Add ?art=1 to the address to see the old look.',
  ] },
  { v: '0.46.1', date: '20 Dec 2026', title: 'Sharper graphics, stage 2: ninjas and animals', items: [
    '<b>🎨 Sharper characters:</b> every ninja, enemy, animal and boss is now drawn at twice the detail, with smoother outlines and a soft light on the lit edge. Gear and hair colours work as before. Add ?art=1 to the address to see the old look.',
  ] },
  { v: '0.46.0', date: '20 Dec 2026', title: 'Sharper graphics, stage 1: the fight arena', items: [
    '<b>🎨 Sharper arena:</b> the fight arena ground is drawn at twice the detail: softer tile edges, finer sand grain, pebbles, denser grass blades and finer water ripples. The first of seven steps to sharpen the whole game. Add ?art=1 to the address to see the old look.',
  ] },
  { v: '0.45.0', date: '20 Dec 2026', notice: true, title: 'Fairer missions and new jutsu', items: [
    '<b>🗡 Fairer missions:</b> the toughest Genin and Chunin mission enemies hit softer and tire sooner, and Jonin missions are tuned to be a fair challenge.',
    '<b>🥋 Eight new Chunin jutsu:</b> Rising Dragon Kick and Twin Palm Strike (taijutsu), Kunai Rain and Poison Needles (bukijutsu), Mirror Maze and Sleeping Mist (genjutsu). Fire ninjutsu get <b>Flame Burst</b>, an area fireball, and <b>Chakra Pulse</b>, a no-element blast any Chunin can learn.',
    '<b>🌀 New Jonin jutsu:</b> every A-tier and S-tier bloodline gets a second Jonin jutsu (Bloom of Life, Glacial Spear, Magma Fist, Eye of the Storm, Blade Storm, Dragon Breath, Dimension Slash).',
  ] },
  { v: '0.44.12', date: '20 Dec 2026', title: 'Search and AI description files', items: [
    '<b>🔎 Site description:</b> added an llms.txt file and refreshed the sitemap so search engines and AI assistants can read what Shinobi Realms is.',
  ] },
  { v: '0.44.11', date: '19 Dec 2026', title: 'War field no longer zooms on iPhone', items: [
    '<b>⚔️ War field:</b> quick taps and pinches no longer zoom the war field in on iPhone, so the whole field and its top bar stay on screen.',
  ] },
  { v: '0.44.10', date: '19 Dec 2026', title: 'Screens tidied across phones, tablets and PCs', items: [
    '<b>⚔️ War field:</b> on iPhone, taps now send you where you tapped, and on big PC screens the whole field is shown.',
    '<b>📱 Menu:</b> on a phone held sideways, the menu scrolls so Sleep and Sign out can be reached.',
    '<b>👆 Buttons:</b> Close and other small buttons are a proper touch size on phones and tablets.',
    '<b>🗺️ World map:</b> the picture keeps its true shape on wide screens.',
  ] },
  { v: '0.44.9', date: '19 Dec 2026', title: 'Fight board fits every screen shape', items: [
    '<b>📐 Square and tablet windows:</b> the fight board keeps its true shape on squarish windows and tablets, so the pictures and the tap areas always line up.',
    '<b>🔄 Turning the phone:</b> the board now fits the screen when you turn the phone sideways mid-fight.',
  ] },
  { v: '0.44.8', date: '19 Dec 2026', title: 'Fight board taps: last rough edges', items: [
    '<b>📱 Tiles beside an enemy:</b> you can now walk onto the tiles right next to an enemy by tapping their middle; the taller tap area over an enemy only counts while you are aiming a jutsu at it.',
    '<b>🖥️ Resizing:</b> turning the phone or resizing the window can no longer leave the tap layer out of line with the board.',
    '<b>🏆 Result pop-up:</b> its buttons always work, even where it covers the board.',
  ] },
  { v: '0.44.7', date: '19 Dec 2026', title: 'Fight board taps rebuilt', items: [
    '<b>📱 Tapping tiles:</b> the fight board\'s touch handling is rebuilt from scratch, so on iPhone a tap lands on exactly the tile under your finger, grass and water included. The picture is unchanged.',
  ] },
  { v: '0.44.6', date: '19 Dec 2026', title: 'Taps land on the right tile on iPhone', items: [
    '<b>📱 Fight taps:</b> on iPhone, a tap on the fight board could land on a different tile than the one you touched (it moved you or nothing happened on some tiles). Taps now hit the tile under your finger.',
  ] },
  { v: '0.44.5', date: '19 Dec 2026', title: 'Fight screen check mode', items: [
    '<b>🔧 Screen check:</b> with ?diag=1 on the address, the fight board now shows what each touch did, to help track down a phone-only problem.',
  ] },
  { v: '0.44.4', date: '19 Dec 2026', title: 'Grass and water tiles work on iPhone', items: [
    '<b>📱 Tall grass and shallow water:</b> on iPhone, tapping a grass or water tile now moves you there on the first tap, like any other tile.',
  ] },
  { v: '0.44.3', date: '19 Dec 2026', title: 'No accidental steps in a fight', items: [
    '<b>👆 Misclicks:</b> while a jutsu or item is picked, tapping an empty hex no longer walks you there. Tap the jutsu again to put it away, then move.',
  ] },
  { v: '0.44.2', date: '19 Dec 2026', title: 'Bigger fight board on phones', items: [
    '<b>📱 Bigger fight board:</b> on a phone held upright, the hexes and the fighters are drawn about 20% bigger.',
    '<b>📱 Everything on one screen:</b> the board, both fighters, the hint and your buttons stay in view; only the list of jutsu scrolls.',
  ] },
  { v: '0.44.1', date: '19 Dec 2026', title: 'Fights are easier to play on a phone', items: [
    '<b>📱 Hitting the enemy:</b> a big red <b>Strike</b> button now pops up on the board whenever your picked jutsu can reach an enemy, and the enemy gets a flashing ring. You can also tap the enemy\'s name card, or anywhere on the fighter, to attack.',
    '<b>📱 Phone layout:</b> a tighter fight screen, with End turn always in reach at the bottom.',
  ] },
  { v: '0.44.0', date: '19 Dec 2026', title: 'New Jonin jutsu for Beast, Crystal, Shadow and Bone', items: [
    '<b>🧬 B-tier bloodlines grow up:</b> Beast, Crystal, Shadow and Bone Blood each get another Jonin jutsu: <b>Pack Hunt</b> (leap in, strike twice, may mark), <b>Prism Burst</b> (a crystal blast that may weaken everyone hit), <b>Umbral Strike</b> (slip through shadows and strike) and <b>Bone Fortress</b> (heal a little and take less damage).',
    '<b>🥋 Academy:</b> a little smoother going through the sparring lessons.',
  ] },
  { v: '0.43.2', date: '19 Dec 2026', title: 'Springy scrolling back, tidier trial box', items: [
    '<b>📱 Springy stretch:</b> the normal iPhone stretch at the very top and bottom of the page is back.',
    '<b>🎟️ Trial box:</b> on phones it is now a short single line that no longer gets cut off or overlaps the Next step card.',
    '<b>📱 Top bar:</b> a little more room from the screen edge.',
  ] },
  { v: '0.43.1', date: '19 Dec 2026', title: 'Steadier screens on phones and tablets', items: [
    '<b>📱 Steadier pages:</b> screens use the phone\'s small screen height, and the animated background no longer redraws when the address bar slides.',
    '<b>🔄 Turning the phone:</b> the village now resizes properly after you rotate the phone.',
    '<b>👆 Bigger colour boxes:</b> the colour pickers when creating your ninja are now easy to tap.',
    '<b>📲 Add to Home Screen:</b> on iPhone you can now add the game to your Home Screen and play full screen, with a small hint on the sign-in page.',
  ] },
  { v: '0.43.0', date: '18 Dec 2026', title: 'Tidier game menu', items: [
    '<b>☰ Menu:</b> far fewer buttons. Equipment, jutsu loadout and My Home now sit under <b>🥷 My Ninja</b> (My profile first); <b>🤝 Invite friends</b> stays on the main menu; Sensei, Clan and Discord sit under <b>👥 Community</b>; Sound, Account settings and Sign out sit under <b>⚙️ Settings</b>. Privacy and Terms links are in Account settings and on the front page.',
  ] },
  { v: '0.42.8', date: '18 Dec 2026', title: 'Trial box no longer covers menus', items: [
    '<b>📱 Free-trial box:</b> the yellow "Free trial / Save your ninja" box is now smaller and stays underneath the chat, menu and pop-up messages instead of covering them.',
  ] },
  { v: '0.42.7', date: '18 Dec 2026', title: 'iPhone zoom fix and a screen-check tool', items: [
    '<b>📱 No zoom from chat:</b> tapping the chat box or a pop-up text box on a phone no longer makes Safari zoom the page in.',
    '<b>📱 Scrolling:</b> profile and look-editor screens can no longer get stuck unscrollable after leaving the village.',
  ] },
  { v: '0.42.6', date: '18 Dec 2026', title: 'iPhone scrolling, second try', items: [
    '<b>📱 Scrolling:</b> long screens such as Create your Ninja should now scroll smoothly on iPhone Safari instead of bouncing back.',
  ] },
  { v: '0.42.5', date: '18 Dec 2026', title: 'iPhone scrolling fixed', items: [
    '<b>📱 Scrolling:</b> pages scroll normally again on iPhone Safari instead of bouncing back.',
  ] },
  { v: '0.42.4', date: '18 Dec 2026', title: 'Create-your-ninja screen fits iPhones', items: [
    '<b>📱 iPhone fit:</b> the Create your Ninja screen (and every other full-screen page) can no longer be wider than the phone, so it no longer runs off the right edge or looks zoomed in.',
  ] },
  { v: '0.42.3', date: '18 Dec 2026', title: 'Less zoomed in on iPhones', items: [
    '<b>📱 iPhone view:</b> the village now shows more of the map on phones, and the on-screen boxes are a little smaller, so you see more of the game.',
    '<b>📱 No more stuck zoom:</b> tapping a text box no longer makes Safari zoom the page in, and double-tapping no longer zooms.',
  ] },
  { v: '0.42.2', date: '18 Dec 2026', title: 'Easy missions pay full XP again', items: [
    '<b>📜 Farming allowed:</b> missions against weaker foes pay full XP and ryo, so you can repeat your favourite mission to level up.',
  ] },
  { v: '0.42.1', date: '18 Dec 2026', title: 'World map walking stays on the roads', items: [
    '<b>🗺️ Better walking:</b> your ninja now follows the curve of the roads exactly, and if you tap a new place while walking he turns around smoothly instead of jumping.',
  ] },
  { v: '0.42.0', date: '18 Dec 2026', notice: true, title: 'Walk the world map, six new missions, sensei bonuses', items: [
    '<b>🗺️ Walk the map:</b> your ninja now walks along the roads of the world map to the place you tap. On a PC, the arrow keys (or WASD) hop to the next place and E opens it.',
    '<b>📜 Six new missions:</b> three more Genin missions (levels 6 to 10) and three more Jonin missions (levels 40 to 56), so the middle of the game has more to do.',
    '<b>💰 Genin pay:</b> Genin missions pay about 30% more ryo.',
    '<b>🎓 Sensei bonus:</b> a Genin with a sensei earns +10% XP on missions, and the sensei earns 25 ryo for each win.',
  ] },
  { v: '0.41.2', date: '17 Dec 2026', title: 'Privacy and Terms in the game menu, full jutsu names on phones', items: [
    '<b>📱 Jutsu names:</b> long jutsu names in the loadout screen are no longer cut off on phones.',
    '<b>🔒 Privacy and Terms:</b> both pages now have a link in the ☰ Menu and in Account settings, so you can read them without signing out.',
    '<b>📱 Phone:</b> the Enter button for a building now sits a little higher, clear of the event badge.',
  ] },
  { v: '0.41.0', date: '17 Dec 2026', title: 'Smarter starting jutsu picks and a bounty counter fix', items: [
    '<b>🎒 Better default jutsu:</b> if you have not chosen your own set, the game now brings the jutsu you have trained most first. New Genin used to be sent out without their trained Ember Shot-style jutsu and lost their first rank-up mission.',
    '<b>🎯 Bounty counter:</b> the Mission Board no longer shows impossible counts like 6/3 done after you level up during the day.',
  ] },
  { v: '0.40.0', date: '17 Dec 2026', notice: true, title: 'Jonin jutsu for the common bloodlines, plus safety and readability fixes', items: [
    '<b>🧬 Common bloodlines grow up:</b> Swift Blood, Keen Eye, Hardy Blood and Spirit Blood now get a third jutsu when you become a Jonin: <b>Afterimage Rush</b> (blur across the field and strike), <b>Dead Aim</b> (a never-miss long throw that may mark), <b>Mountain Stance</b> (heal, tougher and stronger for a turn) and <b>Spirit Wave</b> (an area wave that may weaken). Each wins 44-55% of mirrored duels.',
    '<b>⚔️ War battlefields:</b> only the two villages at war can chat on a war battlefield.',
    '<b>👁 Easier to read:</b> deeper colours for tabs, village names, mission grades and orange buttons.',
    '<b>📜 Legal pages:</b> clearer privacy and terms pages (age, clans and invites data, ending accounts).',
  ] },
  { v: '0.39.0', date: '17 Dec 2026', notice: true, title: 'Sensei and students, eight new Jonin jutsu and two more tonics', items: [
    '<b>🎓 Sensei and students:</b> a Jonin can now teach up to 3 Genin (Menu → 🎓 Sensei). A Genin asks a Jonin by name. Each day the student takes a lesson for bonus XP and the sensei earns 300 ryo. When the student becomes a Chunin they graduate: the student gets 1,000 ryo and the sensei 4,000 ryo, plus new badges.',
    '<b>🥷 Eight new Jonin jutsu</b>, learned automatically when you become a Jonin: <b>Falling Star Kick</b> (taijutsu, leap and crash down), <b>Shadow Shuriken</b> (bukijutsu, two crit-prone stars that may mark), <b>Soul Wither</b> (genjutsu, drains health) and one more for each element: <b>Crimson Lotus</b> (fire), <b>Gale Barrage</b> (wind), <b>Quake Fist</b> (earth), <b>Water Dragon</b> (water) and <b>Lightning Blade</b> (lightning, melee only).',
    '<b>🥤 Two more tonics at the Forge</b> (Chunin and up): <b>Swift Tonic</b> (+2 AP on your next turn) and <b>Mending Brew</b> (heals 6% of your health each turn for 3 turns). They are made from herbs, blossoms and hide, and take one of your three item slots.',
    '<b>⚖️ Balanced:</b> each one wins about half of mirrored duels against an ordinary Jonin pick, and none can stun.',
  ] },
  { v: '0.38.0', date: '16 Dec 2026', title: 'Stats window and connection message fixes, plus rank-up missions', items: [
    '<b>🎖 Rank-up missions:</b> every promotion now brings a brand-new mission the moment you get it: A Genin\'s First Orders (level 5), The Chunin\'s Vest (level 15) and The Jonin\'s Burden (level 30), each with a bigger reward than the missions around it.',
    '<b>🛠 Stats window:</b> a wooden bar no longer slides across the Intelligence row, and the window stops rebuilding itself every few seconds.',
    '<b>📡 Village chat:</b> "Connection lost / Reconnected" notes now only appear after a real drop of 20 seconds or more, once per drop. A flaky connection also retries more gently.',
  ] },
  { v: '0.37.0', date: '16 Dec 2026', notice: true, title: 'Boss blasts, Smith\'s Orders and three more badges', items: [
    '<b>💥 Boss blast:</b> the big Jonin raid bosses (level 30 and up) now wind up for a turn, then hit the whole team for 9% of everyone\'s health. <b>Guard</b>, a shield or a heal softens it, so a balanced team (a tank, a healer and a damage dealer) now clearly does better than three attackers.',
    '<b>🧰 Steadier windows:</b> the Santa Claws, Hospital and Ramen Shop windows no longer jump, flicker or swallow button taps while their countdowns tick.',
    '<b>📜 Smith\'s Order:</b> every day the Forge asks for one item you can make. Hand it in from the Forge\'s Items tab for ryo and crafting XP, once a day.',
    '<b>🏅 Three more badges:</b> 🌋 Thousand Victories (win 1,000 fights, 8,000 ryo), 🏟️ Arena Veteran (win 100 duels, 4,000 ryo) and 🦁 Beast Hunter (beat five different lair bosses, 3,000 ryo).',
  ] },
  { v: '0.36.0', date: '16 Dec 2026', notice: true, title: 'Five new element jutsu and an easier game to use', items: [
    '<b>🔥 Five new element jutsu:</b> <b>Fire Blossoms</b> (fire, Chunin: three small fireballs), <b>Wind Scythe</b> (wind, Genin: a high-crit blade), <b>Rock Spear</b> (earth, Chunin: may break armour), <b>Rain Spear</b> (water, Genin: long range) and <b>Thunder Palm</b> (lightning, Chunin: may weaken). You learn them automatically at the rank.',
    '<b>🎓 Exam reminder:</b> when a Genin reaches level 15 the guide now says clearly to take the Chunin Exam at the Academy.',
    '<b>♿ Easier to use:</b> a clear gold ring shows which button the keyboard has selected, screen readers get names for pictures and pop-ups, and players whose device asks for less motion see fewer animations.',
    '<b>📖 Handbook:</b> now covers Arena seasons, the clan ranking, tonics and Battle Cry.',
  ] },
  { v: '0.35.0', date: '16 Dec 2026', notice: true, title: 'Arena seasons, more badges, stronger chat filter', items: [
    '<b>🏟️ Arena seasons:</b> every month is a season. The top 10 of each rank win ryo when it ends (1st 20,000, 2nd 12,000, 3rd 8,000, 4th to 10th 3,000; Chunin win double, Jonin four times), and the winner of each rank gets an <b>Arena Champion</b> title.',
    '<b>🏅 Four more badges:</b> Jutsu Master (a jutsu at level 10), Summon Master (a summon at level 8), Fully Forged (a whole crafted armour set) and Stormbound (the whole Storm-Forged set).',
    '<b>💬 Stronger chat filter:</b> rude words are now caught even when letters are swapped for numbers and symbols, or spaced out one by one.',
  ] },
  { v: '0.34.0', date: '16 Dec 2026', notice: true, title: 'Clan ranking, Battle Cry and crafted tonics', items: [
    '<b>🏆 Clan ranking:</b> a new Ranking tab in your clan shows the top clans this week and last week, scored by fights their members win. The top 3 of each week win 6,000, 4,000 and 2,000 ryo for their clan bank.',
    '<b>📣 Battle Cry</b> (Chunin taijutsu): you or a teammate up to 3 hexes away deal 30% more damage for 2 turns. The damage role\'s partner for tanks (Provoke) and healers (Mending Light) in boss raids.',
    '<b>🧃 Tonics</b>, crafted at the Forge: Tonic of Might (+30% damage, 2 turns, Chunin), Iron Skin Tonic (much less damage taken, 1 turn, Chunin) and Eagle Eye Tonic (better aim and crits, 3 turns, Jonin).',
  ] },
  { v: '0.33.0', date: '16 Dec 2026', notice: false, title: 'Seven new achievements', items: [
    '<b>New badges with ryo prizes:</b> 🏠 Home Sweet Home (buy a home), 🏰 Palace Dweller (own the Palace, 20,000 ryo), 🛡️ Clan Member, 👑 Clan Founder, 🧬 Awakened (a bloodline), 💎 Chosen Blood (an S-tier bloodline) and 🌩️ Legend Forged (own Stormbrand). If you already qualify, you get them the next time the game checks.',
  ] },
  { v: '0.32.0', date: '16 Dec 2026', notice: true, title: 'Seven new jutsu', items: [
    '<b>👊 Taijutsu:</b> <b>Low Kick</b> (Academy, may slow) and <b>Crushing Heel</b> (Chunin, may break armour).',
    '<b>🗡️ Bukijutsu:</b> <b>Smoke Bomb</b> (Genin, an area that may confuse) and <b>Wire Snare</b> (Chunin, may pin their feet).',
    '<b>👁️ Genjutsu:</b> <b>Phantom Double</b> (Genin, a decoy takes the next hit), <b>Dream Drain</b> (Chunin, heals you as you hit) and <b>Hell Viewing</b> (Jonin, weakens and may seal chakra).',
    'You learn them automatically when you reach the rank. Pick them in ☰ Menu → 🎒 My jutsu loadout.',
  ] },
  { v: '0.31.1', date: '15 Dec 2026', notice: false, title: 'Element balance, high levels', items: [
    'At high levels Water was winning far too many duels and Wind far too few. <b>Water Barrier</b> now soaks 7% of your health (was 18%), <b>Tempest</b> hits much harder and costs 3 AP, and <b>Vacuum Shot</b> and <b>Water Prison</b> hit harder. <b>Stone Fist</b>, <b>Mud Swamp</b> and <b>Static Field</b> were eased back a little.',
  ] },
  { v: '0.31.0', date: '15 Dec 2026', notice: true, title: 'Fairer elements in duels', items: [
    'Wind and Lightning were winning far more early duels than Fire and Earth. To even it out: <b>Tailwind</b> now gives +2 AP on your next turn only, <b>Thunder Cloak</b> gives accuracy and crits but no extra AP, <b>Chain Bolt</b> hits harder but only rarely stuns, and <b>Vacuum Shot</b> breaks armour less often.',
    'Fire and Earth got a lift: <b>Ember Shot</b>, <b>Flame Wall</b>, <b>Stone Fist</b> and <b>Mud Swamp</b> hit harder, and <b>Blazing Spirit</b> and <b>Rock Armour</b> last 4 turns instead of 3.',
  ] },
  { v: '0.30.2', date: '15 Dec 2026', notice: false, title: 'Music off by default', items: [
    'Music is now off until better tracks arrive. Sound effects stay on. You can switch music on in ☰ Menu → 🔊 Sound.',
  ] },
  { v: '0.30.1', date: '15 Dec 2026', notice: false, title: 'Calmer music', items: [
    'The music is now slow and tranquil: plucked koto notes, a breathy bamboo flute and a soft low drone in the village, with a quiet taiko drum added in fights.',
  ] },
  { v: '0.30.0', date: '15 Dec 2026', notice: true, title: 'Sound and music', items: [
    '<b>🔊 Sound and music!</b> Hits, critical hits, misses, heals, jutsu by style, knockouts, victory and defeat jingles, button clicks, and a calm tune in the village that turns into a faster beat in fights. Turn sound effects and music on or off and change the volume in ☰ Menu → 🔊 Sound.',
  ] },
  { v: '0.29.1', date: '15 Dec 2026', notice: false, title: 'Front page fits big screens', items: [
    'The front page now grows on full HD and ultrawide monitors instead of sitting small in the middle. Phones, tablets and normal laptop windows are unchanged.',
  ] },
  { v: '0.29.0', date: '15 Dec 2026', notice: false, title: 'The game fits big screens', items: [
    'On big PC screens (full HD, ultrawide and above) the menus, buttons, chat, guide and text now grow with the screen instead of staying tiny, and fights use the whole width. Phones, tablets and normal laptop windows look exactly as before.',
  ] },
  { v: '0.28.3', date: '15 Dec 2026', notice: false, title: 'Delete my account moved', items: [
    '"Delete my account" is no longer on the main menu. It now lives under <b>⚙️ Account settings</b>, so it is harder to tap by mistake. It still asks you to type your ninja\'s name first.',
  ] },
  { v: '0.28.2', date: '15 Dec 2026', notice: false, title: 'A clear knockout', items: [
    'At the end of a fight the beaten ninja no longer just flickers: they tip over, turn grey and lie on the ground with stars circling, under a big <b>K.O.!</b>, before the result appears.',
  ] },
  { v: '0.28.1', date: '15 Dec 2026', notice: false, title: 'Element circle confirmed', items: [
    'The element circle stays Fire beats Wind, Wind beats Lightning, Lightning beats Earth, Earth beats Water, Water beats Fire. Nothing changes for players.',
  ] },
  { v: '0.27.5', date: '15 Dec 2026', notice: false, title: 'The Hospital now heals lost health', items: [
    'Fixed: after losing a fight that does not injure you (a lesson, an exam or the free-trial fights) the Hospital said you were in good health even though your health was low. The Hospital now shows your health bar and can heal you to full whenever you are hurt, for a small fee (the price grows with how much health is missing).',
  ] },
  { v: '0.27.4', date: '14 Dec 2026', notice: false, title: 'No more endless duels', items: [
    'High-level duels can no longer drag on for ever: armour now soaks up at most 80% of a hit, and after round 25 every hit grows 6% stronger each round, so a duel always ends.',
  ] },
  { v: '0.27.3', date: '13 Dec 2026', notice: false, title: 'Snow and Santa Claws start early', items: [
    'The snow and the Santa Claws quest are open now, <b>until 6 January</b>, instead of waiting for 20 December. The daily gifts and double XP festival days are still 24 December to 1 January.',
  ] },
  { v: '0.27.2', date: '13 Dec 2026', notice: false, title: 'Saved loadouts follow your account', items: [
    'Your 3 saved jutsu loadouts are now kept on your <b>account</b>, so they are there on every phone, tablet or computer you log in from. Loadouts you saved before are moved over automatically.',
  ] },
  { v: '0.27.1', date: '13 Dec 2026', notice: false, title: 'Edit your jutsu loadout any time', items: [
    '<b>🎒 My jutsu loadout</b> is now in ☰ Menu: choose which jutsu and items you bring into fights without waiting for a battle, and save up to 3 loadouts to swap between.',
  ] },
  { v: '0.27.0', date: '13 Dec 2026', notice: true, title: 'Homes refill your energy, sleep at home, teas retire', items: [
    '<b>🏠 Homes</b>: now <b>seven homes</b> (Hut, House, Manor, Villa, Estate, Mansion, Palace), open to every rank. Each has a bigger energy bar, and energy refills faster while you <b>sleep</b> in it (up to ×2.4). Bigger homes cost much more. Wake up to train or do missions.',
    '<b>🍵 Teas are gone</b> from the Ramen Shop. Homes and sleep take their place.',
    'The Santa Claws quest is now a <b>priority mission from your Kage</b>, and you get a message about it when you log in.',
  ] },
  { v: '0.26.0', date: '13 Dec 2026', notice: false, title: 'All your jutsu in one list, and saved loadouts', items: [
    '<b>⚔️ One jutsu list in battle</b>: no more tabs. Every jutsu you brought is shown together, each marked with its style icon (👊 🗡️ 🌀 👁️).',
    '<b>🎒 Saved loadouts</b>: on the Prepare for battle screen you can save your picks of jutsu and items in 3 slots (💾) and bring them back with one tap (📂).',
  ] },
  { v: '0.25.0', date: '13 Dec 2026', notice: true, title: 'The Santa Claws Christmas quest', items: [
    '<b>🎄 Santa Claws</b>, a 3-part Christmas quest, a priority mission your Kage gives you personally at the Kage Tower, open <b>until 6 January</b>.',
    '<b>Part 1:</b> hunt down 3 helper elves to learn where Santa Claws hides. <b>Part 2:</b> gather cookies and milk and leave them out to lure him. <b>Part 3:</b> defeat Santa Claws, a ninja in red who fights with frost-claws, for the limited-edition <b>🎅 2026 Edition Santa Hat</b>.',
    'Every fight scales to your level, so it is a fair challenge whether you are an Academy student or a Jonin.',
    '<b>🍬 Candy canes</b> drop from the quest and now and then from missions and quests. Eat a <b>red</b> one for energy that refills 30% faster for 30 minutes, or a <b>green</b> one for 25% more XP for 30 minutes.',
  ] },
  { v: '0.24.0', date: '13 Dec 2026', notice: true, title: 'Double XP weekends, the winter festival, Chunin missions and homes', items: [
    '<b>⚡ Double XP weekends</b>: every Saturday and Sunday, Academy students and Genin earn <b>double XP</b> from training, missions, lessons and quests. Tap the chip on screen for the countdown.',
    '<b>❄️ Winter festival</b>: snow falls on the villages until 6 January. From 24 December to 1 January there\'s a <b>gift every day you log in</b> and double XP every day for Academy students and Genin. Collect 5 gifts for the title <b>Winter Wanderer</b>.',
    '<b>📤 Share and invite</b>: after a bloodline awakens or you win a duel, make a picture of the moment with your invite link and share it in one tap.',
    'New ninjas now go straight to their <b>first fight</b> at the Academy before training.',
    '<b>3 new Chunin missions</b>: The Ronin of Red Bridge (level 20), Hounds of the Burned Hills (level 24) and The Archer of Crow Tower (level 28), so a new B-rank mission opens every two levels.',
    '<b>🏠 Player homes</b> (☰ Menu → My Home): buy a Hut as a Genin, then upgrade to a House (Chunin) and a Manor (Jonin). Resting at home lets your energy bar hold 110, 120 or 130 instead of 100.',
  ] },
  { v: '0.23.1', date: '12 Dec 2026', notice: false, title: 'A new front page', items: [
    'A new, easier-to-read front page at shinobirealms.com, with a Join our Discord button and the invite-a-friend rewards.',
  ] },
  { v: '0.23.0', date: '12 Dec 2026', notice: true, title: 'Daily bounties, teas and invite your friends', items: [
    '<b>🎯 Daily bounties</b>: every day 3 missions on the Mission Board are bounties that pay <b>triple ryo</b> (once each, within your 10 full-reward missions).',
    '<b>🤝 Invite friends</b> (☰ Menu): share your own invite link. When a friend who joins through it passes the <b>Genin exam</b>, they get <b>500 ryo</b> and you get <b>1,000 ryo</b>, for up to 10 friends.',
    'Two new achievements: <b>Recruiter</b> and <b>Village Recruiter</b> (5 friends, 1,500 ryo).',
    '<b>🍵 Teas</b> at the Ramen Shop: Green Tea and Spirit Tea make your energy refill 25% or 50% faster for an hour, so you can train more.',
    '<b>Team roles for boss fights</b>: every Genin learns <b>😤 Provoke</b> (the boss must attack you for 2 turns) and <b>Mending Light</b> (heal yourself or a teammate up to 3 hexes away). Computer enemies now go after a provoking ninja.',
    '<b>3 new jutsu for duels</b>: <b>Leg Sweep</b> (Chunin taijutsu, may slow), <b>Shadow Theatre</b> (Jonin genjutsu that hits an area and weakens) and <b>Thousand Needles</b> (Jonin bukijutsu, three hits from range).',
    '<b>Gathering tools</b>: buy a ⛏️ Pickaxe, 🪤 Snare Kit or 🌾 Herb Sickle at each gathering spot and upgrade it twice. Every level brings extra materials on each trip, and a growing chance of a 💎 <b>rare find</b> (double haul plus a better material).',
    '<b>Clan perks</b>: leaders and officers can open a <b>🍵 Tea House</b> (+15% energy refill for every member for 7 days) and dedicate a <b>🧬 Bloodline Shrine</b> to one bloodline, so members are more likely to awaken it at their exams.',
    'Smoother first steps for new ninjas: no reward popups before your first fight, no battle prep screen until you have something to choose, and Lesson 1 says which tab Palm Strike and Kunai Throw are on.',
    'Battle prep only lists items you own, fits small phones, and the Ready button is always in view.',
  ] },
  { v: '0.22.1', date: '11 Dec 2026', notice: false, title: 'Safety fixes', items: [
    'Other players can no longer fake their name, rank or level in the village or on a war battlefield: the game checks who they are with the server.',
    'Ninja names that pretend to be game staff (like "Admin" or "GM") or use rude words are no longer allowed.',
    'Fixed a way to use pills and other items in a fight after selling them.',
    'Battle moves are now handled strictly one at a time.',
  ] },
  { v: '0.22.0', date: '9 Dec 2026', notice: true, title: 'The Thousand-Year Storm', items: [
    'A new end-game quest line for <b>Jonin level 55+</b>: <b>The Thousand-Year Storm</b>, ending with a team fight against <b>Raiju, the Storm Dragon</b>.',
    'The Storm Dragon can drop three new pieces of boss gear.',
    'New legendary <b>Storm-Forged</b> set and the <b>Stormbrand</b> sword at the Forge, made with rare <b>Storm Scales</b>.',
  ] },
  { v: '0.21.0', date: '9 Dec 2026', notice: true, title: 'Ninja clans', items: [
    '<b>🏯 Clans</b>: Chunin and Jonin can found a clan of up to 20 ninja from any village (☰ Menu → Clan).',
    'Clan chat, a clan bank, weekly clan goals and the <b>🚩 War Banner</b> (+10% mission XP and ryo for every member).',
    'Your clan tag shows beside your name in the village and on your profile.',
  ] },
  { v: '0.20.0', date: '9 Dec 2026', notice: true, title: 'Bloodline tiers, daily rewards and achievements', items: [
    '<b>🧬 15 bloodlines in four tiers</b>: legendary S-tier (Dragon Blood, Void Eye), A-tier (the original five), B-tier and C-tier. About 1 ninja in 5 now awakens one at the Genin exam, and the Chunin exam gives a second chance.',
    '<b>🎁 Daily rewards</b>: log in each day for ryo and materials, with a big prize on day 7.',
    '<b>🏅 16 new achievements</b> with ryo prizes. See them on your profile.',
    'Balance: stuns land at most half the time, and burns and poison now hurt in proportion to the hit that caused them. Healing shrinks in duels like damage does.',
  ] },
  { v: '0.19.0', date: '8 Dec 2026', notice: true, title: 'Summons, new jutsu and new quests', items: [
    '<b>🐾 Summoning</b>: Chunin can take the new <b>Summoning Trials</b> quest line, then sign contracts at the Library for a Ninja Hound, War Boar, Great Serpent or Shadow Cat that fights beside you.',
    '<b>10 new jutsu</b> with new tricks: leap at enemies, push and pull them around, raise Earth Walls, shield yourself with water, mark targets and silence enemy chakra.',
    'Two new quest lines for <b>Genin</b>: <b>The Missing Caravan</b> (level 6+) and <b>Wolves of the Old Forest</b> (level 10+), each with a boss lair.',
    'Battlefields now have <b>🌾 tall grass</b> (harder to hit) and <b>💧 shallow water</b> (slow to wade, boosts water jutsu, but conducts lightning).',
    'Computer enemies no longer repeat a jutsu whose effect is already on you.',
  ] },
  { v: '0.18.0', date: '7 Dec 2026', notice: true, title: 'Gathering and crafting', items: [
    'New <b>⛏️ Mine, 🏹 Hunting Grounds and 🌿 Herb Garden</b> in every village: 2-minute trips bring back iron, leather, herbs and more.',
    'Won missions, quests and boss raids now <b>drop materials</b> too.',
    'New <b>🔨 Forge</b>: make kunai, shuriken and pills cheaply, and craft new <b>Studded Leather, Black Steel and Chakra-Forged</b> gear sets and weapons.',
    'Jonin can craft <b>Greater Healing</b> and <b>Greater Chakra Pills</b>. Sell materials and crafted gear at the Auction House.',
  ] },
  { v: '0.17.0', date: '6 Dec 2026', notice: true, title: 'Missions match your rank', items: [
    'Each rank now has its own missions: <b>Academy D-rank, Genin C-rank, Chunin B-rank, Jonin A-rank</b>.',
    '<b>Six new missions</b>: Pirates of Gull Bay, The Haunted Lumber Camp, The Iron Pass Siege, Web of the Spider Queen, Shadow over the Capital and The Storm Peak Serpent.',
    '<b>S-rank</b> is now the top Jonin challenge from level 45: much harder, and the best pay on the board.',
    'You can still take easier missions from lower grades. Ranking up takes about as long as before.',
    '<b>Steadier battle screen</b>: the board and buttons stay in place while you pick jutsu and turns pass, and the board now fills big PC screens. Phones held sideways get the side-by-side layout too.',
  ] },
  { v: '0.16.0', date: '6 Dec 2026', notice: true, title: 'Free trial', items: [
    'New players can now <b>try the game free, without an account</b>, up to level 3.',
    'Trial players can <b>save their ninja</b> at any time with Google, Discord or email, and keep everything.',
  ] },
  { v: '0.15.0', date: '23 Nov 2026', notice: true, title: 'Lasting health and the Ramen Shop', items: [
    '<b>Your health now carries over</b> from fight to fight. Watch the ❤ bar under your name.',
    'Health <b>refills on its own</b>, fully in 15 minutes. Levelling up fills it too.',
    'New <b>🍜 Ramen Shop</b> in every village: Small, Large and Deluxe bowls heal 25%, 50% or all of your health.',
  ] },
  { v: '0.14.0', date: '19 Nov 2026', notice: true, title: 'Fair play', items: [
    'New <b>🚩 Report player</b> button on every ninja\'s profile, for cheating, bots, second accounts or bad behaviour. Reports are private.',
    'Clear <b>fair-play rules</b> in the Terms: one account per person, no bots, report bugs instead of using them.',
    '<b>New, easier-to-read fonts</b> for all text and buttons.',
  ] },
  { v: '0.13.0', date: '19 Nov 2026', notice: true, title: 'Faster ranks', items: [
    'Genin, Chunin and Jonin now take about <b>half as long</b>.',
    'Training gives <b>twice the XP</b> from Genin up.',
    'Missions pay much more XP and more ryo. The first <b>10 missions each day</b> pay in full, then 20%.',
    'Quest fights and raid bosses pay <b>50% more</b> XP and ryo.',
    'Easier first Academy lessons, and the guide now starts with training.',
    'Better battle screen on tablets held sideways and on wide PC screens.',
  ] },
];

// a > b ? Old builds used date labels (e.g. "2026-11-19g"): they count as older than any version number.
const parts = (s) => (/^\d+\.\d+\.\d+$/.test(String(s)) ? String(s).split('.').map(Number) : null);
export function isNewer(a, b) {
  const x = parts(a), y = parts(b);
  if (!x) return false; if (!y) return true;
  for (let i = 0; i < 3; i++) if (x[i] !== y[i]) return x[i] > y[i];
  return false;
}
