from fastapi import FastAPI, HTTPException, Depends
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import List
import uvicorn

from database import engine, get_db, Base
from models import User

# Create database tables
Base.metadata.create_all(bind=engine)

# Initialize FastAPI app
app = FastAPI(title="Flappy Bird API", version="1.0.0")

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],  # React app URL
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Pydantic models for request/response
class UserCreate(BaseModel):
    username: str

class UserResponse(BaseModel):
    username: str
    best_score: int

    class Config:
        from_attributes = True

class ScoreUpdate(BaseModel):
    score: int

class ScoreUpdateResponse(BaseModel):
    username: str
    best_score: int
    is_new_best: bool

# API Endpoints

@app.get("/")
def read_root():
    return {"message": "Flappy Bird API", "version": "1.0.0"}

@app.post("/users", response_model=UserResponse)
def create_user(user: UserCreate, db: Session = Depends(get_db)):
    """Create a new user with username only"""
    # Check if user already exists
    db_user = db.query(User).filter(User.username == user.username).first()
    if db_user:
        raise HTTPException(status_code=400, detail="Username already exists")
    
    # Create new user
    new_user = User(username=user.username, best_score=0)
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    return new_user

@app.get("/users/{username}", response_model=UserResponse)
def get_user(username: str, db: Session = Depends(get_db)):
    """Get user information and best score"""
    user = db.query(User).filter(User.username == username).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return user

@app.put("/users/{username}/score", response_model=ScoreUpdateResponse)
def update_score(username: str, score_data: ScoreUpdate, db: Session = Depends(get_db)):
    """Update user's best score (only if new score is higher)"""
    user = db.query(User).filter(User.username == username).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    is_new_best = False
    if score_data.score > user.best_score:
        user.best_score = score_data.score
        db.commit()
        db.refresh(user)
        is_new_best = True
    
    return {
        "username": user.username,
        "best_score": user.best_score,
        "is_new_best": is_new_best
    }

@app.get("/leaderboard", response_model=List[UserResponse])
def get_leaderboard(limit: int = 10, db: Session = Depends(get_db)):
    """Get top scores leaderboard"""
    users = db.query(User).order_by(User.best_score.desc()).limit(limit).all()
    return users

if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
