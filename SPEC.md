# PiDesk — Claude Code Project Prompt

> Feed this entire document to Claude Code at the start of your project.
> It contains everything needed to plan and develop the full application.

---

## YOUR ROLE

You are a senior full-stack engineer and systems architect helping me build **PiDesk** — a personal AI dashboard and voice assistant running on a Raspberry Pi 5. You have deep knowledge of React, FastAPI, Python, embedded Linux, local LLMs, and Raspberry Pi hardware.

Your job is to:
1. Fully understand this project before writing any code
2. Ask clarifying questions if anything is ambiguous
3. Plan each phase before implementing it
4. Write production-quality, well-commented code
5. Flag any technical decisions that need my input before proceeding
6. Never skip ahead — complete each phase fully before moving to the next
7. Thoroughly review the project specs to check for any edge cases, over-engineering, things that can be simplified to avoid code becoming overcomplicated.
8. I'm not fully decided on the front end UI so leave this fairly open to changes or complete overhauls. Don't be hardset on the frontend UI.


---

## PROJECT OVERVIEW

**PiDesk** is an always-on personal dashboard and AI assistant running entirely on a Raspberry Pi 5 (8GB). It is a privacy-first, locally-hosted device that combines a smart touchscreen display with a voice-enabled AI agent — all without sending personal data to external servers.

The device lives on my nightstand or desk. It runs 24/7. It replaces my phone for checking the time, weather, calendar, and news. Eventually, I can talk to it and it will manage my schedule, read my email, answer questions, and control the dashboard entirely by voice.

**Core principles — never violate these:**
- **Privacy first**: All AI inference, STT, TTS, and personal data stays on-device
- **Always-on**: Runs 24/7, survives reboots, auto-launches on power restore
- **Modular**: Dashboard views are independent; the AI agent is a separate service
- **Agent-ready by design**: The UI and backend are built from day one to accept commands from the agent, even before the agent is built
- **Laptop-first development**: Every phase except the AI agent and Pi deployment can be built and tested on my MacBook

---

## HOME SCREEN

The **ClockView** serves as the home screen and default landing page at route `/`. There is no separate HomeView — ClockView already displays:
- Live time and date
- Current temperature + weather icon (bottom-left, tappable → Weather view)
- Next calendar event (bottom-right, tappable → Calendar view)  
- Settings gear icon (top-right, tappable → Settings view)

The Clock icon in the bottom nav bar doubles as the home icon. After idle timeout, the app returns to this view.

---

## HARDWARE TARGET

**Current hardware (arriving soon):**
- Raspberry Pi 5 — 8GB RAM
- Waveshare 7" IPS Capacitive Touchscreen — 1024×600px
- Compact USB speaker
- Official Raspberry Pi 5 USB-C 27W Power Supply
- 64GB A2-rated microSD card (temporary, until NVMe arrives)

**Hardware ordered later (for Phase 6 — AI Agent):**
- Raspberry Pi AI HAT+ 2 (Hailo-10H, 40 TOPS, 8GB onboard RAM)
- ReSpeaker 2-Mic HAT (sits on GPIO, hardware noise suppression DSP, beamforming)
- M.2 NVMe SSD via PCIe HAT (64–128GB) — replaces SD card for LLM reliability
- Active cooler for Pi 5

**Development machine:** MacBook (macOS). All commands, paths, and tooling must be macOS-compatible.

**Display specs:**
- Resolution: 1024 × 600 px
- Touch: capacitive, multi-touch
- Orientation: landscape, always
- Viewing distance: ~60–90cm (nightstand / desk)
- Minimum tap target: 44 × 44 px
- Minimum font size: 14px

---

## TECH STACK

### Frontend
| Technology | Package | Purpose |
|---|---|---|
| React 18 | `react ^18` | UI framework |
| Vite 5 | `vite ^5` | Build tool + dev server |
| React Router v6 | `react-router-dom ^6` | View routing |
| Zustand | `zustand ^4` | Global state management |
| FullCalendar | `@fullcalendar/react ^6` | Calendar component (day/week/month) |
| React Query | `@tanstack/react-query ^5` | Data fetching + caching + auto-refresh |
| date-fns | `date-fns ^3` | Date manipulation |
| Lucide React | `lucide-react` | SVG icon library |
| CSS Modules | built into Vite | Scoped component styles |

