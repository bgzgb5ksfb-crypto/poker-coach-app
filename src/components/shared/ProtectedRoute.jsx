import { useAppStore } from '../store/appStore';
import { Navigate, useLocation } from 'react-router-dom';

export default function App() {
  const { onboardingComplete } = useAppStore();
  const location = useLocation();

  if (!onboardingComplete && location.pathname !== '/onboarding') {
    return <Navigate to="/onboarding" replace />;
  }

  return null;
}
