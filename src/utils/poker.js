const SUITS = ['hearts', 'diamonds', 'clubs', 'spades'];
const RANKS = ['2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K', 'A'];
const RANK_VALUES = { '2': 2, '3': 3, '4': 4, '5': 5, '6': 6, '7': 7, '8': 8, '9': 9, '10': 10, 'J': 11, 'Q': 12, 'K': 13, 'A': 14 };

export function createDeck() {
  const deck = [];
  for (const suit of SUITS) {
    for (const rank of RANKS) {
      deck.push({ rank, suit, value: RANK_VALUES[rank] });
    }
  }
  return shuffleDeck(deck);
}

export function shuffleDeck(deck) {
  const shuffled = [...deck];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

export function dealCards(deck, count = 2) {
  const cards = deck.splice(0, count);
  return cards;
}

export function getCardSymbol(card) {
  const suitSymbols = { hearts: '♥', diamonds: '♦', clubs: '♣', spades: '♠' };
  return `${card.rank}${suitSymbols[card.suit]}`;
}

export function isRedSuit(suit) {
  return suit === 'hearts' || suit === 'diamonds';
}

export function evaluateHand(cards) {
  if (cards.length < 5) return { rank: 0, name: 'High Card', cards };

  const values = cards.map(c => c.value).sort((a, b) => b - a);
  const suits = cards.map(c => c.suit);

  const isFlush = suits.some(s => suits.filter(x => x === s).length >= 5);
  const uniqueValues = [...new Set(values)];
  const isStraight = checkStraight(uniqueValues);

  const counts = {};
  values.forEach(v => counts[v] = (counts[v] || 0) + 1);
  const groups = Object.entries(counts).map(([v, c]) => ({ value: parseInt(v), count: c })).sort((a, b) => b.count - a.count || b.value - a.value);

  if (isFlush && isStraight) return { rank: 8, name: 'Straight Flush', cards };
  if (groups[0].count === 4) return { rank: 7, name: 'Four of a Kind', cards };
  if (groups[0].count === 3 && groups[1]?.count === 2) return { rank: 6, name: 'Full House', cards };
  if (isFlush) return { rank: 5, name: 'Flush', cards };
  if (isStraight) return { rank: 4, name: 'Straight', cards };
  if (groups[0].count === 3) return { rank: 3, name: 'Three of a Kind', cards };
  if (groups[0].count === 2 && groups[1]?.count === 2) return { rank: 2, name: 'Two Pair', cards };
  if (groups[0].count === 2) return { rank: 1, name: 'One Pair', cards };
  return { rank: 0, name: 'High Card', cards };
}

function checkStraight(values) {
  const sorted = [...values].sort((a, b) => b - a);
  for (let i = 0; i <= sorted.length - 5; i++) {
    if (sorted[i] - sorted[i + 4] === 4 && new Set(sorted.slice(i, i + 5)).size === 5) return true;
  }
  if (sorted.includes(14) && sorted.includes(2) && sorted.includes(3) && sorted.includes(4) && sorted.includes(5)) return true;
  return false;
}

export function calculateEquity(hand, board, opponents = 1, simulations = 1000) {
  let wins = 0;
  for (let i = 0; i < simulations; i++) {
    const deck = createDeck();
    const usedCards = [...hand, ...board];
    const filteredDeck = deck.filter(c => !usedCards.some(u => u.rank === c.rank && u.suit === c.suit));
    const remainingBoard = board.length < 5 ? filteredDeck.splice(0, 5 - board.length) : [];
    const finalBoard = [...board, ...remainingBoard];
    const playerHand = evaluateHand([...hand, ...finalBoard]);

    let playerWins = true;
    for (let j = 0; j < opponents; j++) {
      const oppHand = filteredDeck.splice(0, 2);
      const oppResult = evaluateHand([...oppHand, ...finalBoard]);
      if (oppResult.rank > playerHand.rank || (oppResult.rank === playerHand.rank && compareHighCards(oppResult.cards, playerHand.cards) > 0)) {
        playerWins = false;
        break;
      }
    }
    if (playerWins) wins++;
  }
  return (wins / simulations) * 100;
}

function compareHighCards(cards1, cards2) {
  const v1 = [...new Set(cards1.map(c => c.value))].sort((a, b) => b - a);
  const v2 = [...new Set(cards2.map(c => c.value))].sort((a, b) => b - a);
  for (let i = 0; i < Math.min(v1.length, v2.length); i++) {
    if (v1[i] !== v2[i]) return v1[i] - v2[i];
  }
  return 0;
}

export function calculatePotOdds(callAmount, potSize) {
  if (callAmount === 0) return 100;
  return (callAmount / (potSize + callAmount)) * 100;
}

export function getHandStrength(hand, board) {
  if (board.length === 0) {
    const v1 = hand[0].value;
    const v2 = hand[1].value;
    const suited = hand[0].suit === hand[1].suit;
    const pair = v1 === v2;
    const gap = Math.abs(v1 - v2);

    if (pair && v1 >= 10) return { strength: 95, label: 'Premium Pair' };
    if (pair) return { strength: 75, label: 'Medium Pair' };
    if (v1 >= 13 && v2 >= 13) return { strength: 85, label: 'Premium High Cards' };
    if (v1 >= 12 || v2 >= 12) return { strength: 65, label: 'Strong High Card' };
    if (suited && gap <= 2) return { strength: 55, label: 'Suited Connector' };
    if (suited) return { strength: 45, label: 'Suited' };
    if (gap <= 2) return { strength: 40, label: 'Connector' };
    return { strength: 25, label: 'Weak Hand' };
  }

  const result = evaluateHand([...hand, ...board]);
  const strengthMap = { 0: 15, 1: 45, 2: 60, 3: 75, 4: 85, 5: 90, 6: 95, 7: 98, 8: 100 };
  return { strength: strengthMap[result.rank] || 15, label: result.name };
}

export function getAIAdvice(hand, board, pot, bet, position, skillLevel, gamePhase) {
  const { strength, label } = getHandStrength(hand, board);
  const potOdds = calculatePotOdds(bet, pot);
  const equity = board.length >= 3 ? calculateEquity(hand, board, 1, 500) : strength;

  const advice = {
    beginner: [],
    intermediate: [],
    advanced: [],
  };

  if (skillLevel === 'beginner' || skillLevel === 'intermediate' || skillLevel === 'advanced') {
    advice.beginner.push(`Your hand: ${label} (${strength}% strength)`);
    if (gamePhase === 'preflop') {
      if (strength >= 75) advice.beginner.push('Strong hand! Consider raising.');
      else if (strength >= 45) advice.beginner.push('Decent hand. You can call or raise.');
      else advice.beginner.push('Weak hand. Consider folding unless the bet is small.');
    } else {
      if (equity > potOdds + 10) advice.beginner.push('Good odds! Consider calling or raising.');
      else if (equity > potOdds) advice.beginner.push('Marginal situation. Be cautious.');
      else advice.beginner.push('Pot odds suggest folding might be best.');
    }
  }

  if (skillLevel === 'intermediate' || skillLevel === 'advanced') {
    advice.intermediate.push(`Pot odds: ${potOdds.toFixed(1)}%, Estimated equity: ${equity.toFixed(1)}%`);
    if (gamePhase === 'preflop') {
      const posAdvice = position === 'early' ? 'Early position: play tighter' : position === 'late' ? 'Late position: can play more hands' : 'Middle position: moderate range';
      advice.intermediate.push(posAdvice);
    }
    if (equity > 60) advice.intermediate.push('Strong equity - value bet/raise recommended');
    else if (equity > 40) advice.intermediate.push('Medium equity - consider pot control');
  }

  if (skillLevel === 'advanced') {
    advice.advanced.push(`GTO baseline: ${strength > 70 ? 'bet 75% pot' : strength > 50 ? 'bet 50% pot' : 'check/call'}`);
    advice.advanced.push(`Range advantage: ${board.length >= 3 ? analyzeBoardTexture(board) : 'N/A'}`);
    advice.advanced.push(`Exploitative adjustment: Target loose players with value bets, tight players with bluffs`);
  }

  return advice[skillLevel] || advice.beginner;
}

function analyzeBoardTexture(board) {
  if (board.length < 3) return 'Unknown';
  const values = board.map(c => c.value);
  const suits = board.map(c => c.suit);
  const suited = suits.some(s => suits.filter(x => x === s).length >= 2);
  const connected = values.sort((a, b) => a - b).every((v, i, arr) => i === 0 || v - arr[i-1] <= 3);
  if (suited && connected) return 'Wet board - many draws possible';
  if (suited) return 'Flush draw possible';
  if (connected) return 'Straight draw possible';
  return 'Dry board - few draws';
}

export const POSITIONS = ['SB', 'BB', 'UTG', 'UTG+1', 'MP', 'MP+1', 'CO', 'BTN'];

export const GAME_TYPES = [
  { id: 'holdem', name: 'Texas Hold\'em', description: '2 hole cards, 5 community cards', icon: '🃏' },
  { id: 'omaha', name: 'Omaha', description: '4 hole cards, use exactly 2', icon: '🎴' },
  { id: 'omaha-hilo', name: 'Omaha Hi-Lo', description: 'Split pot between high and low', icon: '🎯' },
];

export const SKILL_LEVELS = [
  { id: 'beginner', name: 'Beginner', description: 'Learning the basics, simple tips', icon: '🌱' },
  { id: 'intermediate', name: 'Intermediate', description: 'Know the rules, want strategy depth', icon: '📈' },
  { id: 'advanced', name: 'Advanced', description: 'Experienced player, GTO concepts', icon: '🏆' },
];

export const PLAY_MODES = [
  { id: 'vs-ai', name: 'vs AI Bots', description: 'Practice against AI opponents', icon: '🤖' },
  { id: 'solo', name: 'Solo Practice', description: 'Play at your own pace with AI coach', icon: '🎯' },
  { id: 'review', name: 'Hand Review', description: 'Analyze past hands with AI', icon: '📊' },
];