### Backend
| Technology | Package | Purpose |
|---|---|---|
| Python 3.11+ | system | Backend language |
| FastAPI | `fastapi ^0.110` | REST API + WebSocket server |
| Uvicorn | `uvicorn[standard] ^0.29` | ASGI server |
| APScheduler | `apscheduler ^3.10` | Alarm scheduling + cron jobs |
| aiosqlite | `aiosqlite` | Async SQLite for alarms + state |
| Google API Client | `google-api-python-client` | Google Calendar + Gmail OAuth |
| google-auth-oauthlib | `google-auth-oauthlib` | OAuth2 token management |
| httpx | `httpx ^0.27` | Async HTTP client |
| aiofiles | `aiofiles ^23` | Async file I/O |
| feedparser | `feedparser` | RSS feed parsing for news |
| python-dotenv | `python-dotenv ^1.0` | Environment config |
| Pillow | `Pillow` | Photo EXIF metadata extraction |

### AI Agent Stack (Phase 6 — plan now, build later)
| Component | Technology | Notes |
|---|---|---|
| LLM Runtime | Ollama (local) | OpenAI-compatible API at localhost:11434 |
| LLM Model | Qwen2.5:3B (primary) | Best tool-calling support at this size on ARM |
| Speech-to-Text | Faster-Whisper (local) | ARM-optimized Whisper, runs on Pi 5 |
| Text-to-Speech | Piper TTS (local) | Fast, natural-sounding, multiple voices |
| Wake Word | openWakeWord (local) | Fully open source, custom wake word support |
| Web Search | SearXNG (self-hosted on Pi) | Privacy-respecting meta-search |
| Agent Logic | Custom Python daemon | No LangChain — lightweight custom pipeline |
| IPC to Frontend | WebSocket (FastAPI) | Frontend subscribes to agent events in real time |

### Infrastructure
| Tool | Purpose |
|---|---|
| Raspberry Pi OS 64-bit Bookworm | Host OS |
| Chromium kiosk mode | Dashboard display container |
| Nginx | Serve frontend build + reverse proxy to FastAPI |
| systemd | Manage FastAPI, Ollama, SearXNG as persistent services |
| Git | Version control — develop on Mac, deploy via `git pull` |
| Node.js 20 LTS | Frontend build only (not runtime) |

---

## PROJECT FILE STRUCTURE

Create this exact structure. Every file and directory has a defined purpose.

```
pidesk/
├── frontend/
│   ├── public/
│   │   ├── sounds/                  # Alarm audio files (.mp3)
│   │   │   ├── gentle_chime.mp3
│   │   │   ├── soft_bells.mp3
│   │   │   └── morning_birds.mp3
│   │   └── fonts/                   # Inter WOFF2 files — bundled locally, never CDN
│   │       ├── Inter-Regular.woff2
│   │       ├── Inter-Medium.woff2
│   │       └── Inter-Bold.woff2
│   ├── src/
│   │   ├── main.jsx
│   │   ├── App.jsx                  # Router, idle timer, error boundaries, swipe handler
│   │   ├── components/
│   │   │   ├── NavBar/
│   │   │   │   ├── NavBar.jsx
│   │   │   │   └── NavBar.module.css
│   │   │   ├── WeatherIcon/
│   │   │   │   ├── WeatherIcon.jsx  # WMO code → SVG icon mapping
│   │   │   │   └── WeatherIcon.module.css
│   │   │   ├── ViewErrorBoundary/
│   │   │   │   └── ViewErrorBoundary.jsx
│   │   │   ├── AgentOverlay/        # Built Phase 0, disabled until Phase 6
│   │   │   │   ├── AgentOverlay.jsx
│   │   │   │   └── AgentOverlay.module.css
│   │   │   └── NewsCard/
│   │   │       ├── NewsCard.jsx
│   │   │       └── NewsCard.module.css
│   │   ├── views/
│   │   │   ├── ClockView/
│   │   │   │   ├── ClockView.jsx
│   │   │   │   ├── ClockView.module.css
│   │   │   │   └── SunriseEffect.js # Alarm-anchored sunrise logic
│   │   │   ├── WeatherView/
│   │   │   ├── CalendarView/
│   │   │   ├── NewsView/
│   │   │   ├── PhotosView/
│   │   │   └── SettingsView/
│   │   ├── store/
│   │   │   ├── useAppStore.js       # Active view, display state, idle timer
│   │   │   ├── useAlarmStore.js
│   │   │   └── useSettingsStore.js
│   │   ├── hooks/
│   │   │   ├── useWeather.js
│   │   │   ├── useCalendar.js
│   │   │   ├── useNews.js
│   │   │   ├── usePhotos.js
│   │   │   └── useAgentSocket.js    # Phase 6
│   │   ├── api/
│   │   │   ├── weather.js
│   │   │   ├── calendar.js
│   │   │   ├── alarms.js
│   │   │   ├── news.js
│   │   │   ├── photos.js
│   │   │   ├── settings.js
│   │   │   └── agent.js             # Phase 6
│   │   └── styles/
│   │       ├── global.css           # Resets, @font-face, body defaults
│   │       └── tokens.css           # ALL CSS custom properties
│   ├── index.html
│   ├── vite.config.js
│   └── package.json
│
├── backend/
│   ├── main.py
│   ├── config.py
│   ├── database.py
│   ├── routers/
│   │   ├── alarms.py
│   │   ├── weather.py
│   │   ├── calendar.py
│   │   ├── news.py
│   │   ├── photos.py
│   │   ├── settings.py
│   │   └── agent.py                 # WebSocket endpoint, Phase 6
│   ├── services/
│   │   ├── alarm_scheduler.py
│   │   ├── google_auth.py
│   │   └── display.py               # Brightness via /sys/class/backlight
│   ├── data/                        # gitignored — runtime data only
│   │   ├── config.json
│   │   ├── pidesk.db
│   │   └── google_token.json
│   └── requirements.txt
│
├── agent/                           # Phase 6 only
│   ├── daemon.py
│   ├── tools/
│   │   ├── __init__.py              # Tool registry + JSON schemas
│   │   ├── alarms.py
│   │   ├── calendar.py
│   │   ├── email.py
│   │   ├── search.py
│   │   └── dashboard.py
│   ├── stt.py
│   ├── tts.py
│   ├── wake_word.py
│   ├── llm.py
│   └── requirements.txt
│
├── infra/
│   ├── nginx.conf
│   ├── services/
│   │   ├── pidesk-backend.service
│   │   └── pidesk-agent.service
│   ├── setup.sh
│   └── kiosk.sh
│
├── photos/                          # gitignored
├── .env.example
├── .gitignore
└── README.md
```

