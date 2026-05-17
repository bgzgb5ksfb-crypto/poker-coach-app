import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppStore } from '../../store/appStore';
import GameTypeSelector from '../components/onboarding/GameTypeSelector';
import SkillLevelSelector from '../components/onboarding/SkillLevelSelector';

export default function Onboarding() {
  const navigate = useNavigate();
  const completeOnboarding = useAppStore((s) => s.completeOnboarding);
  const [step, setStep] = useState(1);
  const [gameType, setGameType] = useState(null);
  const [skillLevel, setSkillLevel] = useState(null);

  const handleContinue = () => {
    if (step === 1 && gameType) {
      setStep(2);
    } else if (step === 2 && skillLevel) {
      completeOnboarding(gameType, skillLevel);
      navigate('/home');
    }
  };

  return (
    <div className="onboarding-page">
      <div className="onboarding-container animate-fade-in">
        <div className="onboarding-header">
          <div className="logo">
            <span className="logo-icon">♠</span>
            <span className="logo-text">PokerCoach</span>
          </div>
          <div className="step-indicators">
            <div className={`step-dot ${step >= 1 ? 'active' : ''}`} />
            <div className={`step-dot ${step >= 2 ? 'active' : ''}`} />
          </div>
        </div>

        <div className="onboarding-content">
          {step === 1 && (
            <GameTypeSelector selected={gameType} onSelect={setGameType} />
          )}
          {step === 2 && (
            <SkillLevelSelector selected={skillLevel} onSelect={setSkillLevel} />
          )}
        </div>

        <button
          className="btn-primary onboarding-btn"
          onClick={handleContinue}
          disabled={(step === 1 && !gameType) || (step === 2 && !skillLevel)}
        >
          {step === 1 ? 'Continue' : 'Start Playing'}
        </button>
      </div>
    </div>
  );
}
