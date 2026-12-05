# Master Mindz — Excel & VBA Mastery Landing Page

Static landing page for the **Excel & VBA Mastery** 10-week (40-hour) weekend live course by **Master Mindz IT Solutions**. Built with plain HTML5, CSS3, and vanilla JavaScript — no bundler, build step, or backend server required.

Includes:
- Bilingual **English / தமிழ் (Tamil)** toggle.
- **3D Living Robot Companion ("Aron")** built with Three.js (`r128`), featuring the official Master Mindz orbital chest badge, walking/jogging/waving/spinning/jumping/resting animations, drag-to-rotate, and floating speech bubbles.
- **Interactive FAQ Chatbot** (`#mmChat`) with inline suggested questions and an AI-endpoint hook.
- **Student Registration Form** (`#regForm`) and **Free Demo Class Form** (`#leadForm`) connected to **Google Apps Script → Google Sheets** (downloadable as an Excel `.xlsx` file).

---

## Complete File Structure & Purpose

```text
master_mindz/
├── index.html                                  # Main landing page markup, modals, 3D canvas & chatbot UI
├── README.md                                   # Project documentation (this file)
├── css/
│   └── styles.css                              # All page styles, responsive rules, 3D canvas & chatbot styling
├── js/
│   ├── main.js                                 # Site config, form validation/submission, EN/TA toggle, countdown, chatbot
│   └── robot3d.js                              # Three.js 3D robot ("Aron") geometry, animation routines & pointer interaction
└── assets/
    ├── demo.mp4                                # Course demo class video (referenced by CONFIG.demoVideo)
    ├── favicon.png                             # Browser tab favicon
    ├── logo.png                                # Full Master Mindz brand logo (used in OG/meta & header/footer)
    ├── logo-icon.png                           # Square Master Mindz orbital icon (apple-touch-icon & chatbot avatar)
    ├── logo-icon-transparent.png               # Transparent orbital icon variant
    ├── robot-mascot.png                        # Legacy 2D robot mascot asset (unused backup)
    ├── glosst green robot sticker sheet 2.png  # Original 15-pose robot sticker sheet (backup)
    ├── robot3d/
    │   └── three.min.js                        # Local Three.js r128 library (MIT License) for offline/GitHub Pages use
    ├── robot/                                  # 15 extracted 2D PNG robot poses (kept as backup assets)
    │   ├── robot-announcing.png
    │   ├── robot-excited.png
    │   ├── robot-flying.png
    │   ├── robot-greeting.png
    │   ├── robot-happy.png
    │   ├── robot-heart.png
    │   ├── robot-idle.png
    │   ├── robot-jumping.png
    │   ├── robot-pointing.png
    │   ├── robot-running.png
    │   ├── robot-sitting.png
    │   ├── robot-thinking.png
    │   ├── robot-walking.png
    │   ├── robot-waving.png
    │   └── robot-winking.png
    ├── blue_logo/                              # Alternate blue brand logo assets (backup)
    │   ├── favicon.png
    │   ├── logo-icon.png
    │   └── logo.png
    └── green_logo/                             # Alternate green brand logo assets (backup)
        ├── favicon.png
        ├── logo-icon-transparent.png
        ├── logo-icon.png
        └── logo.png
```

### Detailed File Breakdown

| File | Role |
| --- | --- |
| `index.html` | Single-page HTML document containing hero, syllabus, projects, bonuses, FAQ, `#regDlg` registration modal, `#leadDlg` demo lead modal, `<canvas id="aron3d">`, `#mmBotBubble`, and `#mmChat`. Loads `three.min.js`, `robot3d.js`, and `main.js` with `defer`. |
| `css/styles.css` | Complete stylesheet including design tokens, responsive breakpoints (`900px`, `760px`), `#aron3d` fixed bottom positioning (above `.sticky` mobile bar on `<=760px`), `.mm-bot-bubble`, and `#mmChat` window styles. |
| `js/main.js` | Holds `CONFIG`, WhatsApp link builder, mobile nav, smooth scroll, IST weekly batch countdown, `submitToFormService()`, `#leadForm` & `#regForm` handlers, animated counters, 3D card tilt, EN/தமிழ் translation dictionary (`TA`), and `MasterMindzChatbot` (`window.mmAron`). |
| `js/robot3d.js` | Procedural Three.js 3D robot ("Aron") with studio lighting, orbital chest badge texture, 4 facial expressions (`smile`, `open`, `joy`, `blink`), IK legs, routine scheduler (`walk`, `wave`, `spin`, `jog`, `jump`, `rest`), document-level hit-testing (`pointer-events: none` on canvas so page clicks are never blocked), and `#mmBotBubble` positioning. |
| `assets/robot3d/three.min.js` | Self-hosted Three.js `r128` minified bundle (`603 KB`) so the 3D robot renders without external CDN requests. |
| `assets/demo.mp4` | Local MP4 demo video (`~11.7 MB`) played after submitting `#leadForm` when `CONFIG.gateDemo` is `true`. |
| `assets/robot/*.png` | 15 individual 2D robot pose PNGs retained as backup assets. |

