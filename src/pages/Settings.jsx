import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppStore } from '../store/appStore';
import { GAME_TYPES, SKILL_LEVELS } from '../utils/poker';
import { Home, Save, RefreshCw } from 'lucide-react';

export default function Settings() {
  const navigate = useNavigate();
  const {
    gameType, skillLevel, settings,
    updateGameType, updateSkillLevel, updateSetting, resetStats
  } = useAppStore();

  const [localGameType, setLocalGameType] = useState(gameType);
  const [localSkillLevel, setLocalSkillLevel] = useState(skillLevel);
  const [apiKey, setApiKey] = useState(settings.openaiApiKey || '');
  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    updateGameType(localGameType);
    updateSkillLevel(localSkillLevel);
    updateSetting('openaiApiKey', apiKey);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const handleReset = () => {
    if (confirm('Are you sure you want to reset all stats and history?')) {
      resetStats();
    }
  };

  return (
    <div className="settings-page">
      <header className="page-header">
        <button className="icon-btn" onClick={() => navigate('/home')}>
          <Home size={20} />
        </button>
        <h2>Settings</h2>
        <div className="header-spacer" />
      </header>

      <div className="settings-content animate-fade-in">
        <section className="settings-section">
          <h3>Game Preferences</h3>
          <div className="setting-item">
            <label>Game Type</label>
            <select value={localGameType} onChange={(e) => setLocalGameType(e.target.value)}>
              {GAME_TYPES.map(g => (
                <option key={g.id} value={g.id}>{g.name}</option>
              ))}
            </select>
          </div>
          <div className="setting-item">
            <label>Skill Level</label>
            <select value={localSkillLevel} onChange={(e) => setLocalSkillLevel(e.target.value)}>
              {SKILL_LEVELS.map(s => (
                <option key={s.id} value={s.id}>{s.name}</option>
              ))}
            </select>
          </div>
        </section>

        <section className="settings-section">
          <h3>AI Coach</h3>
          <div className="setting-item toggle-item">
            <label>Enable AI Coach</label>
            <button
              className={`toggle ${settings.aiCoachEnabled ? 'on' : 'off'}`}
              onClick={() => updateSetting('aiCoachEnabled', !settings.aiCoachEnabled)}
            >
              <div className="toggle-knob" />
            </button>
          </div>
          <div className="setting-item">
            <label>OpenAI API Key (optional)</label>
            <input
              type="password"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              placeholder="sk-..."
            />
          </div>
        </section>

        <section className="settings-section">
          <h3>Display</h3>
          <div className="setting-item toggle-item">
            <label>Animations</label>
            <button
              className={`toggle ${settings.animationsEnabled ? 'on' : 'off'}`}
              onClick={() => updateSetting('animationsEnabled', !settings.animationsEnabled)}
            >
              <div className="toggle-knob" />
            </button>
          </div>
        </section>

        <section className="settings-section danger">
          <h3>Data</h3>
          <button className="btn-danger" onClick={handleReset}>
            <RefreshCw size={16} />
            Reset All Stats & History
          </button>
        </section>

        <button className="btn-primary save-btn" onClick={handleSave}>
          <Save size={18} />
          {saved ? 'Saved!' : 'Save Changes'}
        </button>
      </div>
    </div>
  );
}
