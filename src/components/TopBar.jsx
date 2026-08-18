import React, { useState, useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { 
  Bell, 
  Search, 
  Shield, 
  User, 
  ChevronDown, 
  LogOut, 
  BadgeCheck, 
  Activity, 
  Shuffle,
  Award
} from 'lucide-react';
import { getOfficerProfile, saveOfficerProfile } from '../services/profileService';

function TopBar({ role, onRoleToggle, onLogout }) {
  const location = useLocation();
  const navigate = useNavigate();
  const [profile, setProfile] = useState(() => getOfficerProfile(role));
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  // Sync profile on role change or custom event
  useEffect(() => {
    setProfile(getOfficerProfile(role));
  }, [role]);

  useEffect(() => {
    const handleProfileUpdate = (e) => {
      if (e.detail && e.detail.profile) {
        if (e.detail.role === role) {
          setProfile(e.detail.profile);
        }
      }
    };
    window.addEventListener('setu_profile_updated', handleProfileUpdate);
    return () => window.removeEventListener('setu_profile_updated', handleProfileUpdate);
  }, [role]);

  // Click outside listener for profile dropdown
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Map route pathnames to readable title names
  const pageTitles = {
    '/dashboard': 'National Incident Command Dashboard',
    '/rumor-feed': 'Cognitive Warfare & Rumor Feed',
    '/deepfake-triage': 'Synthetic Media & Deepfake Triage',
    '/joint-handover': 'Inter-Agency Handover Protocol',
    '/legal-assistant': 'Sovereign Law AI Assistant',
    '/voice-reports': 'Multi-Lingual Voice Dispatches',
    '/resource-matcher': 'Tactical Resource Optimizer',
    '/command-map': 'Strategic Command & Control Map',
    '/after-action': 'After Action Intelligence Reports',
    '/profile': 'Officer Command Profile & Identity Bureau',
  };

  const title = pageTitles[location.pathname] || 'SETU Command Center';

  // Role theme styles
  const isPolice = role === 'police';
  const themeBg = isPolice ? 'bg-police-blue' : 'bg-army-green';

  const handleStatusChange = (newStatus) => {
    const updated = saveOfficerProfile(role, { dutyStatus: newStatus });
    if (updated) setProfile(updated);
  };

  // Initials for avatar fallback
  const getInitials = (name) => {
    if (!name) return isPolice ? 'SP' : 'COL';
    const parts = name.split(' ').filter(Boolean);
    if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    return name.slice(0, 2).toUpperCase();
  };

  return (
    <header className={`${themeBg} text-white px-8 py-4 flex items-center justify-between shadow-md transition-colors duration-500 z-20`}>
      {/* Page Title & Breadcrumbs */}
      <div>
        <div className="flex items-center gap-2 text-xs text-white/70 font-semibold uppercase tracking-wider">
          <span>SETU Hub</span>
          <span>/</span>
          <span className="text-white capitalize">{role} Command</span>
        </div>
        <h2 className="text-xl font-bold mt-1 text-white tracking-wide">{title}</h2>
      </div>

      {/* Right Side Actions */}
      <div className="flex items-center gap-6">
        {/* Search Input */}
        <div className="relative hidden md:block">
          <input
            type="text"
            placeholder="Search dispatches, resources, files..."
            className="w-72 pl-10 pr-4 py-2 text-sm bg-white/10 hover:bg-white/15 focus:bg-white focus:text-slate-900 border border-white/20 focus:border-white rounded-lg outline-hidden placeholder-white/60 transition-all text-white"
          />
          <Search className="absolute left-3 top-2.5 w-4 h-4 text-white/60 pointer-events-none" />
        </div>

        {/* Live Incident Counter Badge */}
        <div className="flex items-center gap-2 bg-black/25 border border-white/15 px-3 py-1.5 rounded-lg">
          <span className="relative flex h-2.5 w-2.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-red-500"></span>
          </span>
          <span className="text-xs font-semibold tracking-wider">
            18 ACTIVE INCIDENTS
          </span>
        </div>

        {/* Notifications and Profile */}
        <div className="flex items-center gap-3">
          {/* Notification Bell */}
          <button className="relative p-2 hover:bg-white/10 rounded-lg transition-colors cursor-pointer" title="Alerts">
            <Bell className="w-5 h-5" />
            <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-accent-amber rounded-full border-2 border-slate-900"></span>
          </button>

          {/* Interactive Profile Dropdown */}
          <div className="relative border-l border-white/20 pl-4" ref={dropdownRef}>
            <button
              onClick={() => setIsDropdownOpen(!isDropdownOpen)}
              className="flex items-center gap-2.5 hover:bg-white/10 p-1.5 rounded-xl transition-all cursor-pointer select-none text-left"
              title="Open Command Profile Menu"
            >
              <div className="relative">
                <div className={`w-9 h-9 rounded-xl flex items-center justify-center font-bold text-xs shadow-xs ${
                  isPolice ? 'bg-blue-900 text-blue-200 border border-blue-400/40' : 'bg-emerald-950 text-emerald-200 border border-emerald-400/40'
                }`}>
                  {isPolice ? <Shield className="w-4 h-4" /> : <Award className="w-4 h-4" />}
                </div>
                <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 bg-emerald-400 border-2 border-slate-900 rounded-full" title={profile.dutyStatus}></span>
              </div>

              <div className="hidden lg:block leading-tight">
                <p className="text-xs font-bold flex items-center gap-1">
                  <span>{profile.fullName}</span>
                  {profile.postNominal && <span className="text-white/70 text-[10px]">({profile.postNominal})</span>}
                </p>
                <span className="text-[10px] text-white/75 font-mono truncate max-w-[130px] block">
                  {profile.serviceId}
                </span>
              </div>
              <ChevronDown className={`w-3.5 h-3.5 text-white/70 transition-transform ${isDropdownOpen ? 'rotate-180' : ''}`} />
            </button>

            {/* Dropdown Menu */}
            {isDropdownOpen && (
              <div className="absolute right-0 mt-2 w-72 bg-white text-slate-800 rounded-2xl shadow-2xl border border-slate-150 p-3 space-y-3 z-50 animate-in fade-in zoom-in-95 duration-150">
                {/* Header info */}
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 font-mono">
                      {isPolice ? 'POLICE COMMAND' : 'ARMY COMMAND'}
                    </span>
                    <span className="text-[10px] bg-emerald-100 text-emerald-800 font-bold px-2 py-0.5 rounded-full">
                      {profile.dutyStatus}
                    </span>
                  </div>
                  <h4 className="text-sm font-extrabold text-slate-800 mt-1">{profile.fullName}</h4>
                  <p className="text-[11px] text-slate-500 font-medium truncate">{profile.designation}</p>
                </div>

                {/* Duty Status Selector */}
                <div className="space-y-1 px-1">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Set Duty Status</span>
                  <div className="grid grid-cols-2 gap-1.5">
                    {['Active on Duty', 'Standby', 'Tactical Ops', 'Joint Liaison'].map(status => (
                      <button
                        key={status}
                        onClick={() => handleStatusChange(status)}
                        className={`px-2 py-1 text-[11px] font-bold rounded-lg transition-colors text-center cursor-pointer ${
                          profile.dutyStatus === status 
                            ? 'bg-slate-800 text-white' 
                            : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                        }`}
                      >
                        {status}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Menu Items */}
                <div className="pt-2 border-t border-slate-100 space-y-1">
                  <button
                    onClick={() => {
                      setIsDropdownOpen(false);
                      navigate('/profile');
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 rounded-xl transition-colors cursor-pointer text-left"
                  >
                    <User className="w-4 h-4 text-accent-amber" />
                    <span>View Command Profile & Security Credentials</span>
                  </button>

                  {onRoleToggle && (
                    <button
                      onClick={() => {
                        setIsDropdownOpen(false);
                        onRoleToggle();
                      }}
                      className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 rounded-xl transition-colors cursor-pointer text-left"
                    >
                      <Shuffle className="w-4 h-4 text-police-blue" />
                      <span>Switch to {isPolice ? 'Army Command' : 'Police Command'}</span>
                    </button>
                  )}

                  {onLogout && (
                    <button
                      onClick={() => {
                        setIsDropdownOpen(false);
                        onLogout();
                      }}
                      className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-semibold text-red-600 hover:bg-red-50 rounded-xl transition-colors cursor-pointer text-left"
                    >
                      <LogOut className="w-4 h-4" />
                      <span>Sign Out Terminal</span>
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}

export default TopBar;
