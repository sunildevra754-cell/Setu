import React, { useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import RumorFeed from './pages/RumorFeed';
import DeepfakeTriage from './pages/DeepfakeTriage';
import JointHandover from './pages/JointHandover';
import LegalAssistant from './pages/LegalAssistant';
import VoiceReports from './pages/VoiceReports';
import ResourceMatcher from './pages/ResourceMatcher';
import CommandMap from './pages/CommandMap';
import AfterAction from './pages/AfterAction';
import Profile from './pages/Profile';
import Sidebar from './components/Sidebar';
import TopBar from './components/TopBar';

function App() {
  const [userRole, setUserRole] = useState(() => localStorage.getItem('setu_role') || null);

  const handleLogin = (role) => {
    setUserRole(role);
    localStorage.setItem('setu_role', role);
  };

  const handleLogout = () => {
    setUserRole(null);
    localStorage.removeItem('setu_role');
  };

  const handleRoleToggle = () => {
    const nextRole = userRole === 'police' ? 'army' : 'police';
    setUserRole(nextRole);
    localStorage.setItem('setu_role', nextRole);
  };

  if (!userRole) {
    return <Login onLogin={handleLogin} />;
  }

  return (
    <BrowserRouter>
      <div className="flex h-screen bg-slate-50 overflow-hidden font-sans text-slate-800">
        <Sidebar role={userRole} onRoleToggle={handleRoleToggle} onLogout={handleLogout} />
        <div className="flex-1 flex flex-col h-screen overflow-hidden">
          <TopBar role={userRole} onRoleToggle={handleRoleToggle} onLogout={handleLogout} />
          <main className="flex-1 overflow-y-auto bg-slate-100 p-8 scrollbar-thin">
            <Routes>
              <Route path="/" element={<Navigate to="/dashboard" replace />} />
              <Route path="/dashboard" element={<Dashboard role={userRole} />} />
              <Route path="/rumor-feed" element={<RumorFeed role={userRole} />} />
              <Route path="/deepfake-triage" element={<DeepfakeTriage role={userRole} />} />
              <Route path="/joint-handover" element={<JointHandover role={userRole} />} />
              <Route path="/legal-assistant" element={<LegalAssistant role={userRole} />} />
              <Route path="/voice-reports" element={<VoiceReports role={userRole} />} />
              <Route path="/resource-matcher" element={<ResourceMatcher role={userRole} />} />
              <Route path="/command-map" element={<CommandMap role={userRole} />} />
              <Route path="/after-action" element={<AfterAction role={userRole} />} />
              <Route path="/profile" element={<Profile role={userRole} />} />
              <Route path="*" element={<Navigate to="/dashboard" replace />} />
            </Routes>
          </main>
        </div>
      </div>
    </BrowserRouter>
  );
}

export default App;