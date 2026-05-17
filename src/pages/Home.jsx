import { useNavigate } from 'react-router-dom';
import { useAppStore } from '../store/appStore';
import { PLAY_MODES, GAME_TYPES, SKILL_LEVELS } from '../utils/poker';
import { BarChart3, History, Settings, Trophy } from 'lucide-react';

export default function Home() {
  const navigate = useNavigate();
  const { gameType, skillLevel, playerStats, setPlayMode } = useAppStore();

  const gameInfo = GAME_TYPES.find(g => g.id === gameType);
  const skillInfo = SKILL_LEVELS.find(s => s.id === skillLevel);
  const winRate = playerStats.handsPlayed > 0 ? ((playerStats.handsWon / playerStats.handsPlayed) * 100).toFixed(1) : 0;

  return (
    <div className="home-page">
      <header className="home-header">
        <div className="logo">
          <span className="logo-icon">♠</span>
          <span className="logo-text">PokerCoach</span>
        </div>
        <div className="header-actions">
          <button className="icon-btn" onClick={() => navigate('/stats')} title="Stats">
            <BarChart3 size={20} />
          </button>
          <button className="icon-btn" onClick={() => navigate('/history')} title="History">
            <History size={20} />
          </button>
          <button className="icon-btn" onClick={() => navigate('/settings')} title="Settings">
            <Settings size={20} />
          </button>
        </div>
      </header>

      <div className="home-content animate-fade-in">
        <div className="profile-card">
          <div className="profile-info">
            <h2>Welcome Back</h2>
            <div className="profile-tags">
              <span className="tag game-tag">{gameInfo?.icon} {gameInfo?.name}</span>
              <span className="tag skill-tag">{skillInfo?.icon} {skillInfo?.name}</span>
            </div>
          </div>
          <div className="profile-stats">
            <div className="stat">
              <span className="stat-value">{playerStats.handsPlayed}</span>
              <span className="stat-label">Hands</span>
            </div>
            <div className="stat">
              <span className="stat-value">{winRate}%</span>
              <span className="stat-label">Win Rate</span>
            </div>
            <div className="stat">
              <span className="stat-value">{playerStats.totalChipsWon > 0 ? '+' : ''}{playerStats.totalChipsWon}</span>
              <span className="stat-label">Chips</span>
            </div>
          </div>
        </div>

        <section className="play-modes">
          <h3>Choose Play Mode</h3>
          <div className="mode-grid">
            {PLAY_MODES.map((mode) => (
              <button
                key={mode.id}
                className="mode-card"
                onClick={() => {
                  setPlayMode(mode.id);
                  navigate('/table');
                }}
              >
                <span className="mode-icon">{mode.icon}</span>
                <span className="mode-name">{mode.name}</span>
                <span className="mode-desc">{mode.description}</span>
              </button>
            ))}
          </div>
        </section>

        <section className="quick-actions">
          <button className="action-card" onClick={() => navigate('/stats')}>
            <Trophy size={24} />
            <span>View Stats</span>
          </button>
          <button className="action-card" onClick={() => navigate('/history')}>
            <History size={24} />
            <span>Hand History</span>
          </button>
        </section>
      </div>
    </div>
  );
}
