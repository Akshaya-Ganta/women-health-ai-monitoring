# Women Health Monitoring System

A full-stack women health monitoring project with:

- **Frontend:** Next.js dashboard for metrics, risk status, and trends
- **Backend:** FastAPI service that predicts health risk using a trained ML model

This repository currently contains two folders:

- `woman-health-frontend` (UI)
- `women-health-backend` (API + model)

---

## 1) Features

### Frontend
- Responsive dashboard with:
  - Health metric cards (Hemoglobin, Estrogen, Vitamin Index, Heart Rate)
  - Risk banner (`Low`, `Medium`, `High`)
  - Trend charts using Recharts
  - High-risk alert popup
  - Sidebar and top navbar layout
- Polls backend every 30 seconds for updated prediction data
- Automatically falls back to mock data if backend is unavailable

### Backend
- FastAPI API with CORS enabled for `http://localhost:3000`
- `POST /predict` endpoint for risk prediction
- `GET /` health/info endpoint
- `GET /ngo/education/teens` endpoint for educational content
- Uses a saved ML model (`risk_model.pkl`) loaded with `joblib`

---

## 2) Tech Stack

### Frontend (`woman-health-frontend`)
- Next.js 14 (App Router)
- React 18
- Tailwind CSS
- Recharts

### Backend (`women-health-backend`)
- Python 3.10+
- FastAPI
- Uvicorn
- Pandas
- Scikit-learn
- Joblib

---

## 3) Project Structure

```text
woman-health/
├─ woman-health-frontend/
│  ├─ app/
│  │  ├─ globals.css
│  │  ├─ layout.jsx
│  │  └─ page.jsx
│  ├─ components/
│  │  ├─ AlertPopup.jsx
│  │  ├─ ChartSection.jsx
│  │  ├─ MetricCard.jsx
│  │  ├─ Navbar.jsx
│  │  ├─ RiskBanner.jsx
│  │  └─ Sidebar.jsx
│  ├─ lib/
│  │  └─ dashboardApi.js
│  ├─ jsconfig.json
│  ├─ package.json
│  └─ ...
└─ women-health-backend/
   ├─ main.py
   ├─ train_model.py
   ├─ risk_model.pkl
   └─ requirements.txt
```

---

## 4) Local Setup

## Prerequisites
- Node.js 18+
- npm 9+
- Python 3.10+
- pip

## A) Run Backend (FastAPI)

Open terminal in `women-health-backend`:

```bash
cd women-health-backend
```

Create and activate virtual environment (recommended):

```bash
python -m venv .venv
# Windows PowerShell
.\.venv\Scripts\Activate.ps1
```

Install dependencies:

```bash
pip install fastapi uvicorn pandas scikit-learn joblib
```

Start API server:

```bash
uvicorn main:app --reload --host 127.0.0.1 --port 8000
```

Backend will run at `http://127.0.0.1:8000`.

## B) Run Frontend (Next.js)

Open another terminal in `woman-health-frontend`:

```bash
cd woman-health-frontend
npm install
npm run dev
```

Frontend will run at `http://localhost:3000`.

---

## 5) API Contract

### `GET /`
Returns service status.

**Response example**
```json
{
  "message": "Women Health Risk API Running"
}
```

### `POST /predict`
Predicts health risk class and score.

**Request body**
```json
{
  "hemoglobin": 11.6,
  "estrogen": 145,
  "vitamin_index": 72,
  "heart_rate": 78,
  "age": 29
}
```

**Response body**
```json
{
  "risk_class": 1,
  "risk_label": "Medium",
  "risk_score": 46
}
```

### `GET /ngo/education/teens`
Returns educational topics for teens.

---

## 6) Frontend Data Flow

- `lib/dashboardApi.js` sends `POST /predict` to backend.
- If backend returns successfully:
  - Data source is marked as `live`
  - UI updates cards, charts, and risk banner
- If backend fails:
  - Mock fallback response is used
  - Data source is marked as `fallback`

---

## 7) Model Training

The model is trained by `women-health-backend/train_model.py` using synthetic data and saved as `risk_model.pkl`.

To retrain:

```bash
cd women-health-backend
python train_model.py
```

This overwrites `risk_model.pkl` with a newly trained model.

---

## 8) Build & Production

### Frontend

```bash
cd woman-health-frontend
npm run build
npm start
```

### Backend

For production, run FastAPI with a production process manager and stricter CORS settings.

---

## 9) Troubleshooting

- **Frontend shows fallback data**
  - Check backend is running on `127.0.0.1:8000`
  - Confirm CORS allows `http://localhost:3000`

- **`Module not found` for `@/...` imports**
  - Ensure `woman-health-frontend/jsconfig.json` includes:
    - `baseUrl: "."`
    - `paths: { "@/*": ["./*"] }`

- **Backend startup error about model file**
  - Ensure `risk_model.pkl` exists in `women-health-backend`
  - If missing, run `python train_model.py`

- **`requirements.txt` is empty**
  - Install dependencies manually (see setup section), or populate the file for team use.

---

## 10) Notes

- The frontend request payload currently includes an extra field (`bmi`) which the backend model does not use.
- The backend currently returns risk prediction fields; frontend merges prediction with local/mock metric + trend visualization data.

---

## 11) Quick Start (Minimal)

Run these in separate terminals:

```bash
# Terminal 1
cd women-health-backend
uvicorn main:app --reload --host 127.0.0.1 --port 8000
```

```bash
# Terminal 2
cd woman-health-frontend
npm install
npm run dev
```

Open `http://localhost:3000`.
