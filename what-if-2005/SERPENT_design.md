# SERPENT: Jormungan Net Café System (v1.0, Feb 2009)

Handover packet from Tommy to Bimo. Built for 2009 hardware: Windows XP PCs, 100 Mbps LAN, no smartphones.

---

## 1. Architecture

```
                  ┌──────────────────────────┐
                  │  CAFÉ SERVER (1 per café) │
                  │  - SERPENT Core service   │
                  │  - MySQL 5.0              │
                  │  - Game cache (file share)│
                  └─────┬───────────┬─────────┘
          LAN TCP 9100  │           │  HTTPS every 5 min
   ┌──────────────┬─────┴───┐   ┌───┴───────────────────┐
   │ 70 x CLIENT  │ STAFF   │   │ HQ SERVER (Prime HQ)  │
   │ (player PCs) │ PCs:    │   │ - all cafés' data     │
   │              │ cashier,│   │ - members across cafés│
   │              │ kitchen │   │ - boss dashboard (web)│
   └──────────────┴─────────┘   └───────────────────────┘
```

- **Client:** C# (.NET 2.0), replaces the Windows shell while locked (players can't reach the desktop). Runs as a protected service.
- **Server:** C# Windows service + MySQL. Each café works fully offline if the internet drops, and syncs to HQ when it's back.
- **Restore:** every player PC uses a disk-restore tool; a reboot wipes anything players installed.
- **Game cache:** games live on the café server. Clients pull updates over the LAN, so a patch is downloaded from the internet **once** per café.

---

## 2. Data model (MySQL)

```
members        (id, card_no, name, pin_hash, phone, balance_minutes,
                points, tier, created_at, home_cafe_id)
cafes          (id, name, address, opens_at, closes_at)
seats          (id, cafe_id, label, zone[regular|vip], pc_mac, status)
packages       (id, name, minutes, price, zone, valid_from_hour,
                valid_to_hour, days_mask)        -- e.g. NIGHT 22:00–08:00
sessions       (id, member_id|null, seat_id, start_at, end_at,
                package_id|null, minutes_used, amount)
topups         (id, member_id, staff_id, amount, minutes_added, method, at)
menu_items     (id, cafe_id, name, photo, price, category, active, supplier)
orders         (id, session_id, seat_id, status[new|cooking|sent|done|void],
                created_at, total)
order_lines    (id, order_id, item_id, qty, price, note)
points_ledger  (id, member_id, delta, reason, at)
staff          (id, cafe_id, name, role[cashier|kitchen|supervisor], pin_hash)
shift_reports  (id, cafe_id, staff_id, opened_at, closed_at, cash_in,
                hours_sold, food_sold, voids)
prime_bonus    (id, member_id, game[poker|harvest|frenzy], code, issued_at,
                redeemed_at)
audit_log      (id, staff_id, action, target, at)   -- every void/refund/unlock
```

---

## 3. Client ↔ server messages (LAN, JSON over TCP)

```
CLIENT → SERVER                      SERVER → CLIENT
login {card_no, pin}                 login_ok {name, minutes, points}
heartbeat {seat, minutes_left}       time_warning {minutes_left: 10}
order {items[], note}                order_status {order_id, status}
call_staff {reason}                  lock {reason}
topup_request {package_id}           unlock {member|guest}
logout {}                            message {text}   -- "Your noodles are here!"
                                     restart {} / shutdown {}
```
- Heartbeat every 30 s. If the server misses 3 heartbeats, the client keeps the session alive locally and resyncs later, so **players never lose paid time because of a network blip.**

---

## 4. Screens

**Player PC**
1. Lock screen: café logo, "Tap your card", promo banner (rotates Prime game bonuses).
2. Top bar (always visible): name · time left · points · 🍜 Order · 🔔 Staff · ⏏ Logout.
3. Order menu: photo grid by category, +/− qty, note ("no chili"), total, confirm.
4. Game launcher: big tiles (RO, RF, Seal, Maple, Point Blank, Prime games).

**Cashier**
Seat map (green = free, blue = playing, orange = < 10 min, red = called staff) · member lookup · top-up · sell member card · end-of-shift report.

**Kitchen**
Order queue in big text, sorted by time, color by age (> 10 min = red). Buttons: Cooking → Sent.

**Boss dashboard (web, HQ)**
Per café: occupancy %, hours sold, food sales, top items, staff on shift, voids. Compare cafés side by side.

---

## 5. Pricing rules (v1)

| Package | Regular | VIP |
|---|---|---|
| 1 hour | Rp 6,000 | Rp 9,000 |
| 3 hours | Rp 15,000 | Rp 24,000 |
| 5 hours | Rp 24,000 | Rp 38,000 |
| Night (22:00–08:00) | Rp 30,000 | Rp 45,000 |
| Weekend pass (Sat–Sun, 10 hrs) | Rp 50,000 | Rp 80,000 |

- Points: 1 point per Rp 1,000 spent. 100 points = 1 free hour. 50 points = 1 free iced tea.
- Members get 10% more time on every top-up. Guests pay hourly only.

---

## 6. Prime bonus link

When a member plays a Prime game from a café PC, SERPENT issues a one-time code per day:
- Prime Poker: +20,000 chips
- Harvest Village: 5 free seed packs
- Poker Frenzy (shared PC accounts only): 1 bonus deck
Codes are validated by Prime's servers (`prime_bonus` table synced to HQ).

---

## 7. Anti-fraud

- Every void, refund, and manual unlock goes to `audit_log` with staff ID.
- Cash in drawer must match the shift report; differences > Rp 20,000 flag the supervisor.
- Member PINs are hashed. Cards can be blocked from HQ.

---

## 8. Rollout

| Week | Milestone |
|---|---|
| 1–2 | Database, server core, login/logout, time tracking |
| 3 | Cashier + seat map, packages, top-ups |
| 4 | Food ordering + kitchen screen |
| 5 | Points, member cards, HQ sync, dashboard |
| 6 | Load test (70 PCs), install at Kenanga as pilot |
| 7–8 | Fixes, then install in the 4 new cafés |

Pilot at **Warnet Kenanga** first: real players, real bugs, before opening day.
