import { createBrowserRouter, RouterProvider, Navigate, Outlet } from 'react-router-dom';
import { SettingsProvider, useSettings } from './context/SettingsContext';
import { ProgressProvider } from './context/ProgressContext';
import Layout from './components/Layout';
import Onboarding from './pages/Onboarding';
import Home from './pages/Home';
import Flashcard from './pages/Flashcard';
import Choice from './pages/Choice';
import Results from './pages/Results';
import Settings from './pages/Settings';

function Providers() {
  return (
    <SettingsProvider>
      <ProgressProvider>
        <Outlet />
      </ProgressProvider>
    </SettingsProvider>
  );
}

function RequireSettings({ children }) {
  const { settings } = useSettings();
  if (!settings) return <Navigate to="/onboarding" replace />;
  return children;
}

const router = createBrowserRouter([{
  element: <Providers />,
  children: [{
    element: <Layout />,
    children: [
      { path: '/onboarding', element: <Onboarding /> },
      { path: '/', element: <RequireSettings><Home /></RequireSettings> },
      { path: '/practice/flashcard/:unitKey', element: <RequireSettings><Flashcard /></RequireSettings> },
      { path: '/practice/choice/:unitKey', element: <RequireSettings><Choice /></RequireSettings> },
      { path: '/results', element: <RequireSettings><Results /></RequireSettings> },
      { path: '/settings', element: <RequireSettings><Settings /></RequireSettings> },
    ],
  }],
}]);

export default function App() {
  return <RouterProvider router={router} />;
}