---

## Dependencies

### Build / Package Dependencies
- **None.** There is no `package.json`, `node_modules`, bundler, or CSS preprocessor.

### Bundled Client-Side Libraries
- **Three.js `r128`** (`./assets/robot3d/three.min.js`, MIT License) — loaded locally via `<script defer>`.

### External Runtime Services (Browser)
- **Google Fonts** (`Fraunces`, `Poppins`, `JetBrains Mono`) — loaded from `fonts.googleapis.com` in `index.html` (falls back to system fonts if offline).
- **Google Apps Script Web App** — receives form `POST` submissions from `js/main.js` and writes rows to Google Sheets.
- **WhatsApp (`https://wa.me/...`)** — opens pre-filled WhatsApp chat links using `CONFIG.whatsapp`.
- **WebGL** — required by `THREE.WebGLRenderer` in `js/robot3d.js` (if unavailable, `#aron3d` hides gracefully while the rest of the site and `#mmChat` continue working).

---

## User Forms & Where Data Is Stored

All form logic lives in `js/main.js` and submits through `submitToFormService(payload)` to `CONFIG.formEndpointOrAccessKey`.

### 1. Student Registration Form (`#regForm` in `#regDlg`)
Opened by clicking **Enroll Now**, `#payBtn`, or `#regOpen`.

