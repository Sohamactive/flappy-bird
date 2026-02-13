import { useState } from 'react';
import './GameUI.css';

function GameUI({ gameState, score, highScore, username, isLoadingUser, onRestart, onUsernameSubmit }) {
    const [inputUsername, setInputUsername] = useState('');

    const handleSubmit = (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (inputUsername.trim()) {
            onUsernameSubmit(inputUsername.trim());
            setInputUsername('');
        }
    };

    if (gameState === 'START') {
        return (
            <div className="game-ui start-screen">
                <h1 className="game-title">Flappy Bird</h1>

                {!username ? (
                    <form className="username-form" onSubmit={handleSubmit} onClick={(e) => e.stopPropagation()}>
                        <input
                            type="text"
                            className="username-input"
                            placeholder="Enter your username"
                            value={inputUsername}
                            onChange={(e) => setInputUsername(e.target.value)}
                            disabled={isLoadingUser}
                            autoFocus
                        />
                        <button
                            type="submit"
                            className="username-submit"
                            disabled={isLoadingUser || !inputUsername.trim()}
                        >
                            {isLoadingUser ? 'Loading...' : 'Start'}
                        </button>
                    </form>
                ) : (
                    <>
                        <p className="welcome-text">Welcome, {username}!</p>
                        <p className="game-instructions">Click or Press Space to Start</p>
                        <div className="high-score-display">Your Best: {highScore}</div>
                        <button
                            className="change-user-button"
                            onClick={(e) => {
                                e.stopPropagation();
                                onUsernameSubmit('');
                                localStorage.removeItem('flappyBirdUsername');
                            }}
                        >
                            Change User
                        </button>
                    </>
                )}
            </div>
        );
    }

    if (gameState === 'PLAYING') {
        return (
            <div className="game-ui playing">
                <div className="score-display">{score}</div>
                <div className="username-badge">{username}</div>
            </div>
        );
    }

    if (gameState === 'GAME_OVER') {
        return (
            <div className="game-ui game-over-screen">
                <h2 className="game-over-title">Game Over!</h2>
                <div className="score-container">
                    <div className="final-score">
                        <span className="label">Score</span>
                        <span className="value">{score}</span>
                    </div>
                    <div className="high-score">
                        <span className="label">Best</span>
                        <span className="value">{highScore}</span>
                    </div>
                </div>
                <button className="restart-button" onClick={(e) => {
                    e.stopPropagation();
                    onRestart();
                }}>
                    Play Again
                </button>
            </div>
        );
    }

    return null;
}

export default GameUI;

