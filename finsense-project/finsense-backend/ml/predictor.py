import logging
import os
import joblib
from prophet import Prophet

logger = logging.getLogger("finsense.ml_predictor")

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
MODEL_PATH = os.path.join(BASE_DIR, "artifacts/models/prophet_expenses.joblib")


class ModelWrapper:
    def __init__(self):
        self.model: Prophet | None = None
        self.is_loaded = False

    def load(self):
        if not os.path.exists(MODEL_PATH):
            logger.warning(f"ML Artifacts not found at {MODEL_PATH}. Prediction disabled.")

            self.model = None
            self.is_loaded = False
            return

        try:
            logger.info(f"Loading ML model from {MODEL_PATH}...")

            self.model = joblib.load(MODEL_PATH)
            self.is_loaded = True

            logger.info("ML Prophet Model loaded successfully.")
        except Exception as e:
            logger.error(f"Failed to load ML model: {e}")

            self.is_loaded = False

    def reload(self):
        self.load()

    def predict_next_months(self, periods: int = 6):
        if not self.is_loaded or self.model is None:
            self.load()

            if not self.is_loaded:
                return None

        try:
            future = self.model.make_future_dataframe(periods=periods, freq='MS')
            forecast = self.model.predict(future)

            future_forecast = forecast.tail(periods)[['ds', 'yhat', 'yhat_lower', 'yhat_upper']]

            cols = ['yhat', 'yhat_lower', 'yhat_upper']
            for col in cols:
                future_forecast[col] = future_forecast[col].clip(lower=0)

            return future_forecast

        except Exception as e:
            logger.error(f"Prediction error: {e}")
            return None


ml_model = ModelWrapper()