**Form Fields & Validation:**
- `name` (required, min 2 characters)
- `dob` (optional date, `max` set dynamically to today's local date)
- `gender` (optional radio: Male / Female / Other)
- `email` (required, validated with `/^\S+@\S+\.\S+$/`)
- `phone` (required, 10–13 digits)
- `course` (required select dropdown)
- `address` (optional textarea)
- `botcheck` (hidden honeypot checkbox to filter bots)

**JSON Payload Sent:**
```json
{
  "subject": "New Course Registration - Master Mindz",
  "name": "...",
  "dob": "YYYY-MM-DD",
  "date": "YYYY-MM-DD",
  "gender": "...",
  "email": "...",
  "phone": "...",
  "course": "...",
  "address": "...",
  "botcheck": false
}
```

### 2. Free Demo Class Form (`#leadForm` in `#leadDlg`)
Opened when clicking **Free demo class** (if `CONFIG.gateDemo` is `true`).

**Form Fields & Validation:**
- `name` (required)
- `phone` (required, 10–13 digits)
- `email` (optional, validated if provided)
- `botcheck` (hidden honeypot checkbox)

**JSON Payload Sent:**
```json
{
  "subject": "New Free Demo Request - Master Mindz",
  "name": "...",
  "phone": "...",
  "email": "...",
  "course": "Excel & VBA Mastery (free demo class)",
  "botcheck": false
}
```
- Also stores `localStorage.setItem("mm_lead", "1")` in the visitor's browser so returning visitors aren't prompted again for the demo video.

### 3. Aron Interactive Chatbot (`#mmChatForm`)
- Runs 100% client-side using `FAQ_ANSWERS` in `js/main.js` (no conversation data is stored on a server).
- Ready for future AI backend integration via `BOT_CONFIG.aiEndpoint` in `js/main.js`.

### Where Submitted Form Data Is Stored
In `js/main.js`, `CONFIG.formEndpointOrAccessKey` is configured with a **Google Apps Script Web App URL**:
```text
https://script.google.com/macros/s/AKfycbw_dKAvCdwwdUmb17aW56-_RU2sgbVeV2dxmHZJmzukTsa0XM39ep5aglUlWodAUXCz/exec
```
When a visitor submits `#regForm` or `#leadForm`:
1. `submitToFormService()` sends a `POST` request with `mode: "no-cors"` and `Content-Type: "text/plain"` (required by Google Apps Script to avoid CORS preflight blocks on static sites).
2. The Google Apps Script `doPost(e)` handler parses `JSON.parse(e.postData.contents)` and appends a new row to its bound **Google Sheet** in Google Drive.

*(Alternative backends: `submitToFormService()` also supports a Web3Forms access key or a Formspree `https://...` URL if you replace `CONFIG.formEndpointOrAccessKey`.)*

---

## Where & How to Get the Excel File (`.xlsx`)

Because form submissions are written into the **Google Sheet** linked to the Google Apps Script Web App above, you can view live registrations and download them as an Excel file at any time:

### Option A: Download Directly from Google Sheets (Recommended)
1. Open [Google Sheets](https://sheets.google.com/) or [Google Drive](https://drive.google.com/) using the **Google account that owns the Apps Script project**.
2. Open the registration/leads spreadsheet connected to your Apps Script.
   - *Not sure which Sheet it writes to?* Go to [script.google.com](https://script.google.com/), open the Master Mindz Apps Script project, and check `Code.gs` (`SpreadsheetApp.openById("...")` or `SpreadsheetApp.getActiveSpreadsheet()`). If it is a container-bound script, click the **Spreadsheet** icon or open the parent Google Sheet from Google Drive.
3. In the Google Sheet menu, click:
   **File → Download → Microsoft Excel (`.xlsx`)** (or **Comma Separated Values (`.csv`)**).
4. Save the `.xlsx` file to your computer and open it in Microsoft Excel.

### Option B: If You Move to a New Google Account / New Sheet
1. Create a new Google Sheet in Google Drive.
2. Click **Extensions → Apps Script**.
3. Write a `doPost(e)` function that parses `JSON.parse(e.postData.contents)` and calls `sheet.appendRow([...])` for the fields (`date`, `subject`, `name`, `phone`, `email`, `dob`, `gender`, `course`, `address`).
4. Click **Deploy → New deployment → Web app**:
   - **Execute as:** Me
   - **Who has access:** Anyone
5. Copy the generated `/exec` URL and paste it into `CONFIG.formEndpointOrAccessKey` at the top of `js/main.js`.

---

## Site Configuration (`js/main.js`)

Edit the `CONFIG` object at lines `2–17` of `js/main.js`:
- `whatsapp` & `phoneDisplay`: WhatsApp number (`917010895474`) and display phone (`+91 70105 95474`).
- `batchDay` & `batchTime`: Weekly countdown target in IST (`6` = Saturday, `"10:00"`).
- `seatsLeft` & `seatsTotal`: Set `seatsLeft` to a number (e.g., `5`) to show the seats-remaining bar, or `null` to hide it.
- `demoVideo` & `demoPoster`: Path (`./assets/demo.mp4`) or video URL. Set `""` to hide the demo section.
- `gateDemo`: `true` requires `#leadForm` before playing the demo video; `false` plays directly.
- `formEndpointOrAccessKey`: Google Apps Script `/exec` URL, Web3Forms key, or Formspree URL.
- `reviews`: Array of `{ name, role, text }` objects for student testimonials.

---

## Local Preview & Deployment

### Local Preview
Because all paths are relative (`./css/styles.css`, `./js/...`, `./assets/...`), you can open `index.html` directly or serve it locally:

```bash
# Python 3
python -m http.server 8080

# Or Node.js
npx serve .
```

Then visit `http://localhost:8080`.

### Deploying to GitHub Pages
1. Push `index.html`, `css/`, `js/`, `assets/`, and `README.md` to your GitHub repository branch (e.g., `main`).
2. Open **Settings → Pages** in the repository.
3. Set **Source** to **Deploy from a branch**, select `main` and `/ (root)`, and click **Save**.
4. Your live site will publish at `https://<username>.github.io/<repository-name>/`.
