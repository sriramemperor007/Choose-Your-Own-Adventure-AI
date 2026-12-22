
import { useState, useEffect } from 'react';

function StoryGame({ story, onNewStory }) {
    const [currentNodeId, setCurrentNodeId] = useState(null);
    const [currentNode, setCurrentNode] = useState(null);
    const [options, setOptions] = useState([]);
    const [isEnding, setIsEnding] = useState(false);
    const [isWinningEnding, setIsWinningEnding] = useState(false);

    useEffect(() => {
        if (story && story.root_node) {
            setCurrentNodeId(story.root_node.id);
        }
    }, [story]);

    useEffect(() => {
        if (currentNodeId && story && story.all_nodes) {
            const node = story.all_nodes[currentNodeId];

            if (!node) {
                console.error("Story node not found:", currentNodeId);
                return;
            }

            setCurrentNode(node);
            setIsEnding(node.is_ending);
            setIsWinningEnding(node.is_winning_ending);

            if (!node.is_ending && node.options?.length > 0) {
                setOptions(node.options);
            } else {
                setOptions([]);
            }
        }
    }, [currentNodeId, story]);

    const chooseOption = (optionId) => {
        if (story.all_nodes[optionId]) {
            setCurrentNodeId(optionId);
        } else {
            console.error("Next story node not found:", optionId);
        }
    };

    const restartStory = () => {
        if (story && story.root_node) {
            setCurrentNodeId(story.root_node.id);
        }
    };

    return (
        <div className="story-game">

            <header className="story-header">
                <span className="story-label">YOUR ADVENTURE</span>
                <h2>{story.title}</h2>
            </header>

            <div className="story-content">

                {currentNode && (
                    <div className="story-node">

                        <div className="story-text">
                            <p>{currentNode.content}</p>
                        </div>

                        {isEnding ? (
                            <div className={`story-ending ${isWinningEnding ? 'victory' : 'defeat'}`}>

                                <div className="ending-icon">
                                    {isWinningEnding ? '✦' : '☾'}
                                </div>

                                <h3>
                                    {isWinningEnding ? "Victory Awaits!" : "The End"}
                                </h3>

                                <p className="ending-message">
                                    {isWinningEnding
                                        ? "You conquered the challenges and reached a victorious ending!"
                                        : "Your adventure has reached its conclusion. Every journey teaches us something."}
                                </p>

                                <div className="ending-actions">
                                    <button
                                        onClick={restartStory}
                                        className="restart-btn"
                                    >
                                        ↻ Play Again
                                    </button>

                                    {onNewStory && (
                                        <button
                                            onClick={onNewStory}
                                            className="new-story-btn"
                                        >
                                            ✧ New Adventure
                                        </button>
                                    )}
                                </div>

                            </div>
                        ) : (
                            <div className="story-options">

                                <h3>What will you do?</h3>

                                <div className="options-list">
                                    {options.map((option, index) => (
                                        <button
                                            key={option.node_id || index}
                                            onClick={() => chooseOption(option.node_id)}
                                            className="option-btn"
                                        >
                                            <span className="option-number">
                                                {String(index + 1).padStart(2, '0')}
                                            </span>

                                            <span>{option.text}</span>

                                            <span className="option-arrow">→</span>
                                        </button>
                                    ))}
                                </div>

                            </div>
                        )}

                    </div>
                )}

            </div>

            {!isEnding && (
                <div className="story-controls">
                    <button onClick={restartStory} className="reset-btn">
                        ↻ Restart Story
                    </button>

                    {onNewStory && (
                        <button onClick={onNewStory} className="new-story-btn">
                            New Story
                        </button>
                    )}
                </div>
            )}

        </div>
    );
}

export default StoryGame;
