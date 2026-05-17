import { SKILL_LEVELS } from '../../utils/poker';

export default function SkillLevelSelector({ selected, onSelect }) {
  return (
    <div className="skill-level-selector">
      <h3>What's Your Skill Level?</h3>
      <p className="subtitle">This helps us tailor the AI coach to your needs</p>
      <div className="skill-level-grid">
        {SKILL_LEVELS.map((level) => (
          <button
            key={level.id}
            className={`skill-level-card ${selected === level.id ? 'selected' : ''}`}
            onClick={() => onSelect(level.id)}
          >
            <span className="skill-level-icon">{level.icon}</span>
            <span className="skill-level-name">{level.name}</span>
            <span className="skill-level-desc">{level.description}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
