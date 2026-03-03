# Women Health Monitoring Dashboard

Professional women health monitoring dashboard built with Next.js (App Router), React, Tailwind CSS, and Recharts.

## Tech Stack
- Next.js 14 (App Router)
- React 18
- Tailwind CSS
- Recharts

## Run Locally
1. Install Node.js (LTS) and npm.
2. From this folder run:
   - `npm install`
   - `npm run dev`
3. Open `http://localhost:3000`

## Backend API
The dashboard calls:
- `POST http://127.0.0.1:8000/predict`

If the backend is unavailable, the dashboard automatically uses mock fallback data.

## Project Structure

```text
app/
  globals.css
  layout.jsx
  page.jsx
components/
  AlertPopup.jsx
  ChartSection.jsx
  MetricCard.jsx
  Navbar.jsx
  RiskBanner.jsx
  Sidebar.jsx
lib/
  dashboardApi.js
```
