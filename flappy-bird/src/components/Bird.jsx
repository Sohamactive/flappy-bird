import './Bird.css';

function Bird({ y, velocity }) {
    // Calculate rotation based on velocity
    const rotation = Math.min(Math.max(velocity * 3, -30), 90);

    return (
        <div
            className="bird"
            style={{
                top: `${y}px`,
                transform: `rotate(${rotation}deg)`
            }}
        >
            <div className="bird-body"></div>
            <div className="bird-wing"></div>
            <div className="bird-eye"></div>
        </div>
    );
}

export default Bird;
