import asyncio
import random
import re
import sqlite3
from database import engine
from models import Base

Base.metadata.create_all(bind=engine)
from datetime import datetime
from pathlib import Path
from typing import Any, Literal

from fastapi.middleware.cors import CORSMiddleware
from fastapi import Depends, FastAPI, HTTPException, WebSocket, WebSocketDisconnect
from pydantic import BaseModel
import pandas as pd
import joblib
from sqlalchemy import Column, DateTime, Float, ForeignKey, Integer, String, create_engine
from sqlalchemy.orm import Session, declarative_base, relationship, sessionmaker

BASE_DIR = Path(__file__).resolve().parent
MODEL_PATH = BASE_DIR / "risk_model.pkl"
DB_PATH = BASE_DIR / "patients.db"
DATABASE_URL = f"sqlite:///{DB_PATH.as_posix()}"

engine = create_engine(DATABASE_URL, connect_args={"check_same_thread": False})
SessionLocal = sessionmaker(bind=engine, autocommit=False, autoflush=False)
Base = declarative_base()

model = joblib.load(MODEL_PATH)

UserCategory = Literal["preteens", "teen", "pregnant", "adult"]

HEMOGLOBIN_WARNING_DEFAULT = 11.0
HEMOGLOBIN_WARNING_PREGNANT = 10.5

HEMOGLOBIN_CRITICAL_LOW_DEFAULT = 8.0
HEMOGLOBIN_CRITICAL_LOW_PREGNANT = 8.5
HEMOGLOBIN_CRITICAL_HIGH = 17.0

HEART_RATE_CRITICAL_LOW = 45.0
HEART_RATE_CRITICAL_HIGH = 130.0

ESTROGEN_CRITICAL_LOW = 40.0
ESTROGEN_CRITICAL_HIGH = 350.0

ESTROGEN_WARNING_LOW_DEFAULT = 80.0
ESTROGEN_WARNING_HIGH_DEFAULT = 300.0
ESTROGEN_WARNING_LOW_PRETEENS = 50.0
ESTROGEN_WARNING_HIGH_PRETEENS = 420.0


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    patient_id = Column(String, unique=True, nullable=False, index=True)
    name = Column(String, nullable=False)
    phone = Column(String(10), nullable=False)
    user_category = Column(String, nullable=False, default="adult")

    readings = relationship("HealthReading", back_populates="user", cascade="all, delete-orphan")


class HealthReading(Base):
    __tablename__ = "health_readings"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False, index=True)
    hemoglobin = Column(Float, nullable=False)
    estrogen = Column(Float, nullable=False)
    vitamin_index = Column(Float, nullable=False)
    heart_rate = Column(Float, nullable=False)
    risk_score = Column(Float, nullable=False)
    risk_class = Column(Integer, nullable=False)
    alert_level = Column(Integer, nullable=False)
    timestamp = Column(DateTime, nullable=False, default=datetime.utcnow, index=True)

    user = relationship("User", back_populates="readings")


class HealthInput(BaseModel):
    user_id: str = "default_user"
    patient_id: str | None = None
    hemoglobin: float
    estrogen: float
    vitamin_index: float
    heart_rate: float
    age: int


class RegisterInput(BaseModel):
    patient_id: str
    phone_number: str
    name: str
    user_category: UserCategory = "adult"


class LoginInput(BaseModel):
    patient_id: str
    phone_number: str
    name: str


app = FastAPI()
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "http://localhost:8000",
        "http://127.0.0.1:8000",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def validate_phone_number(phone_number: str):
    if not re.fullmatch(r"\d{10}", phone_number):
        raise HTTPException(status_code=400, detail="Phone number must be exactly 10 digits")


def normalize_patient_id(data: HealthInput) -> str:
    if data.patient_id and data.patient_id.strip():
        return data.patient_id.strip()
    return data.user_id.strip() if data.user_id.strip() else "default_user"


