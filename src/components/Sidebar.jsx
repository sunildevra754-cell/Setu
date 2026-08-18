import React, { useState, useEffect } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Radio,
  ShieldAlert,
  ArrowLeftRight,
  Scale,
  Mic,
  Cpu,
  Map,
  FileText,
  LogOut,
  Shield,
  Shuffle,
  BadgeCheck,
  Award
} from 'lucide-react';
import { getOfficerProfile } from '../services/profileService';

function Sidebar({ role, onRoleToggle, onLogout }) {
  const navigate = useNavigate();
  const [profile, setProfile] = useState(() => getOfficerProfile(role));

  useEffect(() => {
    setProfile(getOfficerProfile(role));
  }, [role]);

  useEffect(() => {
    const handleProfileUpdate = (e) => {
      if (e.detail && e.detail.profile && e.detail.role === role) {
        setProfile(e.detail.profile);
      }
    };
    window.addEventListener('setu_profile_updated', handleProfileUpdate);
    return () => window.removeEventListener('setu_profile_updated', handleProfileUpdate);
  }, [role]);

  const navItems = [
    { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { name: 'Rumor Feed', path: '/rumor-feed', icon: Radio },
    { name: 'Deepfake Triage', path: '/deepfake-triage', icon: ShieldAlert },
    { name: 'Joint Handover', path: '/joint-handover', icon: ArrowLeftRight },
    { name: 'Legal Assistant', path: '/legal-assistant', icon: Scale },
    { name: 'Voice Reports', path: '/voice-reports', icon: Mic },
    { name: 'Resource Matcher', path: '/resource-matcher', icon: Cpu },
    { name: 'Command Map', path: '/command-map', icon: Map },
    { name: 'After Action', path: '/after-action', icon: FileText },
    { name: 'Officer Profile', path: '/profile', icon: BadgeCheck },
  ];

  const isPolice = role === 'police';

  return (
    <aside className="w-64 bg-slate-900 text-slate-100 flex flex-col h-screen sticky top-0 border-r border-slate-800 z-30 select-none">
      {/* Header / Logo */}
      <div className="p-6 border-b border-slate-800 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-accent-amber flex items-center justify-center font-bold text-slate-900 text-lg shadow-lg shadow-accent-amber/20">
            S
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-wider text-white">SETU</h1>
            <p className="text-[10px] text-slate-400 font-semibold tracking-widest uppercase">
              Task Unification
            </p>
          </div>
        </div>
      </div>

      {/* Nav Links */}
      <nav className="flex-1 px-4 py-5 overflow-y-auto space-y-1 scrollbar-thin scrollbar-thumb-slate-800 scrollbar-track-transparent">
        {navItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium transition-all group ${
                isActive
                  ? 'bg-accent-amber text-slate-900 font-semibold shadow-md shadow-accent-amber/15'
                  : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/60'
              }`
            }
          >
            {({ isActive }) => (
              <>
                <item.icon
                  className={`w-4.5 h-4.5 transition-transform group-hover:scale-105 ${
                    isActive ? 'text-slate-900' : 'text-slate-400 group-hover:text-slate-200'
                  }`}
                />
                <span>{item.name}</span>
              </>
            )}
          </NavLink>
        ))}
      </nav>

      {/* Bottom Profile & Role Section */}
      <div className="p-4 border-t border-slate-800 bg-slate-950/50 space-y-3">
        {/* Clickable Officer Card */}
        <div 
          onClick={() => navigate('/profile')}
          className="p-2.5 rounded-xl bg-slate-900 hover:bg-slate-800/80 border border-slate-800 transition-all cursor-pointer flex items-center justify-between group"
          title="Open Officer Profile"
        >
          <div className="flex items-center gap-2.5 overflow-hidden">
            <div className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold text-xs flex-shrink-0 ${
              isPolice ? 'bg-blue-900/60 text-blue-300 border border-blue-500/30' : 'bg-emerald-950/60 text-emerald-300 border border-emerald-500/30'
            }`}>
              {isPolice ? <Shield className="w-4 h-4" /> : <Award className="w-4 h-4" />}
            </div>
            <div className="text-left overflow-hidden">
              <p className="text-xs font-bold text-white group-hover:text-accent-amber transition-colors truncate">
                {profile.fullName}
              </p>
              <span className="text-[10px] text-slate-400 block truncate font-mono">
                {profile.dutyStatus}
              </span>
            </div>
          </div>
          
          <BadgeCheck className="w-4 h-4 text-accent-amber flex-shrink-0 opacity-70 group-hover:opacity-100 transition-opacity" />
        </div>

        {/* Role Toggle & Mode Badge */}
        <div className="flex items-center justify-between pt-1">
          <div className="flex items-center gap-2">
            <span className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full inline-block ${
              isPolice 
                ? 'bg-blue-900/40 text-blue-300 border border-blue-800/50' 
                : 'bg-emerald-950/40 text-emerald-300 border border-emerald-800/50'
            }`}>
              {isPolice ? 'POLICE MODE' : 'ARMY MODE'}
            </span>
          </div>
          
          {/* Quick Role Toggle */}
          <button
            onClick={onRoleToggle}
            title="Switch between Police and Army Command"
            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition-colors cursor-pointer"
          >
            <Shuffle className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Logout Button */}
        <button
          onClick={onLogout}
          className="w-full flex items-center justify-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium text-slate-400 hover:text-white hover:bg-red-950/30 hover:border-red-900/40 border border-transparent transition-all cursor-pointer"
        >
          <LogOut className="w-3.5 h-3.5 text-red-500" />
          <span>Exit Command Center</span>
        </button>
      </div>
    </aside>
  );
}

export default Sidebar;
