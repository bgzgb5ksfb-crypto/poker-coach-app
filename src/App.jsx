import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useAppStore } from './store/appStore';
import './App.css';
import Onboarding from './pages/Onboarding';
import Home from './pages/Home';
import PokerTable from './pages/PokerTable';
import HandHistory from './pages/HandHistory';
import Stats from './pages/Stats';
import Settings from './pages/Settings';

function App() {
  const { onboardingComplete } = useAppStore();

  return (
    <div className="iphone-frame">
      <div className="iphone-device">
        <div className="iphone-notch"></div>
        <div className="iphone-screen">
          <BrowserRouter>
            <Routes>
              <Route path="/onboarding" element={<Onboarding />} />
              <Route
                path="/home"
                element={onboardingComplete ? <Home /> : <Navigate to="/onboarding" />}
              />
              <Route
                path="/table"
                element={onboardingComplete ? <PokerTable /> : <Navigate to="/onboarding" />}
              />
              <Route
                path="/history"
                element={onboardingComplete ? <HandHistory /> : <Navigate to="/onboarding" />}
              />
              <Route
                path="/stats"
                element={onboardingComplete ? <Stats /> : <Navigate to="/onboarding" />}
              />
              <Route
                path="/settings"
                element={onboardingComplete ? <Settings /> : <Navigate to="/onboarding" />}
              />
              <Route
                path="/"
                element={<Navigate to={onboardingComplete ? '/home' : '/onboarding'} replace />}
              />
            </Routes>
          </BrowserRouter>
        </div>
        <div className="iphone-home-indicator"></div>
      </div>
    </div>
  );
}

export default App;
