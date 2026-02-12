from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .database import Base, engine
from .routes_auth import router as auth_router
from .routes_products import router as products_router


Base.metadata.create_all(bind=engine)

app = FastAPI(title="AgriConnect API", version="1.0.0")

origins = [
    "http://localhost:3000",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_router)
app.include_router(products_router)


@app.get("/")
def health_check():
    return {"status": "ok"}


