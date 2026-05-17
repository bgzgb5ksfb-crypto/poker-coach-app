import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppStore } from '../store/appStore';
import { getAIAdvice } from '../utils/poker';
import Card from '../components/shared/Card';
import { Home, ChevronLeft, ChevronRight, Brain } from 'lucide-react';

export default function HandHistory() {
  const navigate = useNavigate();
  const { handHistory, gameType, skillLevel } = useAppStore();
  const [filter, setFilter] = useState('all');
  const [selectedHand, setSelectedHand] = useState(null);
  const [moveIndex, setMoveIndex] = useState(0);
  const [replayMode, setReplayMode] = useState(false);

  const filtered = handHistory.filter(h => {
    if (filter === 'wins') return h.won;
    if (filter === 'losses') return !h.won;
    return true;
  });

  const totalWon = handHistory.filter(h => h.won).length;
  const totalLost = handHistory.filter(h => !h.won).length;

  const openReplay = (hand) => {
    setSelectedHand(hand);
    setMoveIndex(0);
    setReplayMode(true);
  };

  const closeReplay = () => {
    setReplayMode(false);
    setSelectedHand(null);
    setMoveIndex(0);
  };

  const goForward = () => {
    if (selectedHand?.moves && moveIndex < selectedHand.moves.length - 1) {
      setMoveIndex(prev => prev + 1);
    }
  };

  const goBack = () => {
    if (moveIndex > 0) {
      setMoveIndex(prev => prev - 1);
    }
  };

  if (replayMode && selectedHand) {
    const moves = selectedHand.moves || [];
    const currentMove = moves[moveIndex] || {};
    const boardSoFar = currentMove.communityCards || [];
    const advice = currentMove.advice || [];

    return (
      <div className="history-page">
        <header className="page-header">
          <button className="icon-btn" onClick={closeReplay}>
            <Home size={20} />
          </button>
          <h2>Hand Replay</h2>
          <div className="header-spacer" />
          <span className={`hand-badge ${selectedHand.won ? 'win' : 'lose'}`}>
            {selectedHand.won ? 'WIN' : 'LOSS'}
          </span>
        </header>

        <div className="replay-board">
          <div className="replay-cards">
            {[0, 1, 2, 3, 4].map(i => (
              <Card key={i} card={boardSoFar[i]} hidden={!boardSoFar[i]} small />
            ))}
          </div>
          <div className="replay-pot">Pot: {currentMove.pot || 0}</div>
        </div>

        <div className="replay-hand">
          <h4>Your Hand</h4>
          <div className="mini-cards">
            {selectedHand.hand.map((card, i) => (
              <Card key={i} card={card} small />
            ))}
          </div>
        </div>

        <div className="replay-move-info">
          <div className="replay-move-header">
            <span className="replay-phase">{currentMove.phase?.toUpperCase()}</span>
            <span className="replay-action">{currentMove.action}</span>
            {currentMove.amount && <span className="replay-amount">{currentMove.amount}</span>}
          </div>

          <div className="replay-advice">
            <div className="replay-advice-header">
              <Brain size={14} />
              <span>AI Best Decision</span>
            </div>
            {advice.length > 0 ? (
              advice.map((tip, i) => (
                <div key={i} className="advice-item">
                  <span className="advice-bullet">•</span>
                  <span>{tip}</span>
                </div>
              ))
            ) : (
              <p className="no-advice">No advice available for this move</p>
            )}
          </div>
        </div>

        <div className="replay-nav">
          <button
            className="replay-btn"
            onClick={goBack}
            disabled={moveIndex === 0}
          >
            <ChevronLeft size={20} />
            Back
          </button>
          <span className="replay-counter">{moveIndex + 1} / {moves.length}</span>
          <button
            className="replay-btn"
            onClick={goForward}
            disabled={moveIndex >= moves.length - 1}
          >
            Forward
            <ChevronRight size={20} />
          </button>
        </div>
      </div>
    );
  }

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
              onClick={() => openReplay(hand)}
            >
              <div className="hand-header">
                <span className={`hand-badge ${hand.won ? 'win' : 'lose'}`}>{hand.won ? 'WIN' : 'LOSS'}</span>
                <span className="hand-chips">{hand.chipsWon > 0 ? '+' : ''}{hand.chipsWon}</span>
                <span className="hand-time">{new Date(hand.timestamp).toLocaleTimeString()}</span>
              </div>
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
                <div className="replay-hint">
                  <ChevronRight size={16} />
                  <span>Tap to replay with AI analysis</span>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
