import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppStore } from '../store/appStore';
import { createDeck, dealCards, evaluateHand, getAIAdvice, getHandStrength, calculatePotOdds, calculateEquity, POSITIONS } from '../utils/poker';
import Card from '../components/shared/Card';
import Chip from '../components/shared/Chip';
import { Home, Brain, ChevronDown, ChevronUp } from 'lucide-react';

export default function PokerTable() {
  const navigate = useNavigate();
  const { gameType, skillLevel, playMode, addHandToHistory, settings } = useAppStore();

  const [deck, setDeck] = useState([]);
  const [playerHand, setPlayerHand] = useState([]);
  const [communityCards, setCommunityCards] = useState([]);
  const [pot, setPot] = useState(0);
  const [playerChips, setPlayerChips] = useState(1000);
  const [currentBet, setCurrentBet] = useState(0);
  const [phase, setPhase] = useState('preflop');
  const [dealerPos, setDealerPos] = useState(0);
  const [gameMessage, setGameMessage] = useState('');
  const [aiAdvice, setAiAdvice] = useState([]);
  const [showCoach, setShowCoach] = useState(true);
  const [opponents, setOpponents] = useState([]);
  const [gameActive, setGameActive] = useState(false);
  const [handResult, setHandResult] = useState(null);
  const [betSlider, setBetSlider] = useState(20);
  const [handMoves, setHandMoves] = useState([]);

  const startNewHand = useCallback(() => {
    const newDeck = createDeck();
    const blinds = { small: 5, big: 10 };

    const hand = dealCards(newDeck, gameType === 'omaha' || gameType === 'omaha-hilo' ? 4 : 2);
    const oppHands = [];
    for (let i = 0; i < 5; i++) {
      oppHands.push({
        id: i,
        hand: dealCards(newDeck, 2),
        chips: 1000,
        bet: 0,
        folded: false,
        name: `Bot ${i + 1}`,
        position: POSITIONS[(dealerPos + i + 2) % 8],
      });
    }

    const sbPos = (dealerPos + 1) % 6;
    const bbPos = (dealerPos + 2) % 6;

    setDeck(newDeck);
    setPlayerHand(hand);
    setCommunityCards([]);
    setPot(blinds.small + blinds.big);
    setPlayerChips(prev => prev - blinds.big);
    setCurrentBet(blinds.big);
    setPhase('preflop');
    setGameMessage('Your turn - choose your action');
    setHandResult(null);
    setGameActive(true);
    setBetSlider(20);
    setHandMoves([]);

    const updatedOpponents = oppHands.map((opp, i) => ({
      ...opp,
      chips: i === sbPos - 1 ? opp.chips - blinds.small : i === bbPos - 1 ? opp.chips - blinds.big : opp.chips,
      bet: i === sbPos - 1 ? blinds.small : i === bbPos - 1 ? blinds.big : 0,
    }));
    setOpponents(updatedOpponents);

    if (settings.aiCoachEnabled) {
      const advice = getAIAdvice(hand, [], blinds.small + blinds.big, blinds.big, 'BB', skillLevel, 'preflop');
      setAiAdvice(advice);
      setHandMoves([{ phase: 'preflop', action: 'dealt', advice, communityCards: [], pot: blinds.small + blinds.big }]);
    }
  }, [dealerPos, gameType, skillLevel, settings.aiCoachEnabled]);

  useEffect(() => {
    startNewHand();
  }, [startNewHand]);

  const dealCommunityCards = (count) => {
    const cards = dealCards(deck, count);
    setCommunityCards(prev => [...prev, ...cards]);
  };

  const handleFold = () => {
    const advice = getAIAdvice(playerHand, communityCards, pot, currentBet, 'BTN', skillLevel, phase);
    const move = { phase, action: 'fold', advice, communityCards: [...communityCards], pot };
    setHandMoves(prev => [...prev, move]);
    setGameActive(false);
    setGameMessage('You folded');
    setHandResult({ won: false, chipsWon: -currentBet, action: 'fold' });
    addHandToHistory({
      id: Date.now(),
      hand: playerHand,
      board: communityCards,
      phase,
      action: 'fold',
      won: false,
      chipsWon: -currentBet,
      timestamp: new Date().toISOString(),
      gameType,
      moves: [...handMoves, move],
    });
    setTimeout(startNewHand, 2000);
  };

  const handleCall = () => {
    const callAmount = currentBet;
    const advice = getAIAdvice(playerHand, communityCards, pot, currentBet, 'BTN', skillLevel, phase);
    const move = { phase, action: 'call', amount: callAmount, advice, communityCards: [...communityCards], pot };
    setHandMoves(prev => [...prev, move]);
    setPlayerChips(prev => prev - callAmount);
    setPot(prev => prev + callAmount);
    nextPhase();
  };

  const handleRaise = () => {
    const raiseAmount = betSlider;
    const total = raiseAmount;
    const advice = getAIAdvice(playerHand, communityCards, pot, currentBet, 'BTN', skillLevel, phase);
    const move = { phase, action: 'raise', amount: total, advice, communityCards: [...communityCards], pot };
    setHandMoves(prev => [...prev, move]);
    setPlayerChips(prev => prev - total);
    setPot(prev => prev + total);
    setCurrentBet(total);
    nextPhase();
  };

  const handleCheck = () => {
    const advice = getAIAdvice(playerHand, communityCards, pot, currentBet, 'BTN', skillLevel, phase);
    const move = { phase, action: 'check', advice, communityCards: [...communityCards], pot };
    setHandMoves(prev => [...prev, move]);
    nextPhase();
  };

  const nextPhase = () => {
    const newDeck = [...deck];

    if (phase === 'preflop') {
      dealCommunityCards(3);
      setPhase('flop');
      setGameMessage('Flop dealt');
    } else if (phase === 'flop') {
      dealCommunityCards(1);
      setPhase('turn');
      setGameMessage('Turn dealt');
    } else if (phase === 'turn') {
      dealCommunityCards(1);
      setPhase('river');
      setGameMessage('River dealt');
    } else if (phase === 'river') {
      showdown();
      return;
    }

    setDeck(newDeck);
    setCurrentBet(0);

    if (settings.aiCoachEnabled && communityCards.length > 0) {
      const advice = getAIAdvice(playerHand, [...communityCards], pot, 0, 'BTN', skillLevel, phase);
      setAiAdvice(advice);
    }
  };

  const showdown = () => {
    const playerResult = evaluateHand([...playerHand, ...communityCards]);
    const bestOpp = opponents.reduce((best, opp) => {
      const oppResult = evaluateHand([...opp.hand, ...communityCards]);
      return oppResult.rank > best.rank ? oppResult : best;
    }, { rank: -1 });

    const won = playerResult.rank > bestOpp.rank;
    const chipsWon = won ? pot : 0;

    setGameMessage(won ? `You won with ${playerResult.name}! +${pot} chips` : `Lost. Opponent had ${bestOpp.name}`);
    setHandResult({ won, chipsWon: won ? chipsWon : -currentBet, hand: playerResult.name });
    setGameActive(false);

    addHandToHistory({
      id: Date.now(),
      hand: playerHand,
      board: communityCards,
      phase: 'showdown',
      action: won ? 'win' : 'lose',
      won,
      chipsWon: won ? chipsWon : -currentBet,
      handRank: playerResult.name,
      timestamp: new Date().toISOString(),
      gameType,
      moves: handMoves,
    });

    setTimeout(() => {
      setDealerPos(prev => (prev + 1) % 6);
      startNewHand();
    }, 3000);
  };

  useEffect(() => {
    if (playerHand.length > 0 && settings.aiCoachEnabled) {
      const advice = getAIAdvice(playerHand, communityCards, pot, currentBet, 'BTN', skillLevel, phase);
      setAiAdvice(advice);
    }
  }, [phase, playerHand, communityCards, pot, currentBet, skillLevel, settings.aiCoachEnabled]);

  const handStrength = playerHand.length > 0 ? getHandStrength(playerHand, communityCards) : null;
  const equity = communityCards.length >= 3 ? calculateEquity(playerHand, communityCards, 1, 500) : handStrength?.strength;
  const potOdds = calculatePotOdds(currentBet, pot);

  return (
    <div className="table-page">
      <header className="table-header">
        <button className="icon-btn" onClick={() => navigate('/home')}>
          <Home size={20} />
        </button>
        <div className="table-info">
          <span className="game-badge">{gameType === 'holdem' ? "Texas Hold'em" : gameType}</span>
          <span className="phase-badge">{phase.toUpperCase()}</span>
        </div>
        <button className={`coach-toggle ${showCoach ? 'active' : ''}`} onClick={() => setShowCoach(!showCoach)}>
          <Brain size={18} />
          <span>AI Coach</span>
        </button>
      </header>

      <div className="table-layout">
        <div className="poker-table">
          <div className="table-felt">
            <div className="pot-display">
              <div className="pot-amount">
                <Chip value={100} size="sm" />
                <span>Pot: {pot}</span>
              </div>
            </div>

            <div className="community-cards">
              {[0, 1, 2, 3, 4].map(i => (
                <Card key={i} card={communityCards[i]} hidden={!communityCards[i]} animate={!!communityCards[i]} />
              ))}
            </div>

            <div className="opponents-row">
              {opponents.map((opp, i) => (
                <div key={opp.id} className={`opponent ${opp.folded ? 'folded' : ''}`}>
                  <div className="opponent-avatar">{opp.name[0]}</div>
                  <span className="opponent-name">{opp.name}</span>
                  <span className="opponent-chips">{opp.chips}</span>
                  <div className="opponent-cards">
                    <Card card={opp.hand?.[0]} hidden={!gameActive || opp.folded} small />
                    <Card card={opp.hand?.[1]} hidden={!gameActive || opp.folded} small />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="player-area">
          <div className="player-hand">
            <div className="player-info">
              <span className="player-name">You</span>
              <span className="player-chips">{playerChips} chips</span>
              {handStrength && (
                <span className="hand-strength" style={{ color: handStrength.strength > 70 ? '#10b981' : handStrength.strength > 40 ? '#f59e0b' : '#ef4444' }}>
                  {handStrength.label} ({handStrength.strength}%)
                </span>
              )}
            </div>
            <div className="hand-cards">
              {playerHand.map((card, i) => (
                <Card key={i} card={card} animate />
              ))}
            </div>
          </div>

          {gameActive && (
            <div className="action-panel animate-slide-up">
              <div className="action-buttons">
                {currentBet === 0 ? (
                  <button className="btn-check" onClick={handleCheck}>Check</button>
                ) : (
                  <button className="btn-call" onClick={handleCall}>Call {currentBet}</button>
                )}
                <button className="btn-fold" onClick={handleFold}>Fold</button>
                <button className="btn-raise" onClick={handleRaise}>Raise {betSlider}</button>
              </div>
              <div className="bet-slider-container">
                <input
                  type="range"
                  min={20}
                  max={Math.min(playerChips, pot * 2)}
                  value={betSlider}
                  onChange={(e) => setBetSlider(parseInt(e.target.value))}
                  className="bet-slider"
                />
                <span className="bet-value">{betSlider}</span>
              </div>
            </div>
          )}

          {handResult && (
            <div className={`hand-result ${handResult.won ? 'win' : 'lose'} animate-fade-in`}>
              {handResult.won ? `🎉 Won ${handResult.chipsWon} chips!` : `Lost ${Math.abs(handResult.chipsWon)} chips`}
            </div>
          )}
        </div>

        {showCoach && settings.aiCoachEnabled && (
          <div className="coach-popup animate-fade-in">
            <div className="coach-popup-header">
              <Brain size={16} />
              <span>AI Coach</span>
              <span className="skill-badge">{skillLevel}</span>
              <button className="coach-close" onClick={() => setShowCoach(false)}>×</button>
            </div>
            <div className="coach-popup-stats">
              <span>Equity: <strong style={{ color: equity > 50 ? '#10b981' : '#ef4444' }}>{equity?.toFixed(1)}%</strong></span>
              <span>Pot Odds: <strong>{potOdds.toFixed(1)}%</strong></span>
            </div>
            <div className="coach-popup-advice">
              {aiAdvice.map((tip, i) => (
                <div key={i} className="advice-item">
                  <span className="advice-bullet">•</span>
                  <span>{tip}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