def get_threshold_profile(user_category: UserCategory) -> dict[str, float | bool]:
    if user_category == "pregnant":
        return {
            "hemoglobin_warning_low": HEMOGLOBIN_WARNING_PREGNANT,
            "hemoglobin_critical_low": HEMOGLOBIN_CRITICAL_LOW_PREGNANT,
            "estrogen_warning_low": ESTROGEN_WARNING_LOW_DEFAULT,
            "estrogen_warning_high": ESTROGEN_WARNING_HIGH_DEFAULT,
            "use_estrogen_for_critical": True,
        }

    if user_category == "preteens":
        return {
            "hemoglobin_warning_low": HEMOGLOBIN_WARNING_DEFAULT,
            "hemoglobin_critical_low": HEMOGLOBIN_CRITICAL_LOW_DEFAULT,
            "estrogen_warning_low": ESTROGEN_WARNING_LOW_PRETEENS,
            "estrogen_warning_high": ESTROGEN_WARNING_HIGH_PRETEENS,
            "use_estrogen_for_critical": False,
        }

    if user_category == "teen":
        return {
            "hemoglobin_warning_low": HEMOGLOBIN_WARNING_DEFAULT,
            "hemoglobin_critical_low": HEMOGLOBIN_CRITICAL_LOW_DEFAULT,
            "estrogen_warning_low": ESTROGEN_WARNING_LOW_DEFAULT,
            "estrogen_warning_high": ESTROGEN_WARNING_HIGH_DEFAULT,
            "use_estrogen_for_critical": True,
        }

    return {
        "hemoglobin_warning_low": HEMOGLOBIN_WARNING_DEFAULT,
        "hemoglobin_critical_low": HEMOGLOBIN_CRITICAL_LOW_DEFAULT,
        "estrogen_warning_low": ESTROGEN_WARNING_LOW_DEFAULT,
        "estrogen_warning_high": ESTROGEN_WARNING_HIGH_DEFAULT,
        "use_estrogen_for_critical": True,
    }


def build_model_payload(payload: dict[str, Any]) -> dict[str, float]:
    return {
        "hemoglobin": payload["hemoglobin"],
        "estrogen": payload["estrogen"],
        "vitamin_index": payload["vitamin_index"],
        "heart_rate": payload["heart_rate"],
        "age": payload["age"],
    }


def calculate_risk_score(data: HealthInput, user_category: UserCategory) -> float:
    """
    Category-aware risk scoring:
    - Pregnant users tolerate slightly lower hemoglobin before warning.
    - Preteens use wider estrogen warning range to reduce false alerts.
    - Adult thresholds use standard baseline.
    """
    thresholds = get_threshold_profile(user_category)
    score = 0

    if data.hemoglobin < thresholds["hemoglobin_warning_low"]:
        score += 30
    if data.vitamin_index < 40:
        score += 25
    if data.estrogen < thresholds["estrogen_warning_low"] or data.estrogen > thresholds["estrogen_warning_high"]:
        score += 20
    if data.heart_rate < 60 or data.heart_rate > 100:
        score += 25

    return float(min(score, 100))


def run_prediction(payload: dict[str, Any], user_category: UserCategory) -> tuple[int, float]:
    input_df = pd.DataFrame([build_model_payload(payload)])
    prediction = model.predict(input_df)[0]
    risk_score = calculate_risk_score(HealthInput(**payload), user_category)
    return int(prediction), float(risk_score)


def check_critical_conditions(data: HealthInput, user_category: UserCategory) -> tuple[bool, bool, str | None]:
    """
    Medical escalation logic for critical extremes:
    - LOW criticals can indicate perfusion collapse or severe deficiency.
    - HIGH criticals can indicate acute cardiovascular/endocrine stress.
    - For preteens, estrogen alone does not trigger escalation to reduce over-alerting.
    """
    thresholds = get_threshold_profile(user_category)

    hemo_low = data.hemoglobin < thresholds["hemoglobin_critical_low"]
    hemo_high = data.hemoglobin > HEMOGLOBIN_CRITICAL_HIGH

    heart_low = data.heart_rate < HEART_RATE_CRITICAL_LOW
    heart_high = data.heart_rate > HEART_RATE_CRITICAL_HIGH

    estrogen_low = data.estrogen < ESTROGEN_CRITICAL_LOW
    estrogen_high = data.estrogen > ESTROGEN_CRITICAL_HIGH

    critical_low = hemo_low or heart_low
    critical_high = hemo_high or heart_high

    if thresholds["use_estrogen_for_critical"]:
        critical_low = critical_low or estrogen_low
        critical_high = critical_high or estrogen_high

    critical_type: str | None = None
    if critical_high:
        critical_type = "HIGH"
    elif critical_low:
        critical_type = "LOW"

    return critical_high, critical_low, critical_type


