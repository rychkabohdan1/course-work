from fastapi import APIRouter, Depends, BackgroundTasks
from sqlalchemy.ext.asyncio import AsyncSession
from app.api.deps import get_db_dep, get_current_user
from app.services import ml_service
from app.services.ml_training_service import train_model_for_user

router = APIRouter()


@router.get("/forecast")
async def forecast_expenses(months: int = 6, db: AsyncSession = Depends(get_db_dep),
                            current_user=Depends(get_current_user)):
    return await ml_service.get_forecast(db, current_user.id, months)


@router.get("/balance")
async def balance(db: AsyncSession = Depends(get_db_dep), current_user=Depends(get_current_user)):
    return await ml_service.get_balance(db, current_user.id)


@router.post("/retrain")
async def retrain_model(background_tasks: BackgroundTasks, current_user=Depends(get_current_user)):
    background_tasks.add_task(train_model_for_user, current_user.id)
    return {"status": "Training started", "message": "Forecast will be updated shortly"}
