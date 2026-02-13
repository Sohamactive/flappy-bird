from sqlalchemy import Column, String, Integer
from database import Base

class User(Base):
    __tablename__ = "users"
    
    username = Column(String, primary_key=True, index=True)
    best_score = Column(Integer, default=0)
    
    def __repr__(self):
        return f"<User(username='{self.username}', best_score={self.best_score})>"