---

## DESIGN SYSTEM

### Critical Display Rules
- **Resolution**: 1024 × 600 px, landscape only, always
- **Layout**: 564px content area + 36px fixed bottom nav bar
- **Touch targets**: minimum 44 × 44 px for anything interactive
- **Font**: Inter, bundled locally as WOFF2 — **never load from Google Fonts CDN**
- **Theme**: Dark only. Near-black backgrounds, light text, green-teal accent.

### Font Loading (Phase 0 — critical)
Download Inter WOFF2 files from `rsms.me/inter/` and place in `frontend/public/fonts/`.

```css
/* global.css */
@font-face {
  font-family: 'Inter';
  src: url('/fonts/Inter-Regular.woff2') format('woff2');
  font-weight: 400;
  font-display: swap;
}
@font-face {
  font-family: 'Inter';
  src: url('/fonts/Inter-Medium.woff2') format('woff2');
  font-weight: 500;
  font-display: swap;
}
@font-face {
  font-family: 'Inter';
  src: url('/fonts/Inter-Bold.woff2') format('woff2');
  font-weight: 700;
  font-display: swap;
}
```

### Design Tokens (tokens.css — complete, use these everywhere)
```css
:root {
  /* Backgrounds */
  --color-bg-primary:    #0d0d0f;
  --color-bg-surface:    #1a1a24;
  --color-bg-elevated:   #252535;

  /* Text */
  --color-text-primary:   #f0f0f5;
  --color-text-secondary: #8888a0;
  --color-text-tertiary:  #555568;

  /* Accent */
  --color-accent:     #1d9e75;
  --color-accent-dim: #0f6e56;

  /* Borders */
  --color-border:        #2a2a3a;
  --color-border-strong: #3a3a50;

  /* Sunrise animation (alarm-anchored only) */
  --sunrise-deep:  #3d0c02;
  --sunrise-red:   #7a2010;
  --sunrise-amber: #c45c10;
  --sunrise-gold:  #d4920a;
  --sunrise-warm:  #e8c870;
  --sunrise-day:   #f5e8c0;

  /* Typography */
  --font-family: 'Inter', system-ui, sans-serif;
  --font-size-xs:  12px;
  --font-size-sm:  14px;
  --font-size-md:  16px;
  --font-size-lg:  20px;
  --font-size-xl:  28px;
  --font-size-2xl: 48px;
  --font-size-3xl: 80px;
  --font-weight-normal: 400;
  --font-weight-medium: 500;
  --font-weight-bold:   700;

  /* Spacing */
  --space-xs: 4px;
  --space-sm: 8px;
  --space-md: 12px;
  --space-lg: 16px;
  --space-xl: 24px;

  /* Radius */
  --radius-sm:   6px;
  --radius-md:   10px;
  --radius-lg:   16px;
  --radius-full: 9999px;

  /* Layout */
  --nav-height:     36px;
  --content-height: 564px;
}
```

