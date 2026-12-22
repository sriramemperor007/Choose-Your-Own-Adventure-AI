
function LoadingStatus({ theme }) {
    return (
        <div className="loading-container">

            <div className="loading-icon">✦</div>

            <span className="loading-label">
                CREATING YOUR WORLD
            </span>

            <h2>
                Generating Your
                <span className="gradient-text"> {theme} </span>
                Story
            </h2>

            <div className="loading-animation">
                <div className="spinner"></div>
            </div>

            <p className="loading-info">
                Weaving characters, choices, and unexpected twists
                into your adventure...
            </p>

            <div className="loading-dots">
                <span></span>
                <span></span>
                <span></span>
            </div>

        </div>
    );
}

export default LoadingStatus;