def check_low_surge_attack(data: HealthInput, user_category: UserCategory) -> bool:
    """
    Detects a low-surge event when all monitored vitals are below baseline.
    This captures severe low-end collapse patterns that require immediate SOS.
    """
    thresholds = get_threshold_profile(user_category)

    return (
        data.hemoglobin < thresholds["hemoglobin_warning_low"]
        and data.estrogen < thresholds["estrogen_warning_low"]
        and data.vitamin_index < 40
        and data.heart_rate < 60
    )


def has_three_consecutive_high_risk(db: Session, user: User, current_risk_class: int) -> bool:
    if current_risk_class != 2:
        return False

    previous_two = (
        db.query(HealthReading.risk_class)
        .filter(HealthReading.user_id == user.id)
        .order_by(HealthReading.timestamp.desc())
        .limit(2)
        .all()
    )
    if len(previous_two) < 2:
        return False

    return all(row.risk_class == 2 for row in previous_two)


def determine_alert_level(
    risk_class: int,
    risk_score: float,
    critical_high: bool,
    critical_low: bool,
    three_consecutive_high_risk: bool,
    low_surge_attack: bool,
) -> tuple[int, bool]:
    """
    Alert escalation levels:
    0 -> Normal
    1 -> Warning
    2 -> High Risk
    3 -> Critical (Immediate SOS)

    SOS is triggered when:
    - A critical high/low state is detected, or
    - 3 consecutive high-risk readings are observed.
    """
    if critical_high or critical_low or three_consecutive_high_risk or low_surge_attack:
        return 3, True

    if risk_class == 2:
        return 2, False

    if risk_score > 50:
        return 1, False

    return 0, False


def serialize_reading(reading: HealthReading) -> dict[str, Any]:
    return {
        "timestamp": reading.timestamp.isoformat(),
        "hemoglobin": reading.hemoglobin,
        "estrogen": reading.estrogen,
        "vitamin_index": reading.vitamin_index,
        "heart_rate": reading.heart_rate,
        "risk_score": reading.risk_score,
        "risk_class": reading.risk_class,
        "alert_level": reading.alert_level,
    }


def get_latest_stats(db: Session, user_id: int) -> dict[str, Any] | None:
    latest = (
        db.query(HealthReading)
        .filter(HealthReading.user_id == user_id)
        .order_by(HealthReading.timestamp.desc())
        .first()
    )
    if latest is None:
        return None

    return {
        "risk_class": latest.risk_class,
        "risk_score": latest.risk_score,
        "alert_level": latest.alert_level,
        "updated_at": latest.timestamp.isoformat(),
    }


def migrate_legacy_schema_if_required():
    """
    Migrates legacy sqlite schema used by earlier backend versions.
    Legacy table `users` used `patient_id` as primary key without integer `id`.
    New ORM requires `id` for relationships with `health_readings`.
    """
    connection = sqlite3.connect(DB_PATH)
    cursor = connection.cursor()

    users_exists = cursor.execute(
        "SELECT name FROM sqlite_master WHERE type='table' AND name='users'"
    ).fetchone()

    if not users_exists:
        connection.close()
        return

    columns = cursor.execute("PRAGMA table_info(users)").fetchall()
    column_names = {column[1] for column in columns}

    if "id" in column_names and "phone" in column_names:
        connection.close()
        return

    legacy_users = cursor.execute(
        "SELECT patient_id, name, phone_number FROM users"
    ).fetchall()

    cursor.execute("DROP TABLE IF EXISTS health_readings")
    cursor.execute("DROP TABLE IF EXISTS patient_stats")
    cursor.execute("DROP TABLE IF EXISTS users")
    connection.commit()
    connection.close()

    Base.metadata.create_all(bind=engine)

    session = SessionLocal()
    try:
        for patient_id, name, phone_number in legacy_users:
            session.add(
                User(
                    patient_id=patient_id,
                    name=name,
                    phone=phone_number,
                    user_category="adult",
                )
            )
        session.commit()
    finally:
        session.close()