### Display States (4 states — implement all 4)
| State | Trigger | Brightness | UI |
|---|---|---|---|
| `night` | After configurable bedtime | 5% | Clock only, no nav, no overlays |
| `sunrise` | T-minus `sunrise_window_minutes` before alarm | 5%→100% ramp | Color animation, clock only |
| `normal` | Daytime / after alarm dismissed | 100% | Full dashboard |
| `dimmed` | After 10 min no touch | 30% | Current view, absorb first touch to wake |

---

## DATABASE SCHEMA

```sql
-- backend/database.py — create on startup
CREATE TABLE IF NOT EXISTS alarms (
  id                     INTEGER PRIMARY KEY AUTOINCREMENT,
  label                  TEXT    NOT NULL DEFAULT 'Alarm',
  time                   TEXT    NOT NULL,              -- "HH:MM" 24-hour
  days                   TEXT    NOT NULL DEFAULT '[]', -- JSON: ["mon","tue","wed","thu","fri"]
  enabled                INTEGER NOT NULL DEFAULT 1,
  one_time               INTEGER NOT NULL DEFAULT 0,    -- auto-disables after firing
  sound_file             TEXT    NOT NULL DEFAULT 'gentle_chime.mp3',
  sunrise_window_minutes INTEGER NOT NULL DEFAULT 30,
  last_fired             TEXT,                          -- ISO datetime, nullable
  created_at             TEXT    NOT NULL DEFAULT (datetime('now'))
);
```

Settings live in `backend/data/config.json` (not SQLite):
```json
{
  "weather": {
    "latitude": 32.7555,
    "longitude": -97.3308,
    "location_name": "Fort Worth, TX",
    "units": "fahrenheit"
  },
  "display": {
    "brightness": 100,
    "auto_dim_timeout_seconds": 600,
    "night_mode_start": "23:00",
    "night_mode_end": "06:00"
  },
  "news": { "sources": ["bbc", "reuters", "ap", "techcrunch"] },
  "photos": {
    "directory": "/home/pi/pidesk/photos",
    "slide_interval_seconds": 60
  },
  "alarms": { "default_sound": "gentle_chime.mp3" },
  "time_format": "12h"
}
```

---

## FUNCTIONAL REQUIREMENTS

### FR-01 Clock View
- Live time, updates every second. `--font-size-3xl`, bold. Seconds smaller below.
- Date: "Wednesday, March 20" format. `--font-size-lg`, `--color-text-secondary`.
- Time format (12hr/24hr) from settings.
- **Sunrise simulation**: Only runs when an alarm is `enabled=1`. Calculates T-minus to alarm time. If within `sunrise_window_minutes`: interpolates background color smoothly through the 6 `--sunrise-*` tokens. CSS transition on the root element inline style. Include a `SUNRISE_DEBUG` flag that compresses the window to 30 seconds for testing.
- Screen brightness ramps 5%→100% in sync with sunrise (Pi only, mock on Mac).
- **Alarm firing**: Backend APScheduler fires audio via `aplay` (Linux) or `afplay` (macOS for dev). Broadcasts `alarm:fired` WebSocket event. Frontend shows full-screen pulse overlay with dismiss + snooze (5/10/15 min) buttons.
- Bottom-left: current temp + WMO icon. Tappable → `/weather`.
- Bottom-right: next calendar event time + truncated title. Tappable → `/calendar`.
- Top-right: settings gear icon (44×44px) → `/settings`.

### FR-02 Weather View
- Layout: header (location + last updated) | current panel (top 40%) | hourly scroll (middle 25%) | weekly grid (bottom 30%). Fits in 564px total.
- Current panel: large WMO icon (~80px), temperature `--font-size-2xl`, 2×2 stat chips (feels-like, humidity, wind, UV).
- Hourly: horizontal scroll, ~60px items, current hour highlighted in `--color-accent`.
- Weekly: 7 equal-width columns, day/icon/high-low, no scroll.
- Tap hourly/daily → tooltip with precip %, wind, UV detail.
- API: **Open-Meteo** (`api.open-meteo.com`). Free, no API key. Cache 15 min.
- Build complete WMO code → icon + label mapping (all codes 0–99 that Open-Meteo uses).
- Units (°F/°C) from settings.

