import { isRedSuit, getCardSymbol } from '../../utils/poker';

export default function Card({ card, hidden = false, small = false, animate = false }) {
  if (hidden) {
    return (
      <div className={`card card-hidden ${small ? 'card-small' : ''} ${animate ? 'animate-deal' : ''}`}>
        <div className="card-back">
          <div className="card-back-pattern"></div>
        </div>
      </div>
    );
  }

  if (!card) return null;

  const red = isRedSuit(card.suit);
  return (
    <div className={`card ${small ? 'card-small' : ''} ${animate ? 'animate-deal' : ''} ${red ? 'card-red' : 'card-black'}`}>
      <div className="card-corner card-corner-top">
        <span className="card-rank">{card.rank}</span>
        <span className="card-suit">{getCardSymbol(card)}</span>
      </div>
      <div className="card-center">{getCardSymbol(card)}</div>
      <div className="card-corner card-corner-bottom">
        <span className="card-rank">{card.rank}</span>
        <span className="card-suit">{getCardSymbol(card)}</span>
      </div>
    </div>
  );
}