@app.on_event("startup")
def on_startup():
    migrate_legacy_schema_if_required()
    Base.metadata.create_all(bind=engine)


@app.get("/")
def home():
    return {"message": "Women Health Risk API Running"}


@app.post("/register")
def register_user(data: RegisterInput, db: Session = Depends(get_db)):
    validate_phone_number(data.phone_number)

    existing_user = db.query(User).filter(User.patient_id == data.patient_id).first()
    if existing_user is not None:
        raise HTTPException(status_code=409, detail="Patient ID already registered")

    user = User(
        patient_id=data.patient_id,
        phone=data.phone_number,
        name=data.name.strip(),
        user_category=data.user_category,
    )
    db.add(user)
    db.commit()

    return {
        "message": "Registration successful",
        "patient_id": user.patient_id,
        "user_category": user.user_category,
    }


@app.post("/login")
def login_user(data: LoginInput, db: Session = Depends(get_db)):
    validate_phone_number(data.phone_number)

    user = db.query(User).filter(User.patient_id == data.patient_id).first()
    if user is None:
        raise HTTPException(status_code=404, detail="User not found. Please register first")

    if user.phone != data.phone_number or user.name.strip().lower() != data.name.strip().lower():
        raise HTTPException(status_code=401, detail="Invalid login credentials")

    return {
        "message": "Login successful",
        "patient_id": user.patient_id,
        "name": user.name,
        "user_category": user.user_category,
        "stats": get_latest_stats(db, user.id),
    }


@app.post("/predict")
def predict(data: HealthInput, db: Session = Depends(get_db)):
    payload = data.model_dump()
    patient_id = normalize_patient_id(data)

    user = db.query(User).filter(User.patient_id == patient_id).first()
    user_category: UserCategory = user.user_category if user is not None else "adult"

    risk_class, risk_score = run_prediction(payload, user_category)
    critical_high, critical_low, critical_type = check_critical_conditions(data, user_category)
    low_surge_attack = check_low_surge_attack(data, user_category)

    three_consecutive_high_risk = False
    if user is not None:
        three_consecutive_high_risk = has_three_consecutive_high_risk(db, user, risk_class)

    alert_level, sos_triggered = determine_alert_level(
        risk_class,
        risk_score,
        critical_high,
        critical_low,
        three_consecutive_high_risk,
        low_surge_attack,
    )

    if low_surge_attack:
        critical_type = "LOW_SURGE"

    if user is not None:
        reading = HealthReading(
            user_id=user.id,
            hemoglobin=data.hemoglobin,
            estrogen=data.estrogen,
            vitamin_index=data.vitamin_index,
            heart_rate=data.heart_rate,
            risk_score=risk_score,
            risk_class=risk_class,
            alert_level=alert_level,
        )
        db.add(reading)
        db.commit()

    return {
        "risk_class": risk_class,
        "risk_score": risk_score,
        "alert_level": alert_level,
        "critical_type": critical_type,
        "low_surge_attack": low_surge_attack,
        "sos_triggered": sos_triggered,
    }


@app.get("/history/{patient_id}")
def get_history(patient_id: str, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.patient_id == patient_id).first()
    if user is None:
        raise HTTPException(status_code=404, detail="Patient not found")

    readings = (
        db.query(HealthReading)
        .filter(HealthReading.user_id == user.id)
        .order_by(HealthReading.timestamp.desc())
        .limit(20)
        .all()
    )

    return {
        "patient_id": patient_id,
        "count": len(readings),
        "readings": [serialize_reading(reading) for reading in readings],
    }


@app.get("/trend/{patient_id}")
def get_trend(patient_id: str, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.patient_id == patient_id).first()
    if user is None:
        raise HTTPException(status_code=404, detail="Patient not found")

    readings_desc = (
        db.query(HealthReading)
        .filter(HealthReading.user_id == user.id)
        .order_by(HealthReading.timestamp.desc())
        .limit(20)
        .all()
    )
    readings = list(reversed(readings_desc))

    return {
        "timestamps": [reading.timestamp.isoformat() for reading in readings],
        "hemoglobin": [reading.hemoglobin for reading in readings],
        "heart_rate": [reading.heart_rate for reading in readings],
        "risk_score": [reading.risk_score for reading in readings],
    }


