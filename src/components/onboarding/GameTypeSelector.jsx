import { GAME_TYPES } from '../../utils/poker';

export default function GameTypeSelector({ selected, onSelect }) {
  return (
    <div className="game-type-selector">
      <h3>Choose Your Game</h3>
      <p className="subtitle">Select the poker variant you want to practice</p>
      <div className="game-type-grid">
        {GAME_TYPES.map((game) => (
          <button
            key={game.id}
            className={`game-type-card ${selected === game.id ? 'selected' : ''}`}
            onClick={() => onSelect(game.id)}
          >
            <span className="game-type-icon">{game.icon}</span>
            <span className="game-type-name">{game.name}</span>
            <span className="game-type-desc">{game.description}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
