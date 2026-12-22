
import { useState } from 'react';

function ThemeInput({ onSubmit }) {
    const [theme, setTheme] = useState("");
    const [error, setError] = useState("");

    const suggestions = [
        "Space Exploration",
        "Dark Fantasy",
        "Time Travel",
        "Mystery",
        "Zombie Apocalypse",
        "Medieval Kingdom"
    ];

    const handleSubmit = (e) => {
        e.preventDefault();

        if (!theme.trim()) {
            setError("Please enter a theme name");
            return;
        }

        setError("");
        onSubmit(theme.trim());
    };

    const selectSuggestion = (suggestion) => {
        setTheme(suggestion);
        setError("");
    };

    return (
        <div className="theme-input-container">

            <div className="hero-icon">
                <span>✦</span>
            </div>

            <div className="hero-label">
                YOUR STORY BEGINS HERE
            </div>

            <h2>
                Every Choice Creates
                <span className="gradient-text"> A New Adventure</span>
            </h2>

            <p className="hero-description">
                Step into a world shaped by your imagination.
                Choose your path, face unexpected challenges,
                and discover where your decisions take you.
            </p>

            <form onSubmit={handleSubmit}>
                <div className="input-group">
                    <input
                        type="text"
                        value={theme}
                        onChange={(e) => {
                            setTheme(e.target.value);
                            setError("");
                        }}
                        placeholder="Describe your world... e.g. A mysterious lost kingdom"
                        className={error ? 'error' : ''}
                    />

                    {error && (
                        <p className="error-text">{error}</p>
                    )}
                </div>

                <button type="submit" className="generate-btn">
                    <span>✧</span> Generate My Story
                </button>
            </form>

            <div className="examples">
                <h3>NEED INSPIRATION? TRY A THEME</h3>

                <ul>
                    {suggestions.map((suggestion) => (
                        <li
                            key={suggestion}
                            onClick={() => selectSuggestion(suggestion)}
                        >
                            {suggestion}
                        </li>
                    ))}
                </ul>
            </div>

            <div className="hero-footer">
                <span>✦ AI-powered storytelling</span>
                <span>✦ Every journey is unique</span>
            </div>

        </div>
    );
}

export default ThemeInput;
