from fastapi import FastAPI
from models.user import User
from core.database import engine, Base
Base.metadata.create_all(bind=engine)





app = FastAPI()


@app.get("/")
def read_root():
    return {"Hello": "World"}