import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppStore } from '../store/appStore';
import Card from '../components/shared/Card';
import { Home, Filter, ChevronDown } from 'lucide-react';

export default function HandHistory() {
  const navigate = useNavigate();
  const { handHistory, gameType } = useAppStore();
  const [filter, setFilter] = useState('all');
  const [selectedHand, setSelectedHand] = useState(null);

  const filtered = handHistory.filter(h => {
    if (filter === 'wins') return h.won;
    if (filter === 'losses') return !h.won;
    return true;
  });

  const totalWon = handHistory.filter(h => h.won).length;
  const totalLost = handHistory.filter(h => !h.won).length;

  return (
    <div className="history-page">
      <header className="page-header">
        <button className="icon-btn" onClick={() => navigate('/home')}>
          <Home size={20} />
        </button>
        <h2>Hand History</h2>
        <div className="header-spacer" />
      </header>

      <div className="history-stats">
        <div className="stat-card">
          <span className="stat-number">{handHistory.length}</span>
          <span className="stat-label">Total Hands</span>
        </div>
        <div className="stat-card win">
          <span className="stat-number">{totalWon}</span>
          <span className="stat-label">Wins</span>
        </div>
        <div className="stat-card lose">
          <span className="stat-number">{totalLost}</span>
          <span className="stat-label">Losses</span>
        </div>
        <div className="stat-card">
          <span className="stat-number">{handHistory.length > 0 ? ((totalWon / handHistory.length) * 100).toFixed(1) : 0}%</span>
          <span className="stat-label">Win Rate</span>
        </div>
      </div>

      <div className="filter-bar">
        <button className={`filter-btn ${filter === 'all' ? 'active' : ''}`} onClick={() => setFilter('all')}>All</button>
        <button className={`filter-btn ${filter === 'wins' ? 'active' : ''}`} onClick={() => setFilter('wins')}>Wins</button>
        <button className={`filter-btn ${filter === 'losses' ? 'active' : ''}`} onClick={() => setFilter('losses')}>Losses</button>
      </div>

      <div className="hand-list">
        {filtered.length === 0 ? (
          <div className="empty-state">
            <p>No hands played yet</p>
            <button className="btn-primary" onClick={() => navigate('/table')}>Play a Hand</button>
          </div>
        ) : (
          filtered.map((hand) => (
            <div
              key={hand.id}
              className={`hand-item ${hand.won ? 'win' : 'lose'} ${selectedHand?.id === hand.id ? 'selected' : ''}`}
              onClick={() => setSelectedHand(selectedHand?.id === hand.id ? null : hand)}
            >
              <div className="hand-header">
                <span className={`hand-badge ${hand.won ? 'win' : 'lose'}`}>{hand.won ? 'WIN' : 'LOSS'}</span>
                <span className="hand-chips">{hand.chipsWon > 0 ? '+' : ''}{hand.chipsWon}</span>
                <span className="hand-time">{new Date(hand.timestamp).toLocaleTimeString()}</span>
              </div>
              {selectedHand?.id === hand.id && (
                <div className="hand-detail animate-fade-in">
                  <div className="hand-cards-section">
                    <h4>Your Hand</h4>
                    <div className="mini-cards">
                      {hand.hand.map((card, i) => (
                        <Card key={i} card={card} small />
                      ))}
                    </div>
                  </div>
                  {hand.board && hand.board.length > 0 && (
                    <div className="hand-cards-section">
                      <h4>Board</h4>
                      <div className="mini-cards">
                        {hand.board.map((card, i) => (
                          <Card key={i} card={card} small />
                        ))}
                      </div>
                    </div>
                  )}
                  {hand.handRank && (
                    <div className="hand-rank">
                      <span>Hand: {hand.handRank}</span>
                    </div>
                  )}
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
