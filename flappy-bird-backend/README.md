# Flappy Bird Backend

FastAPI backend for Flappy Bird game with user management and score tracking.

## Setup

1. Create virtual environment:
```bash
python -m venv venv
```

2. Activate virtual environment:
```bash
# Windows
venv\Scripts\activate

# Linux/Mac
source venv/bin/activate
```

3. Install dependencies:
```bash
pip install -r requirements.txt
```

## Running the Server

```bash
python main.py
```

Or using uvicorn directly:
```bash
uvicorn main:app --reload
```

Server will run on: http://localhost:8000

## API Documentation

Once the server is running, visit:
- Swagger UI: http://localhost:8000/docs
- ReDoc: http://localhost:8000/redoc

## API Endpoints

### POST /users
Create a new user
```json
{
  "username": "player1"
}
```

### GET /users/{username}
Get user info and best score

### PUT /users/{username}/score
Update best score
```json
{
  "score": 25
}
```

### GET /leaderboard
Get top 10 scores

## Database

SQLite database file: `flappy_bird.db` (created automatically)