def create_live_payload(
    tick: int,
    simulate_high_risk: bool,
    simulate_low_surge: bool,
    high_risk_tick: int,
    low_surge_tick: int,
) -> dict[str, Any]:
    is_high_risk_tick = simulate_high_risk and tick == high_risk_tick
    is_low_surge_tick = simulate_low_surge and tick == low_surge_tick

    if is_low_surge_tick:
        sample = {
            "user_id": "live_stream_user",
            "patient_id": "live_stream_user",
            "hemoglobin": 8.6,
            "estrogen": 62.0,
            "vitamin_index": 24.0,
            "heart_rate": 52.0,
            "age": 29,
        }
    elif is_high_risk_tick:
        sample = {
            "user_id": "live_stream_user",
            "patient_id": "live_stream_user",
            "hemoglobin": 8.2,
            "estrogen": 48.0,
            "vitamin_index": 22.0,
            "heart_rate": 118.0,
            "age": 29,
        }
    else:
        sample = {
            "user_id": "live_stream_user",
            "patient_id": "live_stream_user",
            "hemoglobin": round(random.uniform(11.1, 12.6), 1),
            "estrogen": round(random.uniform(120, 190), 1),
            "vitamin_index": round(random.uniform(58, 88), 1),
            "heart_rate": round(random.uniform(72, 90), 1),
            "age": 29,
        }

    data = HealthInput(**sample)
    risk_class, risk_score = run_prediction(sample, "adult")
    critical_high, critical_low, critical_type = check_critical_conditions(data, "adult")
    low_surge_attack = check_low_surge_attack(data, "adult")
    alert_level, sos_triggered = determine_alert_level(
        risk_class,
        risk_score,
        critical_high,
        critical_low,
        False,
        low_surge_attack,
    )

    if low_surge_attack:
        critical_type = "LOW_SURGE"

    return {
        "risk_class": risk_class,
        "risk_score": risk_score,
        "metrics": sample,
        "event": "simulated_low_surge" if is_low_surge_tick else "simulated_high_risk" if is_high_risk_tick else "normal_update",
        "alert_level": alert_level,
        "critical_type": critical_type,
        "low_surge_attack": low_surge_attack,
        "sos_triggered": sos_triggered,
    }


@app.websocket("/ws/live-risk")
async def live_risk_stream(websocket: WebSocket):
    await websocket.accept()

    query = websocket.query_params
    simulate_high_risk = query.get("simulate_high_risk", "true").lower() in {"1", "true", "yes"}
    simulate_low_surge = query.get("simulate_low_surge", "true").lower() in {"1", "true", "yes"}
    high_risk_tick = int(query.get("high_risk_tick", "4"))
    low_surge_tick = int(query.get("low_surge_tick", "7"))
    interval_seconds = float(query.get("interval_seconds", "6"))

    history: list[dict[str, Any]] = []
    tick = 0

    try:
        while True:
            tick += 1
            payload = create_live_payload(
                tick,
                simulate_high_risk,
                simulate_low_surge,
                high_risk_tick,
                low_surge_tick,
            )

            history.append(payload["metrics"])
            if len(history) > 7:
                history.pop(0)

            payload["trends"] = {
                "hemoglobin": [
                    {"day": f"T{index + 1}", "hemoglobin": row["hemoglobin"]}
                    for index, row in enumerate(history)
                ],
                "vitals": [
                    {"day": f"T{index + 1}", "value": row["heart_rate"]}
                    for index, row in enumerate(history)
                ],
            }

            await websocket.send_json(payload)
            await asyncio.sleep(interval_seconds)
    except WebSocketDisconnect:
        return


@app.get("/ngo/education/teens")
def teen_education_content():
    return {
        "topics": [
            {
                "title": "Understanding Menstrual Cycle",
                "content": "The menstrual cycle typically lasts 21–35 days. Hormones regulate ovulation and menstruation.",
            },
            {
                "title": "Menstrual Hygiene",
                "content": "Change sanitary products every 4-6 hours and maintain proper hygiene to prevent infections.",
            },
            {
                "title": "Anemia Awareness",
                "content": "Iron deficiency is common in adolescent girls. Include iron-rich foods like spinach and lentils.",
            },
        ]
    }