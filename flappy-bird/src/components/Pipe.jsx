import './Pipe.css';

function Pipe({ x, gapTop, gapSize, width, height }) {
    return (
        <div className="pipe-container" style={{ left: `${x}px` }}>
            {/* Top pipe */}
            <div
                className="pipe pipe-top"
                style={{
                    height: `${gapTop}px`,
                    width: `${width}px`
                }}
            >
                <div className="pipe-cap"></div>
            </div>

            {/* Bottom pipe */}
            <div
                className="pipe pipe-bottom"
                style={{
                    top: `${gapTop + gapSize}px`,
                    height: `${height - gapTop - gapSize}px`,
                    width: `${width}px`
                }}
            >
                <div className="pipe-cap"></div>
            </div>
        </div>
    );
}

export default Pipe;
