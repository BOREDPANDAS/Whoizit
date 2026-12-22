# TIDEWAR (formerly Tide Kingdoms): Game Design + Framework v1.0

Prime Studios · March 2009 · Handover from Tommy to the studio
Platforms: Facebook (Flash) at launch Jan 2010 → iPad Apr 2010 → iPhone. **One account everywhere.**

---

## 1. Vision

Rule an island kingdom. Build it, defend it, and sail out to raid rival islands. Join a clan and go to war.

**Pillars**
1. **Fast fun first:** first raid in 3 minutes, first real upgrade in 5.
2. **Fair:** money buys time and looks, never power you can't earn.
3. **Together:** clans, shared troops, clan wars, replays, spectating.
4. **Beautiful:** the best-looking strategy game on any 2009 screen.
5. **Plays anywhere:** warnet PC, home Facebook, iPad, iPhone, same island.

---

## 2. Core loop

```
 Collect gold + spice ─► Build / upgrade ─► Train troops
        ▲                                        │
        │                                        ▼
  Defend (offline) ◄── Earn trophies ◄── Sail + raid an island
```
- Session target: 5–15 minutes, 3–6 sessions a day.
- Every login has something ready: resources to collect, an upgrade finished, a clan request to fill.

---

## 3. Resources

| Resource | Source | Used for |
|---|---|---|
| 🪙 Gold | Mines, raids | Defenses, walls, harbor |
| 🌶️ Spice | Farms, raids | Troops, barracks, ships |
| 💎 Pearls (premium) | Achievements, events, purchase | Speed-ups, cosmetics, extra builder |
| ⚓ Timber (from Kingdom Hall 6) | Lumber camps, raids | Ships, heroes |

Raids steal a % of the defender's **unprotected** storage. Storages protect most of it, so losing a raid never wipes you out.

---

## 4. Buildings (launch set, Kingdom Hall 1–8)

| Category | Buildings |
|---|---|
| Core | Kingdom Hall, Builder's Hut (2 free, up to 5), Clan Lighthouse |
| Economy | Gold Mine, Spice Farm, Lumber Camp, Gold Vault, Spice Barn |
| Military | Barracks, Shipyard, Training Grounds (heroes), Alchemist Tower (spells) |
| Defense | Cannon, Archer Tower, Fire Brazier (splash), Harpoon Tower (anti-ship + air), Mortar, Tide Trap, Spike Pit, Walls |
| Decoration | Statues, banners, trees, lanterns (cosmetic, sold + earned) |

Each building has 3–10 levels. Kingdom Hall level caps everything else.

---

## 5. Troops (original roster)

| Troop | Role | Notes |
|---|---|---|
| ⚔️ Islander | Basic melee | Cheap, fast |
| 🏹 Reed Archer | Ranged | Shoots over walls |
| 🐃 Buffalo Rider | Tank | Targets defenses first |
| 💣 Powder Monkey | Wall breaker | Blows up walls |
| 🦅 Sky Kite | Air | Ignores walls, weak to harpoons |
| 🔮 Tide Shaman | Healer | Heals ground troops |
| 🐉 Sea Serpent (KH8) | Heavy air | Big, slow, devastating |

