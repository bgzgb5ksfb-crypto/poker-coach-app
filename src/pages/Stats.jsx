import { useNavigate } from 'react-router-dom';
import { useAppStore } from '../store/appStore';
import { Home, TrendingUp, Target, Zap, Award } from 'lucide-react';

export default function Stats() {
  const navigate = useNavigate();
  const { playerStats, handHistory } = useAppStore();

  const winRate = playerStats.handsPlayed > 0 ? ((playerStats.handsWon / playerStats.handsPlayed) * 100).toFixed(1) : 0;
  const avgChipsPerHand = playerStats.handsPlayed > 0 ? (playerStats.totalChipsWon / playerStats.handsPlayed).toFixed(1) : 0;

  const handRankCounts = {};
  handHistory.forEach(h => {
    if (h.handRank) {
      handRankCounts[h.handRank] = (handRankCounts[h.handRank] || 0) + 1;
    }
  });

  const topRanks = Object.entries(handRankCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);

  return (
    <div className="stats-page">
      <header className="page-header">
        <button className="icon-btn" onClick={() => navigate('/home')}>
          <Home size={20} />
        </button>
        <h2>Statistics</h2>
        <div className="header-spacer" />
      </header>

      <div className="stats-grid">
        <div className="stat-card-large">
          <div className="stat-icon"><TrendingUp size={24} /></div>
          <div className="stat-content">
            <span className="stat-value-lg">{playerStats.handsPlayed}</span>
            <span className="stat-label">Hands Played</span>
          </div>
        </div>

        <div className="stat-card-large">
          <div className="stat-icon"><Target size={24} /></div>
          <div className="stat-content">
            <span className="stat-value-lg">{winRate}%</span>
            <span className="stat-label">Win Rate</span>
          </div>
        </div>

        <div className="stat-card-large">
          <div className="stat-icon"><Zap size={24} /></div>
          <div className="stat-content">
            <span className="stat-value-lg">{avgChipsPerHand}</span>
            <span className="stat-label">Avg Chips/Hand</span>
          </div>
        </div>

        <div className="stat-card-large">
          <div className="stat-icon"><Award size={24} /></div>
          <div className="stat-content">
            <span className="stat-value-lg">{playerStats.totalChipsWon > 0 ? '+' : ''}{playerStats.totalChipsWon}</span>
            <span className="stat-label">Total Chips</span>
          </div>
        </div>
      </div>

      {topRanks.length > 0 && (
        <section className="stats-section">
          <h3>Most Common Winning Hands</h3>
          <div className="rank-bars">
            {topRanks.map(([rank, count]) => (
              <div key={rank} className="rank-bar-item">
                <span className="rank-name">{rank}</span>
                <div className="rank-bar-bg">
                  <div
                    className="rank-bar-fill"
                    style={{ width: `${(count / handHistory.length) * 100}%` }}
                  />
                </div>
                <span className="rank-count">{count}</span>
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="stats-section">
        <h3>Session Summary</h3>
        <div className="summary-grid">
          <div className="summary-item">
            <span className="summary-label">Hands Won</span>
            <span className="summary-value win">{playerStats.handsWon}</span>
          </div>
          <div className="summary-item">
            <span className="summary-label">Hands Lost</span>
            <span className="summary-value lose">{playerStats.handsPlayed - playerStats.handsWon}</span>
          </div>
          <div className="summary-item">
            <span className="summary-label">Best Session</span>
            <span className="summary-value">
              {handHistory.length > 0 ? `+${Math.max(...handHistory.map(h => h.chipsWon))}` : 'N/A'}
            </span>
          </div>
          <div className="summary-item">
            <span className="summary-label">Worst Session</span>
            <span className="summary-value">
              {handHistory.length > 0 ? `${Math.min(...handHistory.map(h => h.chipsWon))}` : 'N/A'}
            </span>
          </div>
        </div>
      </section>
    </div>
  );
}