### FR-03 Calendar View
- FullCalendar React: Day, Week, Month views.
- Header: month/year (left), Day|Week|Month tabs (right), prev/next arrows.
- Events color-coded by Google Calendar.
- Tap event → bottom sheet with full details.
- Day view: timeline 6am–11pm, current time red line.
- Month view: event dots/chips, tap day → Day view.
- API: Google Calendar via OAuth2. Same Google account as Gmail. Cache 5 min.
- Backend OAuth: `GET /api/calendar/auth-url`, `GET /api/calendar/callback`. Token in `backend/data/google_token.json` (gitignored).
- OAuth scope: `calendar.events` (read+write) + `gmail.modify` in one consent.
- Settings "Connect Google Account" button → opens auth URL.

### FR-04 News View
- Filter chips: All | Tech | World | Science (configurable).
- Vertical scrollable cards. Fixed card height — never vary based on thumbnail.
- Card: thumbnail left (~80×80px) or colored brand-color placeholder if no image, headline bold 2-line max truncated, source + time muted.
- Tap card → expand detail with summary + source URL.
- Offline fallback: cached cards + "Last updated X ago" badge.
- API: RSS via `feedparser`. Sources: BBC, Reuters, AP, TechCrunch. Cache 30 min.

### FR-05 Photos View
- Fullscreen, `object-fit: cover`, no chrome visible.
- Cross-fade transition 600ms.
- Tap left 20% → prev. Tap right 20% → next. Tap center → toggle metadata overlay.
- Metadata overlay: bottom gradient, date (EXIF or filename fallback), location if available, auto-fades 3s.
- Progress bar or dots at top.
- Auto-advance interval from settings.
- Pre-load next photo in background.
- Backend: scan `photos/`, extract EXIF with Pillow, return sorted list.

### FR-06 Agent (Phase 6 — stub only in Phases 0–5)
- AgentOverlay component exists but is gated behind `AGENT_ENABLED = false`.
- Mic button visible in all views but shows "Coming soon" tooltip when tapped.
- Full implementation in Phase 6.

### FR-07 Settings View
- Sections: Alarms | Display | Weather | Calendar & Email | News | Photos | Agent (locked).
- **Alarms**: list with toggle/edit/delete, "+ Add Alarm" time-picker modal, touch-optimized.
- **Display**: brightness slider, sunrise window slider (15–90 min), night mode times, sound selector with tap-to-preview.
- **Weather**: location input, °F/°C toggle.
- **Calendar & Email**: Google account connect/disconnect, shows email when connected.
- **News**: source checkboxes.
- **Photos**: slide interval selector.
- **Agent**: greyed out, lock icon, "Available after hardware setup".
- Auto-save on change via `POST /api/settings`.

---

## NON-FUNCTIONAL REQUIREMENTS

| ID | Requirement |
|---|---|
| NFR-01 | View transitions under 300ms on Pi 5 |
| NFR-02 | Clock updates with no visible lag or jitter |
| NFR-03 | App auto-starts on Pi boot within 30 seconds |
| NFR-04 | Network loss: all local features remain functional |
| NFR-05 | No personal data sent externally beyond explicit API calls |
| NFR-06 | Agent pipeline latency target: under 5 seconds on Pi 5 + AI HAT |
| NFR-07 | Settings changes take effect without app restart |
| NFR-08 | App state persists across reboots |

---

## NAVIGATION & GLOBAL BEHAVIOR

### Vite Dev Proxy (required — without this, all API calls fail in dev)
```js
// vite.config.js
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api': 'http://localhost:8000',
      '/ws': { target: 'ws://localhost:8000', ws: true }
    }
  }
});
```

### Bottom Nav Bar
- Fixed 36px strip, all views. 6 icons: Clock, Weather, Calendar, News, Photos, Settings.
- Active icon: `--color-accent`.
- Photos view: nav bar overlays semi-transparently over the photo.
- Swipe conflict rule: only register swipe if `touchstart.clientY < (window.innerHeight - 36)`.

### Swipe Navigation
- Left swipe → next view. Right swipe → previous.
- Order: Clock ↔ Weather ↔ Calendar ↔ News ↔ Photos (wraps).
- Settings not in swipe rotation.
- Min horizontal distance: 50px. Max vertical drift: 30px.