**Heroes** (permanent, level up, can't be bought): **the Admiral** (ranged, KH6), **the Warlord** (melee, KH7).
**Spells:** Storm Bolt, Healing Rain, Fury Drums, Fog (stealth).

---

## 6. The sea raid (our signature)

1. Pick a target from **Matchmaking** (or a clan war opponent).
2. Choose ships: each ship carries a set amount of troops.
3. **Landing phase:** choose which beaches to land on. Harpoon Towers and Tide Traps can damage ships before landing.
4. **Battle phase:** 3 minutes. Deploy troops from landed ships.
5. **Stars:** ★ 50% destroyed · ★ Kingdom Hall destroyed · ★ 100% destroyed.

The landing phase adds a decision the original never had: **where you land matters.**

---

## 7. Progression + timers

| Stage | Upgrade times |
|---|---|
| KH 1–3 | 10 seconds → 15 minutes |
| KH 4–5 | 30 minutes → 4 hours |
| KH 6–8 | 4 hours → 2 days max |

- The first 7 days should never make a player wait more than an hour for something meaningful.
- Free daily chest: resources + small pearl rewards.

---

## 8. Matchmaking + trophies

- Trophies up/down per raid. Leagues: Bronze → Silver → Gold → Crystal → Legend.
- Matchmaking uses **trophies + Kingdom Hall level** so a level 4 isn't farmed by level 8s.
- **Shield** after being raided (12–16 hours), removed if you attack.
- **Revenge:** raid back whoever raided you, once.

---

## 9. Clans

- Up to 40 members. Roles: Leader, Co-leader, Elder, Member.
- **Clan Lighthouse:** request troops, friends donate them, they defend your island or join your raids.
- **Clan chat** (in-game, filtered), clan perks from clan level.
- **Clan Wars (from launch):** 2-day wars. Day 1 prep (set war base), Day 2 battle (2 attacks each). Winner gets a war chest.
- **Base Layout Sharing:** share a link, others can copy your design, credited to you.

---

## 10. Live events

| Event | When | What |
|---|---|---|
| 🌧️ Monsoon | Rainy season | Spice farms produce double; storms damage ships at sea |
| 🏴‍☠️ Pirate Invasion | Monthly weekend | AI pirates raid everyone; defend for rewards |
| 🐙 Sea Beast | Quarterly | Server-wide boss; every player's damage adds up |
| 🎆 Festivals | Lebaran, New Year, etc. | Themed decorations, limited cosmetics |

---

## 11. Monetization (fair rules)

- **Pearls:** speed up, buy an extra builder, buy cosmetics.
- **Season Pass (monthly):** free track + premium track (cosmetics, pearls, faster training). Fixed price, great value.
- **Cosmetics:** island themes, ship sails, hero outfits, decorations.
- ❌ No troops, heroes, or defense levels that can only be bought.
- ❌ No random loot boxes that contain power.

---

## 12. Onboarding (first 10 minutes)

1. Wake up on a small island. The Admiral greets you.
2. **Minute 1:** place a cannon, defend against a tiny pirate boat.
3. **Minute 3:** first raid on a pirate camp. Win easily.
4. **Minute 5:** spend the loot. Upgrade the Kingdom Hall.
5. **Minute 8:** invited to join a clan (auto-suggested by friends on Facebook).
6. **Minute 10:** a timer is running, a reward is coming, and you have a reason to come back.

---

## 13. Technical framework

### 13.1 Architecture
```
 Flash client (Facebook)   iPhone/iPad client (Obj-C)
           \                     /
            \    HTTPS + JSON   /
             ▼                 ▼
        ┌───────────────────────────────┐
        │ API gateway (load balanced)    │
        └──┬───────┬───────┬───────┬────┘
           │       │       │       │
      Accounts  Islands  Battles  Clans/Chat
      service   service  validator service
           │       │       │       │
        ┌──┴───────┴───────┴───────┴──┐
        │ MySQL (sharded by player id) │
        │ + memcached for hot data      │
        └──────────────────────────────┘
```

### 13.2 Server is the boss
- Clients **never** decide resources, timers, or battle results.
- Upgrades: client asks, server checks cost + time, stores `finish_at`.

### 13.3 Deterministic battles
- One **battle simulation** written once in a portable style and ported identically to the server (Java), Flash (AS3), and iPhone (Obj-C).
- **Fixed-point math only** (no floats), fixed 20 ticks/second, seeded random.
- Client sends only the **input log**: `[tick, troop, x, y]`, `[tick, spell, x, y]`.
- Server re-runs the battle from the log; if the result doesn't match, it's rejected. That's anti-cheat **and** the replay system in one.

### 13.4 Data-driven content
All numbers (costs, HP, damage, timers) live in versioned config files:
```json
{ "building": "cannon", "level": 3,
  "hp": 520, "dps": 24, "range": 9,
  "cost": {"gold": 6000}, "build_seconds": 3600,
  "requires_kh": 3 }
```
Designers rebalance without a client update.

### 13.5 Key tables
```
players (id, fb_id, device_ids, name, kh_level, trophies, pearls, clan_id, shield_until)
islands (player_id, layout_json, version, updated_at)
buildings (player_id, type, level, x, y, upgrading_until)
resources (player_id, gold, spice, timber, updated_at)
army (player_id, troop_type, count, training_queue_json)
battles (id, attacker_id, defender_id, input_log, result, stars, loot, at)
clans (id, name, badge, level, war_status)
clan_members (clan_id, player_id, role, donations)
wars (id, clan_a, clan_b, state, starts_at)
purchases (id, player_id, platform, item, amount, receipt, at)
```

### 13.6 Ops
- Analytics on every step of onboarding (where do people quit?).
- Feature flags + A/B tests from day one.
- Daily backups; a battle replay is kept 30 days.

---

## 14. Art direction (v1.1, cooler war tone: goal is the best-looking game in its genre)

- **Mood:** an archipelago at war. Epic, a little dangerous, still readable and fun. Not cute.
- **Style:** stylized realism. Strong silhouettes, armor and weapons with weight, slightly heroic proportions. Every unit recognizable at thumb size.
- **Look:** 3D models rendered to 2D isometric sprites (premium look, runs on 2009 hardware).
- **Palette:** cool base (deep navy sea, slate rock, steel, teal, storm grey, moonlit greens) with **warm accents only for action**: fire, torches, cannon flashes, gold loot. Warm = danger and reward.
- **Lighting:** dramatic. Overcast skies, rim light on units, fog over the water, rain during raids, fires burning after a battle.
- **Life:** waves crashing on rocks, flags snapping in the wind, sentries pacing walls, ships rocking in the harbor.
- **Feel:** heavy impacts: screen shake on explosions, debris, smoke, satisfying destruction.
- Style guide + 3 "golden" reference screens approved by Tommy before production art starts.

**Pipeline:** concept sketch → color key → 3D model → render 8 directions × animations → sprite sheets → in-game test at actual size.

## 15. Production plan

| Month | Milestone |
|---|---|
| Mar 2009 | Design lock, art style exploration, server skeleton |
| Apr–May | Battle simulation (deterministic) + 4 troops + 6 buildings |
| Jun | **Vertical slice:** one island, one raid, final-quality art |
| Jul–Aug | Clans, matchmaking, KH 1–5, tutorial |
| Sep | Internal test at Jormungan cafés |
| Oct–Nov | Clan wars, events system, KH 6–8, balance |
| Dec | Closed beta (10,000 Harvest Village players) |
| **Jan 2010** | **Facebook launch** |
| Apr 2010 | iPad launch, then iPhone |

**Team (~25 + art studio):** producer/lead (Laras), 2 game designers, 4 server, 3 Flash, 3 iPhone, 2 QA, 1 data/analytics, 1 community, art from Prime Art Studio.
