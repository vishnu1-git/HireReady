from fastapi import FastAPI

app = FastAPI(
    title="HireReady ARIA AI API",
    description="FastAPI backend for ARIA AI logic",
    version="1.0.0"
)

@app.get("/")
def read_root():
    return {"message": "Welcome to the HireReady ARIA AI Backend"}

@app.get("/health")
def health_check():
    return {"status": "ok"}
