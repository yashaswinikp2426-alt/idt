import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { LuminaProvider } from './context/LuminaContext';
import AppShell from './components/AppShell';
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

function WorkspaceRoute({ children }) {
  return <AppShell>{children}</AppShell>;
}

export default function App() {
  return (
    <LuminaProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route
            path="/overview"
            element={
              <WorkspaceRoute>
                <OverviewDashboard />
              </WorkspaceRoute>
            }
          />
          <Route
            path="/hardware"
            element={
              <WorkspaceRoute>
                <HardwareSimulation />
              </WorkspaceRoute>
            }
          />
          <Route
            path="/design-thinking"
            element={
              <WorkspaceRoute>
                <DesignThinkingModule />
              </WorkspaceRoute>
            }
          />
          <Route
            path="/testing-lab"
            element={
              <WorkspaceRoute>
                <TestingLab />
              </WorkspaceRoute>
            }
          />
          <Route
            path="/data-logs"
            element={
              <WorkspaceRoute>
                <DataLogsModule />
              </WorkspaceRoute>
            }
          />
          <Route
            path="/reports"
            element={
              <WorkspaceRoute>
                <ReportsAnalytics />
              </WorkspaceRoute>
            }
          />
          <Route
            path="/smart-city"
            element={
              <WorkspaceRoute>
                <SmartCityVisualization />
              </WorkspaceRoute>
            }
          />
          <Route
            path="/faults"
            element={
              <WorkspaceRoute>
                <FaultDispatch />
              </WorkspaceRoute>
            }
          />
          <Route
            path="/roi"
            element={
              <WorkspaceRoute>
                <RoiCalculator />
              </WorkspaceRoute>
            }
          />
          <Route
            path="/settings"
            element={
              <WorkspaceRoute>
                <SettingsPage />
              </WorkspaceRoute>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </LuminaProvider>
  );
}
