import { useState, useEffect, useRef } from 'react';
import Bird from './Bird';
import Pipe from './Pipe';
import GameUI from './GameUI';
import { api } from '../utils/api';
import './FlappyBird.css';

const GAME_STATES = {
  START: 'START',
  PLAYING: 'PLAYING',
  GAME_OVER: 'GAME_OVER'
};

const GRAVITY = 0.6;
const JUMP_STRENGTH = -10;
const PIPE_WIDTH = 60;
const PIPE_GAP = 180;
const PIPE_SPEED = 3;
const BIRD_SIZE = 40;
const GAME_WIDTH = 400;
const GAME_HEIGHT = 600;

function FlappyBird() {
  const [gameState, setGameState] = useState(GAME_STATES.START);
  const [birdY, setBirdY] = useState(GAME_HEIGHT / 2 - BIRD_SIZE / 2);
  const [birdVelocity, setBirdVelocity] = useState(0);
  const [pipes, setPipes] = useState([]);
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const [username, setUsername] = useState(() => {
    return localStorage.getItem('flappyBirdUsername') || '';
  });
  const [isLoadingUser, setIsLoadingUser] = useState(false);

  const gameLoopRef = useRef();
  const pipeTimerRef = useRef();
  const frameCountRef = useRef(0);

  // Handle username submission
  const handleUsernameSubmit = async (name) => {
    if (!name || name.trim() === '') return;

    setIsLoadingUser(true);
    try {
      // Try to get existing user
      let userData;
      try {
        userData = await api.getUser(name);
      } catch (error) {
        // User doesn't exist, create new one
        userData = await api.createUser(name);
      }

      setUsername(name);
      setHighScore(userData.best_score);
      localStorage.setItem('flappyBirdUsername', name);
    } catch (error) {
      console.error('Error with username:', error);
      alert('Error: ' + error.message);
    } finally {
      setIsLoadingUser(false);
    }
  };

  // Load user data on mount
  useEffect(() => {
    if (username) {
      handleUsernameSubmit(username);
    }
  }, []);

  // Start game
  const startGame = () => {
    if (!username) {
      alert('Please enter a username first!');
      return;
    }
    setBirdY(GAME_HEIGHT / 2 - BIRD_SIZE / 2);
    setBirdVelocity(0);
    setPipes([]);
    setScore(0);
    frameCountRef.current = 0;
    setGameState(GAME_STATES.PLAYING);
  };

  // Jump
  const jump = () => {
    if (gameState === GAME_STATES.PLAYING) {
      setBirdVelocity(JUMP_STRENGTH);
    } else if (gameState === GAME_STATES.START) {
      startGame();
    }
  };

  // Handle keyboard input
  useEffect(() => {
    const handleKeyPress = (e) => {
      if (e.code === 'Space' || e.code === 'ArrowUp') {
        e.preventDefault();
        jump();
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [gameState]);

  // Generate pipes
  useEffect(() => {
    if (gameState === GAME_STATES.PLAYING) {
      // Add first pipe immediately
      const gapTop = Math.random() * (GAME_HEIGHT - PIPE_GAP - 200) + 100;
      setPipes([{ x: GAME_WIDTH, gapTop, passed: false, id: Date.now() }]);

      // Add new pipes periodically
      pipeTimerRef.current = setInterval(() => {
        const gapTop = Math.random() * (GAME_HEIGHT - PIPE_GAP - 200) + 100;
        setPipes(prev => [...prev, {
          x: GAME_WIDTH,
          gapTop,
          passed: false,
          id: Date.now()
        }]);
      }, 1500);

      return () => clearInterval(pipeTimerRef.current);
    }
  }, [gameState]);

  // Game loop
  useEffect(() => {
    if (gameState === GAME_STATES.PLAYING) {
      const gameLoop = () => {
        frameCountRef.current++;

        // Update bird position and velocity
        setBirdVelocity(prev => prev + GRAVITY);
        setBirdY(prev => {
          const newY = prev + birdVelocity;

          // Check ground and ceiling collision
          if (newY > GAME_HEIGHT - BIRD_SIZE || newY < 0) {
            setGameState(GAME_STATES.GAME_OVER);
            return prev;
          }

          return newY;
        });

        // Update pipes
        setPipes(prev => {
          const updated = prev.map(pipe => ({
            ...pipe,
            x: pipe.x - PIPE_SPEED
          })).filter(pipe => pipe.x > -PIPE_WIDTH);

          // Check collision with pipes
          const birdLeft = GAME_WIDTH / 2 - BIRD_SIZE / 2;
          const birdRight = GAME_WIDTH / 2 + BIRD_SIZE / 2;
          const birdTop = birdY;
          const birdBottom = birdY + BIRD_SIZE;

          for (let pipe of updated) {
            const pipeLeft = pipe.x;
            const pipeRight = pipe.x + PIPE_WIDTH;

            // Check if bird is in pipe's horizontal range
            if (birdRight > pipeLeft && birdLeft < pipeRight) {
              // Check if bird hit top or bottom pipe
              if (birdTop < pipe.gapTop || birdBottom > pipe.gapTop + PIPE_GAP) {
                setGameState(GAME_STATES.GAME_OVER);
                return prev;
              }
            }

            // Check if bird passed pipe
            if (!pipe.passed && pipe.x + PIPE_WIDTH < GAME_WIDTH / 2 - BIRD_SIZE / 2) {
              pipe.passed = true;
              setScore(s => s + 1);
            }
          }

          return updated;
        });

        gameLoopRef.current = requestAnimationFrame(gameLoop);
      };

      gameLoopRef.current = requestAnimationFrame(gameLoop);

      return () => {
        if (gameLoopRef.current) {
          cancelAnimationFrame(gameLoopRef.current);
        }
      };
    }
  }, [gameState, birdVelocity, birdY]);

  // Update high score in backend
  useEffect(() => {
    const updateBackendScore = async () => {
      if (gameState === GAME_STATES.GAME_OVER && username && score > 0) {
        try {
          const result = await api.updateScore(username, score);
          if (result.is_new_best) {
            setHighScore(result.best_score);
          }
        } catch (error) {
          console.error('Error updating score:', error);
        }
      }
    };

    updateBackendScore();
  }, [gameState, username, score]);

  return (
    <div className="flappy-bird-container" onClick={jump}>
      <div className="game-canvas">
        <div className="background">
          <div className="cloud cloud-1"></div>
          <div className="cloud cloud-2"></div>
          <div className="cloud cloud-3"></div>
        </div>

        <Bird y={birdY} velocity={birdVelocity} />

        {pipes.map(pipe => (
          <Pipe
            key={pipe.id}
            x={pipe.x}
            gapTop={pipe.gapTop}
            gapSize={PIPE_GAP}
            width={PIPE_WIDTH}
            height={GAME_HEIGHT}
          />
        ))}

        <div className="ground"></div>

        <GameUI
          gameState={gameState}
          score={score}
          highScore={highScore}
          username={username}
          isLoadingUser={isLoadingUser}
          onRestart={startGame}
          onUsernameSubmit={handleUsernameSubmit}
        />
      </div>
    </div>
  );
}

export default FlappyBird;
