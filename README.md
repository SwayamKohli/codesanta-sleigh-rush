# 🎄 CodeSanta's Sleigh Rush — Christmas Coding Challenge

A **fully-featured, secure, and immersive Competitive Programming event platform** built for the holiday season. Teams race against time to solve festive coding challenges, outwit the Grinch, and help Santa launch his sleigh — all while competing on a live leaderboard.

---

## 🚀 Features

### 🎮 **Immersive Gameplay**
- **4-stage journey**: Candyhouse Cottage → Snowflake Workshop → Reindeer Barn → Santa’s HQ
- **10 hand-crafted CP problems** (Easy → Hard) + **1 secret bonus challenge**
- **Strategic hint system**: 
  - 🎅 **Santa’s Wisdom**: Helpful but costs **+30 seconds**
  - 🧝‍♂️ **Grinch’s Trick**: Misleading but free
- **Gift codes**: Redeem for bonus points during the event
- **Live announcements**: Host drops hints, codes, and updates in real-time

### ⏱️ **Fair Competition**
- **Accurate timing**: Starts on first problem attempt (not team creation)
- **Penalty tracking**: Santa hints add time to final score
- **Speed-based bonus**: Unlock secret challenge if finished in <35 minutes
- **Tiebreaker logic**: Score ↓ → Time ↑

### 🏆 **Professional Results**
- **Live leaderboard**: Podium for top 3 + full rankings
- **Admin dashboard**: Adjust scores, disqualify teams, force stage unlocks
- **CSV export**: One-click results download
- **Post-event closure**: Automatic leaderboard reveal when event ends

### 🎨 **Festive UI/UX**
- **Fully animated**: Snowfall, sleigh launch, dancing reindeer
- **Stage-specific themes**: Unique visuals per location
- **Responsive design**: Works flawlessly on mobile & desktop
- **Grinch vs. Santa narrative**: Characters appear contextually

### 🔒 **Security & Integrity**
- **Answer hashing**: All solutions stored as SHA-256 (never plaintext)
- **Row-Level Security (RLS)**: All DB tables protected
- **Edge Functions**: Secure validation with service role
- **No client-side leaks**: Zero game logic exposed to frontend

---

## 🛠️ Tech Stack

- **Frontend**: React + TypeScript + Vite + Lucide React
- **Styling**: CSS Modules + Pure CSS animations
- **Backend**: Supabase (PostgreSQL, Auth, Edge Functions)
- **Deployment**: Cloudflare Pages (auto-deploy from GitHub)
- **Admin**: Password-protected dashboard (no external auth)

---

## 📁 Project Structure

```
codesanta-sleigh-rush/
├── public/                 # Static assets (logos, GIFs, images)
├── src/
│   ├── hooks/              # Custom hooks (useTeam, useTimer, etc.)
│   ├── pages/              # All views (Home, Map, Problem, Victory, etc.)
│   ├── services/           # API clients (auth, problem submission)
│   ├── types/              # TypeScript interfaces
│   └── index.css           # Global theme & animations
├── functions/              # Supabase Edge Functions
│   ├── validate-answer/    # Core answer validation
│   └── log-hint/           # Hint usage tracking
├── scripts/                # Helper scripts (hash generator)
└── supabase/               # DB schema & seed data
```

---

## 🚦 Getting Started

### 1. **Environment Setup**
```bash
# .env.local
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_anon_key
VITE_ADMIN_PASSWORD=your_admin_password
```

### 2. **Supabase Schema**
Run `supabase/schema.sql` to create tables, RLS policies, and initial config.

### 3. **Insert Content**
- Add problems to `santa_problems`
- Insert gift codes into `santa_gift_codes`
- Create test teams in `santa_teams`

### 4. **Deploy**
- Connect to **Cloudflare Pages**
- Set env vars in build settings
- Push to `main` → auto-deploys!

---

## 🎯 Event Day Workflow

### Before Event
```sql
-- Start event
UPDATE santa_app_config 
SET is_event_over = false, event_start_time = NOW();
```

### During Event
```sql
-- Drop gift code
INSERT INTO santa_announcements (message, priority) 
VALUES ('🎁 GIFT CODE: SLEIGH25!', 'high');

-- Adjust team score (admin only)
UPDATE santa_teams SET total_score = 9500 WHERE join_code = 'TEAM01';
```

### After Event
```sql
-- End event + reveal leaderboard
UPDATE santa_app_config SET is_event_over = true;
```

---

## 🏅 Competition Rules

| Round | Problems | Points Each | Description |
|-------|----------|-------------|-------------|
| **Candyhouse** | 3 | 10 | Warm-up (prefix sums, max profit) |
| **Snowflake** | 3 | 15 | Core (graphs, DP, strings) |
| **Barn** | 3 | 20 | Challenge (recursion, heaps, BFS) |
| **HQ** | 1 | 30 | Climax (palindromes) |
| **Bonus** | 1 | 50 | Speed round (<35 min) |

**Max Score**: 215  
**Time Limit**: 60 minutes  
**Bonus Unlock**: Finish main event in <35 minutes

---

## 🎁 Assets Included

- **Characters**: Santa (carrying gifts), Grinch (lurking)
- **Animations**: Sleigh launch, reindeer run, snowfall
- **UI Elements**: 
  - Podium leaderboard
  - Interactive map with glowing stages
  - Hint GIFs (Santa gifts, Grinch laugh)

---

## 🙌 Special Thanks

Built with ❤️ for **competitive programming communities** who love **festive, fair, and fun contests**. May your holidays be bug-free and your sleighs always on time!

---

> 🛷 **"The Grinch tried to break Christmas... but your code saved the day!"**  
> — Santa, North Pole Computing Division

---

**Ready to save Christmas?** 🎄  
Deploy, play, and watch your community light up the leaderboard!
