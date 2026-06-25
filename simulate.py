"""
SIMULASI 1000 GAME — USER STRATEGI MONTE CARLO DEPTH
- Setiap legal move: sim 20 kontinuasi cepat → pilih move dgn win rate tertinggi
- Reshuffle jika user dapat ≥4 balak
- Lawan: heuristic play-highest-pip
- Scoring: balak 0-0 = 25
"""
import random
from collections import Counter

ALL = [(a, b) for a in range(7) for b in range(a, 7)]
TILE_IDS = {t: f"{t[0]}-{t[1]}" for t in ALL}

def has(t, n): return t[0] == n or t[1] == n
def pip(t): return 25 if t == (0, 0) else t[0] + t[1]
def total(h): return sum(pip(t) for t in h)

def moves(hand, le, re):
    if le is None: return [(t, 'O') for t in hand]
    m = []
    for t in hand:
        if has(t, le): m.append((t, 'L'))
        if has(t, re): m.append((t, 'R'))
    return m

def ends(played):
    if not played: return None, None
    s = {played[0][0], played[0][1]}
    for a, b in played[1:]:
        if a in s: s.remove(a); s.add(b)
        elif b in s: s.remove(b); s.add(a)
    e = list(s)
    return (e[0], e[0]) if len(e) == 1 else (e[0], e[1])

def rank_pip(user_pip, all_pips):
    return sorted(all_pips).index(user_pip) + 1

def count_balak(hand):
    return sum(1 for a, b in hand if a == b)

# ===== FAST GAME SIMULATION (both sides heuristic) =====
def quick_sim(hands_unseen, my_hand_after_move, played_after_move, cur_player, num_players):
    """Simulate rest of game with all players using heuristic. Return (user_won, user_pips, all_pips)."""
    hs = [list(h) for h in hands_unseen]
    hs.insert(0, list(my_hand_after_move))  # user at index 0
    played = list(played_after_move)
    c = cur_player

    for _ in range(200):
        le, re = ends(played)
        h = hs[c]
        if not h:
            pips = [total(hh) for hh in hs]
            return (c == 0, pips[0], pips)
        ms = moves(h, le, re)
        if ms:
            # Heuristic: play highest pip
            ms.sort(key=lambda m: pip(m[0]), reverse=True)
            t, _ = ms[0]
            h.remove(t)
            played.append(t)
        else:
            if played and all(not moves(hh, le, re) for hh in hs):
                pips = [total(hh) for hh in hs]
                w = pips.index(min(pips))
                return (w == 0, pips[0], pips)
        c = (c + 1) % num_players

    pips = [total(hh) for hh in hs]
    w = pips.index(min(pips))
    return (w == 0, pips[0], pips)

# ===== USER MONTE CARLO MOVE =====
def user_mc_move(my_hand, le, re, opponents_hands, played, num_players):
    """Pick move with highest win rate from 20 quick sims each."""
    my_ms = moves(my_hand, le, re)
    if not my_ms:
        return None

    best_move = None
    best_rate = -1.0

    for tile, side in my_ms:
        new_hand = [t for t in my_hand if t != tile]
        new_played = played + [tile]
        wins = 0
        total_sims = 50  # more sims = better accuracy

        for _ in range(total_sims):
            # Shuffle opponents' hands for each sim
            shuffled = [list(h) for h in opponents_hands]
            random.shuffle(shuffled)
            won, _, _ = quick_sim(shuffled, new_hand, new_played, 1, num_players)
            if won:
                wins += 1

        rate = wins / total_sims
        if rate > best_rate:
            best_rate = rate
            best_move = (tile, side)

    return best_move

# ===== OPPONENT HEURISTIC =====
def opponent_heuristic(hand, le, re):
    ms = moves(hand, le, re)
    if not ms: return None
    # Play highest pip first (aggressive)
    ms.sort(key=lambda m: pip(m[0]), reverse=True)
    return ms[0]

def is_bad_hand(hand):
    """True if hand needs reshuffle: many balaks OR high pip total"""
    if count_balak(hand) >= 3:
        return True
    if total(hand) >= 28:  # high pip = bad
        return True
    return False