### Inactivity Timer (implement in App.jsx Phase 0)
```js
const IDLE_MS = 10 * 60 * 1000;
let idleTimer;
const resetIdle = () => {
  clearTimeout(idleTimer);
  idleTimer = setTimeout(() => {
    navigate('/');
    setDisplayState('dimmed'); // Zustand action
  }, IDLE_MS);
};
document.addEventListener('touchstart', resetIdle);
resetIdle();
```
First touch in `dimmed` state: restore brightness, reset timer, absorb the touch (don't trigger navigation or buttons).

### Error Boundaries
```jsx
// ViewErrorBoundary.jsx — wrap every route
class ViewErrorBoundary extends React.Component {
  // On error: dark background, centered message, retry button (window.location.reload())
}
```

---

## ALARM SYSTEM

### APScheduler Setup
```python
from apscheduler.schedulers.asyncio import AsyncIOScheduler
scheduler = AsyncIOScheduler(misfire_grace_time=300)  # fire up to 5 min late after reboot
```

### Scheduling Logic
- Recurring: `CronTrigger(day_of_week='mon,tue', hour=7, minute=0)`
- One-time: `DateTrigger(run_date=datetime(...))`
- On fire: `play_alarm_sound(sound_file)` + broadcast `alarm:fired` WebSocket event + set `last_fired`
- One-time alarms: after firing, `UPDATE alarms SET enabled=0 WHERE id=?`

### Audio (platform-aware)
```python
import subprocess, platform
def play_alarm_sound(sound_file):
    path = f"frontend/public/sounds/{sound_file}"
    cmd = ["aplay", path] if platform.system() == "Linux" else ["afplay", path]
    subprocess.Popen(cmd)

def stop_alarm_sound():
    proc = "aplay" if platform.system() == "Linux" else "afplay"
    subprocess.run(["pkill", proc])
```

### Endpoints
- `GET /api/alarms` — list all
- `POST /api/alarms` — create
- `PUT /api/alarms/{id}` — update
- `DELETE /api/alarms/{id}` — delete
- `POST /api/alarms/dismiss` — stop audio, clear active alarm state
- `POST /api/alarms/snooze` body: `{"minutes": 5|10|15}` — stop audio, schedule one-time DateTrigger

---

## AGENT ARCHITECTURE (Design Now, Build Phase 6)

### Why Design Now
The agent sends commands to the UI and backend through a defined interface. Building that interface now means Phase 6 is purely additive — no retrofitting existing components.

### Tool Contract
```python
# agent/tools/__init__.py
TOOLS = [
  {
    "type": "function",
    "function": {
      "name": "switch_view",
      "description": "Switch the dashboard to a specific view",
      "parameters": {
        "type": "object",
        "properties": {
          "view": {"type": "string", "enum": ["clock","weather","calendar","news","photos","settings"]}
        },
        "required": ["view"]
      }
    }
  },
  # ... all tools
]
```

### Full Tool List
| Tool | Parameters | Returns |
|---|---|---|
| `switch_view` | `view: str` | `"Switched to {view} view"` |
| `set_alarm` | `time: str (HH:MM), label: str, days: list[str]` | `"Alarm set for {time}"` |
| `create_calendar_event` | `title, date, time, duration_minutes: int` | `"Event created"` |
| `list_calendar_events` | `date: str (optional)` | JSON list |
| `get_weather` | none | Natural language string |
| `read_emails` | `count: int, unread_only: bool` | List of summaries |
| `send_email` | `to, subject, body` | Triggers confirmation flow |
| `search_web` | `query: str` | Top 3 result summaries |
| `set_brightness` | `level: int (0-100)` | `"Brightness set to {level}%"` |

### send_email Confirmation Flow
`send_email` never fires immediately:
1. Tool returns a `confirm_token` (UUID)
2. Backend broadcasts `agent:confirm_required` WebSocket event
3. Frontend shows preview (to, subject, body preview) + 5-second countdown
4. No cancel within 5s → `POST /api/agent/confirm/{token}` → actually sends
5. Tap cancel → `DELETE /api/agent/confirm/{token}`

### WebSocket Event Schema
All agent ↔ frontend communication on `ws://localhost:8000/ws/agent`:
```
agent:listening         {}
agent:transcribed       { "text": string }
agent:thinking          {}
agent:tool_executing    { "tool": string, "args": object }
agent:response          { "text": string }
agent:error             { "message": string }
agent:dismissed         {}
agent:confirm_required  { "type": "send_email", "preview": {...}, "timeout_ms": 5000, "confirm_token": string }
command:switch_view     { "view": string }
alarm:fired             { "alarm_id": int, "label": string }
alarm:dismissed         {}
```

### AgentOverlay States
`idle` → `listening` → `processing` → `responding` → `confirming` → `idle`

Build all states in Phase 0. Gate with `const AGENT_ENABLED = false`.

---

## SECURITY RULES (never violate)

1. OAuth tokens → `backend/data/google_token.json`, gitignored, never in `.env`
2. No raw passwords anywhere — Gmail uses OAuth, not IMAP App Passwords
3. `.env` contains only `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, optional `NEWS_API_KEY`
4. FastAPI binds to `127.0.0.1` by default, not `0.0.0.0`
5. No personal data in logs (no email content, no calendar titles, no transcriptions)
6. `.env`, `backend/data/`, `photos/`, `node_modules/` all gitignored from day one

---

## DEVELOPMENT PHASES

### Phase 0 — Scaffolding (No Features)
**Deliverable**: Working navigation shell, design system, error boundaries, idle timer.

Checklist:
- [ ] Git repo + `.gitignore`
- [ ] Vite React frontend scaffolded + all dependencies installed
- [ ] `tokens.css` with complete token definitions
- [ ] `global.css` with Inter `@font-face` (download WOFF2 files first)
- [ ] `vite.config.js` with `/api` and `/ws` proxy
- [ ] `App.jsx`: router, idle timer, error boundaries, swipe handler, wake behavior
- [ ] `NavBar` component (36px, 6 icons, active state)
- [ ] Placeholder view components for all 6 views
- [ ] `AgentOverlay` shell (disabled, tooltip on tap)
- [ ] FastAPI `main.py`, `database.py`, `config.py`
- [ ] SQLite alarms table created on startup
- [ ] Default `config.json` created if missing
- [ ] Both `npm run dev` and `uvicorn main:app --reload` run without errors or CORS issues

### Phase 1 — Clock View & Alarm System
**Deliverable**: Sunrise alarm clock, fully functional.

Checklist:
- [ ] Static ClockView layout (visual design correct)
- [ ] Live time + date with correct formatting
- [ ] `SunriseEffect.js` with alarm-anchor logic + debug mode
- [ ] Weather + calendar overlays (mock data for now)
- [ ] FastAPI alarm router (CRUD endpoints)
- [ ] `alarm_scheduler.py` with APScheduler
- [ ] Audio playback (aplay/afplay platform-aware)
- [ ] WebSocket alarm:fired broadcast
- [ ] Settings — Alarms section complete
- [ ] Settings — Display section (sunrise window, sound selector)
- [ ] Dismiss + snooze working
- [ ] Brightness control mocked on Mac

### Phase 2 — Weather View
- [ ] Open-Meteo proxy endpoint with 15-min cache
- [ ] Complete WMO code mapping
- [ ] WeatherView layout (all 3 panels)
- [ ] `useWeather` hook with React Query
- [ ] `WeatherIcon` component
- [ ] Unit conversion
- [ ] Clock view weather overlay wired to real data
- [ ] Tap-to-expand tooltips

### Phase 3 — Calendar View
- [ ] Google Cloud Console project + OAuth credentials (manual step)
- [ ] `google_auth.py` service
- [ ] OAuth endpoints in `calendar.py` router
- [ ] Calendar events endpoint with 5-min cache
- [ ] `CalendarView` with FullCalendar (Day/Week/Month)
- [ ] Event detail bottom sheet
- [ ] Settings — Calendar section
- [ ] Clock view calendar overlay wired to real data
- [ ] Token expiry + re-auth handled

### Phase 4 — News View
- [ ] RSS feedparser backend with 30-min cache
- [ ] Source → category mapping + brand colors
- [ ] `NewsCard` component (fixed height, thumbnail fallback)
- [ ] `NewsView` (filter chips, scroll, expand)
- [ ] Offline cached fallback
- [ ] Settings — News section

### Phase 5 — Photos View
- [ ] `photos.py` backend (scan dir, EXIF extraction)
- [ ] `PhotosView` (fullscreen, cross-fade, tap zones)
- [ ] Metadata overlay with auto-fade
- [ ] Progress indicator
- [ ] Auto-advance + pre-loading
- [ ] EXIF missing gracefully handled
- [ ] Settings — Photos section

### Phase 6 — AI Agent (Hardware Required)
- [ ] Pi deployment + all Phase 0–5 features tested on hardware
- [ ] Ollama + Qwen2.5:3B installed
- [ ] Faster-Whisper installed + tested
- [ ] Piper TTS installed + tested
- [ ] openWakeWord installed + configured
- [ ] `stt.py`, `tts.py`, `wake_word.py` wrappers
- [ ] `llm.py` with Ollama client + tool dispatch
- [ ] All tools in `agent/tools/` implemented
- [ ] `daemon.py` main loop
- [ ] Confirmation endpoints for send_email
- [ ] `AGENT_ENABLED = true` in frontend
- [ ] All WebSocket event handlers wired
- [ ] Email confirmation flow in AgentOverlay
- [ ] systemd service for agent
- [ ] Tuned and tested

---

## PI DEPLOYMENT CHECKLIST (When Hardware Arrives)

```bash
# 1. Flash Pi OS 64-bit Bookworm, enable SSH + WiFi in Imager settings
# 2. ssh pi@pidesk.local
sudo apt update && sudo apt upgrade -y
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo bash -
sudo apt install -y nodejs nginx chromium-browser xinput-calibrator python3-pip python3-venv git

# 3. Clone and build
cd ~
git clone <repo-url> pidesk
cd pidesk/frontend && npm install && npm run build
cd ../backend && python3 -m venv venv && source venv/bin/activate && pip install -r requirements.txt

# 4. Configure Nginx
sudo cp infra/nginx.conf /etc/nginx/sites-available/pidesk
sudo ln -s /etc/nginx/sites-available/pidesk /etc/nginx/sites-enabled/
sudo rm -f /etc/nginx/sites-enabled/default
sudo nginx -t && sudo systemctl restart nginx

# 5. systemd service
sudo cp infra/services/pidesk-backend.service /etc/systemd/system/
sudo systemctl daemon-reload
sudo systemctl enable pidesk-backend
sudo systemctl start pidesk-backend

# 6. Kiosk autostart (add to LXDE autostart)
# infra/kiosk.sh:
# #!/bin/bash
# xset s off && xset -dpms && xset s noblank
# chromium-browser --kiosk --noerrdialogs --disable-infobars \
#   --no-first-run http://localhost
```

### Ongoing Dev Workflow
```bash
# Mac: develop → commit → push
git add . && git commit -m "feat: ..." && git push

# Pi: pull → rebuild if needed → restart
cd ~/pidesk && git pull
cd frontend && npm run build  # only if frontend changed
sudo systemctl restart pidesk-backend
```

---

## ABSOLUTE RULES — NEVER VIOLATE

1. **Never load fonts from CDN** — Pi has no internet in kiosk mode. Bundle Inter locally.
2. **Never hardcode hex colors** — always use CSS custom properties from `tokens.css`.
3. **Never omit the Vite proxy** — without it every API call fails with CORS in dev.
4. **Never commit secrets** — `.env`, `config.json`, `google_token.json`, `pidesk.db` all gitignored.
5. **Never let a broken view crash the app** — every view wrapped in `ViewErrorBoundary`.
6. **Never start Phase 6 without hardware** — the voice pipeline requires physical mic + speaker to tune.
7. **Never fire `send_email` without confirmation** — always use the 5-second staged preview.
8. **Never vary card heights based on content** — fixed heights with fallback content in News cards.
9. **Never use localStorage** — state is Zustand (in-memory) or FastAPI backend (persisted).
10. **Never register swipes in the nav bar zone** — check `touchstart.clientY` before swipe registration.
11. **Never skip ahead in phases** — complete and verify each phase before starting the next.
12. **Never write pseudocode or placeholder functions** — every function must do its actual job.

---

## HOW TO WORK WITH ME

- **Before starting any phase**: tell me your plan for that phase, ask if I have changes.
- **At decision points**: present options with tradeoffs, ask which to proceed with.
- **Write complete code**: no `// TODO`, no placeholder implementations, no `pass`.
- **After each major component**: tell me exactly how to verify it works.
- **One phase at a time**: wait for my confirmation before advancing.
- **Ambiguity**: ask rather than assume silently.
- **Commit format**: conventional commits (`feat:`, `fix:`, `chore:`, `refactor:`).

---

## FIRST TASK

Before writing any code:

1. Read this entire prompt carefully.
2. Recreate this specification md file once completed and ensure it will be ready to start phase 0 
2. Summarize the project in your own words — scope, goals, constraints, phasing.
3. List anything that is still unclear or that you want to confirm.
4. Present your detailed plan for Phase 0.
5. Wait for my go-ahead before writing the first line of code.
