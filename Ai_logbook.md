# AI Logbook

Date: March 3, 2026  
Project: `woman-health` (Next.js frontend + FastAPI backend)

---

## 1) Purpose
This logbook captures:
- Key runtime/build errors observed during development
- How each issue was mitigated
- The prompts used during this build/debug cycle

---

## 2) Error & Mitigation Timeline

### A. Frontend compile/import errors
**Error:** Next.js build failed due to unresolved `@/components/*` imports.  
**Root cause:** Path alias not configured correctly.  
**Mitigation:** Updated `jsconfig.json` alias mapping (`@/*` -> `./*`).  
**Outcome:** Frontend build passed.

### B. Stale Next.js chunk/runtime errors
**Error(s):**
- `Cannot find module './819.js'`
- Hot-update JSON 404
- Random gray/blank or loading-only page after refresh

**Root cause:** Stale `.next` cache + dev server state drift + multiple port/process conflicts.  
**Mitigation:**
- Stopped existing listeners on ports 3000/3001/3002
- Removed `.next`
- Restarted frontend with explicit path:  
  `npm --prefix "C:\Users\Akshaya\woman-health\woman-health-frontend" run dev -- --port 3000`
- Verified endpoints via HTTP 200

**Outcome:** Dashboard routes served correctly and compiled successfully.

### C. Wrong working directory errors for npm
**Error:** `ENOENT` for `package.json` from workspace root.  
**Root cause:** Running `npm run dev` in `C:\Users\Akshaya\woman-health` instead of frontend folder.  
**Mitigation:** Used `--prefix` or switched cwd to frontend.  
**Outcome:** Stable startup.

### D. Backend startup repeatedly failing (`uvicorn` exit code 1)
**Symptoms:** Backend often failed to start on port 8000; intermittent conflicts/old processes.  
**Mitigation:**
- Killed listeners on 8000
- Restarted with explicit interpreter and app-dir
- Installed missing dependencies (including websocket support)
- Added schema migration handling

**Outcome:** Backend endpoints were verified (register/login/predict/history and trend checks).

### E. SQLite schema mismatch after ORM migration
**Error:** `sqlite3.OperationalError: no such column: users.id`  
**Root cause:** Legacy sqlite schema differed from new SQLAlchemy model expectations.  
**Mitigation:** Added startup migration helper to detect legacy `users` table, recreate schema, and migrate records.  
**Outcome:** Registration/login/predict/history returned valid responses.

### F. Dashboard refresh stuck at loading text
**Error:** Page stuck on “Loading women health dashboard...”  
**Root cause:** Blocking initial loading state + async timing edge cases.  
**Mitigation:** Seeded immediate fallback dashboard data and reduced reliance on blocking guard behavior.  
**Outcome:** UI renders reliably even if live data is delayed.

### G. Pregnancy tab visibility confusion
**Issue:** Pregnancy tab not visible to non-pregnant users.  
**Mitigation:** Made tabs checkable for demo visibility and added dedicated pregnancy-tab behavior.  
**Outcome:** Tab available for panel/judge demo flow.

### H. Connection refused on browser refresh (`ERR_CONNECTION_REFUSED`)
**Error:** `localhost refused to connect`  
**Root cause:** Frontend server not running at refresh time.  
**Mitigation:** Restarted frontend and verified `http://127.0.0.1:3000` returns 200.  
**Outcome:** Refresh works once server is active.

### I. Alert escalation improvements
**Enhancement/Error prevention:** Needed SOS behavior for low-vital collapse scenarios.  
**Mitigation:** Added backend low-surge detection (all key vitals below thresholds), surfaced in API/WebSocket payloads, and wired frontend SOS popup + emergency contact/hospital notification language.  
**Outcome:** Critical low-surge now triggers SOS flow.

---

## 3) Major Feature Additions Delivered
- Login/Register flow and `/dashboard` route split
- Virtual doctor popup workflow
- SOS alert popup with geolocation + nearby hospitals
- WebSocket live risk streaming
- Category-specific dashboards (adult/teen/preteen/pregnant)
- Pregnancy tab + baby-size levitation UI
- Menstrual tab with cycle-day education + mood deduction from hemoglobin/estrogen signals
- SQLAlchemy-backed backend with longitudinal health readings + history/trend endpoints
- PostgreSQL-ready `database.py` scaffold

---

## 4) Prompt Log (Session)
Below is the prompt trail used during this project session (normalized from chat history).

1. “there are certain errors on the code ... please resolve”
2. “give me a detailed read me file”
3. “simulate a very high risk score ... get a notification”
4. “virtual doctor appointment ... dummy doctors ... wait until doctor joins”
5. “I need a sos alert ... notify patient and nearby hospital based on geo location”
6. “this is what I am seeing when I refresh ...”
7. “free port 3000 and run frontend on that port”
8. “simulate high risk in middle of live updates created using websockets”
9. “is there even a server for AI running?”
10. “create backend so registered users can login to see stats”
11. “how to check backend registered people data / where is database?”
12. Request for segmentation + longitudinal tracking + SQLAlchemy + `/history` + `/trend` + refined escalation
13. “how to check the pre teen and teen signal and how to check the proxy calls or alerts?”
14. “I need to show the judge panel all scenarios ... see teen and pregnant roles ... can I use xampp or postgresql?”
15. Request to enhance Next.js dashboard with separate category views and detailed pregnancy/teen modules
16. “I have got these errors during compilation please resolve those”
17. “please do the pregnancy part as a separate tab ... fruit levitating with weeks on top”
18. “this is what I am seeing when I refreshed the page”
19. “I don't see the pregnancy tab yet”
20. “add a menstrual tab ... phase education by cycle day ... deduce mood from hemoglobin and estrogen”
21. “remove this panel”
22. “when I refreshed I am getting this error what to do”
23. “could there also be a low surge attack ... also send sos to nearby hospitals and emergency contact”
24. “create the ai logbook ... in a .md file named Ai_logbook”

---

## 5) Current Operational Notes
- Frontend should be started from project path using `--prefix` to avoid cwd issues.
- Backend has had frequent process/port-state failures on 8000; verify listener before testing APIs.
- For demos, keep one active frontend server and avoid parallel stale instances.

---

## 6) Recommended Demo Startup Commands

### Frontend
```powershell
npm --prefix "C:\Users\Akshaya\woman-health\woman-health-frontend" run dev -- --port 3000
```

### Backend
```powershell
Set-Location "C:\Users\Akshaya\woman-health\women-health-backend"
python -m uvicorn main:app --host 127.0.0.1 --port 8000
```

---

## 7) File Status
Generated file: `Ai_logbook.md`