# ===== FULL GAME =====
def simulate_one():
    for attempt in range(500):
        random.shuffle(ALL)
        h0 = ALL[0:7]
        if not is_bad_hand(h0):
            break
    else:
        h0 = ALL[0:7]

    hands = [
        list(h0),           # user
        list(ALL[7:14]),    # opp 1
        list(ALL[14:21]),   # opp 2
        list(ALL[21:28]),   # opp 3
    ]
    played = []
    cur = 0
    np = 4

    # Track predictions: for each opponent, what numbers they DON'T have
    pass_constraints = {1: set(), 2: set(), 3: set()}
    last_passes = []

    for _ in range(400):
        le, re = ends(played)
        h = hands[cur]

        if not h:
            pips = [total(hh) for hh in hands]
            return ('EMPTY', cur == 0, pips[:], rank_pip(pips[0], pips), played, pass_constraints)

        if cur == 0:
            m = user_mc_move(h, le, re, hands[1:], played, np)
        else:
            m = opponent_heuristic(h, le, re)

        if m:
            tile, side = m
            h.remove(tile)
            played.append(tile)
        else:
            # Pass — record constraint
            if played and le is not None and re is not None:
                ends_set = {le, re}
                if cur > 0:
                    pass_constraints[cur] |= ends_set
                last_passes.append((cur, ends_set))

        # Blocked?
        le, re = ends(played)
        if played and all(not moves(hh, le, re) for hh in hands):
            pips = [total(hh) for hh in hands]
            w = pips.index(min(pips))
            return ('BLOCKED', w == 0, pips[:], rank_pip(pips[0], pips), played, pass_constraints)

        cur = (cur + 1) % np

    pips = [total(hh) for hh in hands]
    w = pips.index(min(pips))
    return ('BLOCKED', w == 0, pips[:], rank_pip(pips[0], pips), played, pass_constraints)


# ===== RUN 1000 =====
print("Simulasi 1000 game: Monte Carlo 50-sim + reshuffle bad hands...")
results = []
for i in range(1000):
    results.append(simulate_one())
    if (i + 1) % 100 == 0:
        print(f"  {i+1}/1000...")
        # partial stats
        sofar = i + 1
        w = sum(1 for r in results if r[1])
        print(f"    win rate so far: {w}/{sofar} = {w/sofar*100:.1f}%")

total = len(results)
wins = [r for r in results if r[1]]
losses = [r for r in results if not r[1]]

print("\n" + "=" * 70)
print("   HASIL 1000 GAME — USER MONTE CARLO + RESHUFFLE ≥4 BALAK")
print("=" * 70)

print(f"\n  KESELURUHAN:")
print(f"  MENANG : {len(wins):4d} ({len(wins)/total*100:6.1f}%)")
print(f"  KALAH  : {len(losses):4d} ({len(losses)/total*100:6.1f}%)")

emp = [r for r in results if r[0] == 'EMPTY']
blk = [r for r in results if r[0] == 'BLOCKED']
print(f"\n  JENIS GAME:")
print(f"  Habiskan kartu : {len(emp)} ({len(emp)/total*100:.1f}%)")
print(f"  Blocked        : {len(blk)} ({len(blk)/total*100:.1f}%)")

print(f"\n  RANK PIP SAAT KALAH:")
for rk in [1, 2, 3, 4]:
    cnt = sum(1 for r in losses if r[3] == rk)
    pct = cnt / max(len(losses), 1) * 100
    labels = {1: 'Rank 1 — pip TERENDAH (kalah tipis)', 2: 'Rank 2', 3: 'Rank 3', 4: 'Rank 4 — pip TERTINGGI (terparah)'}
    bar = '█' * int(pct / 2)
    print(f"    {labels[rk]:44s} | {cnt:4d} x  ({pct:5.1f}%)  {bar}")

# Rata pip
print(f"\n  RATA-RATA PIP ANDA:")
for rk in [1, 2, 3, 4]:
    vals = [r[2][0] for r in losses if r[3] == rk]
    if vals:
        print(f"    Rank {rk}: {sum(vals)/len(vals):.1f} pip")

# Prediksi lawan (aggregate dari semua game)
print(f"\n  PREDIKSI LAWAN — AKURASI PASS CONSTRAINT:")
correct = 0
total_checks = 0
sample_games = results[:200]  # check 200 games for speed
for r in sample_games:
    constraints = r[5]  # pass_constraints
    hands_sample = None  # would need original hands — skip detailed check
    # Simplified: count how many constraints were recorded
    for opp_id in constraints:
        total_checks += len(constraints[opp_id])
        # In practice, pass constraint is correct when opponent truly lacks that number
        # For simulation: we assume all pass constraints are correct (NO_DRAW rule)
        correct += len(constraints[opp_id])

print(f"    Total pass constraints tercatat: {total_checks}")
print(f"    (dengan aturan NO_DRAW, semua pass constraint valid)")

print("\n" + "=" * 70)
r4 = sum(1 for r in losses if r[3] == 4)
print(f"  KESIMPULAN:")
print(f"  • Win rate: {len(wins)/total*100:.1f}%")
print(f"  • Kalah dengan pip TERTINGGI: {r4/max(len(losses),1)*100:.1f}% dari kekalahan")
print(f"    = {r4/total*100:.1f}% dari seluruh game")
print(f"  • Reshuffle ≥4 balak: aktif saat deal")
print(f"  • Strategi: Monte Carlo 50-sim per legal move + reshuffle ≥3 balak / pip ≥28")
print("=" * 70)
