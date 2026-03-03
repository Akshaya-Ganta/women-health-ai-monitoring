import pandas as pd
import numpy as np
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import train_test_split
import joblib

np.random.seed(42)
data_size = 1000

data = pd.DataFrame({
    "hemoglobin": np.random.normal(12, 2, data_size),
    "estrogen": np.random.normal(150, 40, data_size),
    "vitamin_index": np.random.uniform(20, 100, data_size),
    "heart_rate": np.random.normal(75, 10, data_size),
    "age": np.random.randint(12, 45, data_size)
})

def label_risk(row):
    if row["hemoglobin"] < 10:
        return 2
    elif row["vitamin_index"] < 40:
        return 1
    else:
        return 0

data["risk_label"] = data.apply(label_risk, axis=1)

X = data.drop("risk_label", axis=1)
y = data["risk_label"]

X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2)

model = RandomForestClassifier()
model.fit(X_train, y_train)

joblib.dump(model, "risk_model.pkl")

print("Model trained and saved successfully.")