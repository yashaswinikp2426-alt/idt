import React, { useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useNavigate } from 'react-router-dom';
import { LuminaProvider } from './context/LuminaContext';
import AppShell from './components/AppShell';
import LoginScreen from './components/LoginScreen';
import LandingPage from './components/LandingPage';
import OverviewDashboard from './components/OverviewDashboard';
import HardwareSimulation from './components/HardwareSimulation';
import DesignThinkingModule from './components/DesignThinkingModule';
import TestingLab from './components/TestingLab';
import DataLogsModule from './components/DataLogsModule';
import ReportsAnalytics from './components/ReportsAnalytics';
import SmartCityVisualization from './components/SmartCityVisualization';
import FaultDispatch from './components/FaultDispatch';
import RoiCalculator from './components/RoiCalculator';
import SettingsPage from './components/SettingsPage';

const SESSION_KEY = 'lumina_operator_session';

const DEFAULT_SESSION = {
  operatorId: 'VTU-DEMO-158',
  role: 'Lab Showcase Operator',
  badge: 'DEMO',
  isDemo: true,
};

function readInitialSession() {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (raw === 'LOGGED_OUT') return null;
    if (raw) return JSON.parse(raw);
  } catch {
    // ignore storage errors
  }
  return DEFAULT_SESSION;
}

function AppRoutes({ session, onLogin, onLogout }) {
  const navigate = useNavigate();

  const renderWorkspace = (element) => {
    if (!session) {
      return <Navigate to="/login" replace />;
    }
    return (
      <AppShell session={session} onLogout={() => {
        onLogout();
        navigate('/login', { replace: true });
      }}>
        {element}
      </AppShell>
    );
  };

  return (
    <Routes>
      {/* Standalone Public SaaS Landing Page */}
      <Route path="/" element={<LandingPage session={session} onLogout={onLogout} />} />

      {/* Dedicated Operator Login Page */}
      <Route
        path="/login"
        element={
          <LoginScreen
            onLogin={(nextSession) => {
              onLogin(nextSession);
              navigate('/overview', { replace: true });
            }}
            onBackHome={() => navigate('/')}
          />
        }
      />

      {/* Protected SaaS Engineering Workspace Routes */}
      <Route path="/overview" element={renderWorkspace(<OverviewDashboard />)} />
      <Route path="/hardware" element={renderWorkspace(<HardwareSimulation />)} />
      <Route path="/design-thinking" element={renderWorkspace(<DesignThinkingModule />)} />
      <Route path="/testing-lab" element={renderWorkspace(<TestingLab />)} />
      <Route path="/data-logs" element={renderWorkspace(<DataLogsModule />)} />
      <Route path="/reports" element={renderWorkspace(<ReportsAnalytics />)} />
      <Route path="/smart-city" element={renderWorkspace(<SmartCityVisualization />)} />
      <Route path="/faults" element={renderWorkspace(<FaultDispatch />)} />
      <Route path="/roi" element={renderWorkspace(<RoiCalculator />)} />
      <Route path="/settings" element={renderWorkspace(<SettingsPage />)} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  const [session, setSession] = useState(readInitialSession);

  const handleLogin = (nextSession) => {
    setSession(nextSession);
    try {
      localStorage.setItem(SESSION_KEY, JSON.stringify(nextSession));
    } catch {
      // ignore storage errors
    }
  };

  const handleLogout = () => {
    setSession(null);
    try {
      localStorage.setItem(SESSION_KEY, 'LOGGED_OUT');
    } catch {
      // ignore storage errors
    }
  };

  return (
    <LuminaProvider>
      <BrowserRouter>
        <AppRoutes session={session} onLogin={handleLogin} onLogout={handleLogout} />
      </BrowserRouter>
    </LuminaProvider>
  );
}
