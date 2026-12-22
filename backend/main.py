from fastapi import FastAPI
from models.user import User
from core.database import engine, Base
from fastapi.middleware.cors import CORSMiddleware
from fastapi.openapi.utils import get_openapi
from models.project import Project
from models.chat import ChatMessage
from models.srs import SRSVersion, SRSSection
from models.schema import SchemaPlan, Table, TableSchema, SchemaVersion
from routes import (
    auth_routes, 
    project_routes, 
    chat_routes, 
    elicitation_routes, 
    srs_routes, 
    schema_routes,
    export_routes
)
# Create any missing tables on startup (safe to run repeatedly). Without this a
# fresh database, e.g. in Docker, starts with no tables.
Base.metadata.create_all(bind=engine)





app = FastAPI(
    title="Datavo API",
    description="API for Datavo - An AI-Assisted API Failure Testing & Stability Scoring Platform.",
    version="1.0.0"
)


app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000", 
        "http://127.0.0.1:3000",
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:5173"
    ],
    allow_credentials=True,
    allow_methods=["*"],  
    allow_headers=["*"],  
)


app.include_router(auth_routes.router)
app.include_router(project_routes.router)
app.include_router(chat_routes.router)
app.include_router(elicitation_routes.router)
app.include_router(srs_routes.router)
app.include_router(schema_routes.router)
app.include_router(export_routes.router)


@app.get("/")
def read_root():
    return {"Hello": "World"}






def custom_openapi():
    if app.openapi_schema:
        return app.openapi_schema
    
    openapi_schema = get_openapi(
        title="FlowGuard API",
        version="1.0.0",
        description="AI-Assisted API Failure Testing & Stability Scoring Platform",
        routes=app.routes,
    )

    # Add Bearer Token header
    openapi_schema["components"]["securitySchemes"] = {
        "BearerAuth": {
            "type": "apiKey",
            "in": "header",
            "name": "Authorization",
            "description": "Enter: **Bearer &lt;your_token&gt;**"
        }
    }

    # Apply BearerAuth globally to all endpoints
    for path in openapi_schema["paths"]:
        for method in openapi_schema["paths"][path]:
            if method in ["get", "post", "put", "delete", "patch"]:
                openapi_schema["paths"][path][method]["security"] = [{"BearerAuth": []}]

    app.openapi_schema = openapi_schema
    return app.openapi_schema


app.openapi = custom_openapi
