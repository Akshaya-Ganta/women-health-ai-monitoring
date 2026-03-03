from sqlalchemy import Column, Integer, String, Float, DateTime, ForeignKey
from datetime import datetime
from database import Base
from sqlalchemy import Text

class LabReport(Base):
    __tablename__ = "lab_reports"

    id = Column(Integer, primary_key=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    report_name = Column(String)
    report_type = Column(String)  # e.g., Blood Test, Hormone Panel
    file_path = Column(Text)      # Path where file is stored
    uploaded_at = Column(DateTime, default=datetime.utcnow)


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    patient_id = Column(String, unique=True, index=True)
    name = Column(String)
    phone = Column(String)
    user_category = Column(String)


class HealthReading(Base):
    __tablename__ = "health_readings"

    id = Column(Integer, primary_key=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    hemoglobin = Column(Float)
    estrogen = Column(Float)
    vitamin_index = Column(Float)
    heart_rate = Column(Float)
    risk_score = Column(Float)
    risk_class = Column(Integer)
    alert_level = Column(Integer)
    timestamp = Column(DateTime, default=datetime.utcnow)