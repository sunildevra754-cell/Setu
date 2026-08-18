import React, { useState, useEffect } from 'react';
import {
  Shield,
  User,
  BadgeCheck,
  Radio,
  Lock,
  Key,
  Clock,
  Save,
  RotateCcw,
  CheckCircle2,
  AlertTriangle,
  FileText,
  Activity,
  Phone,
  Mail,
  MapPin,
  Sparkles,
  Layers,
  Award,
  Terminal,
  Zap,
  Check
} from 'lucide-react';
import {
  getOfficerProfile,
  saveOfficerProfile,
  resetOfficerProfile,
  getAuditLogs,
  logOfficerAction
} from '../services/profileService';

function Profile({ role }) {
  const [profile, setProfile] = useState(() => getOfficerProfile(role));
  const [formData, setFormData] = useState(() => getOfficerProfile(role));
  const [isEditing, setIsEditing] = useState(false);
  const [savedAlert, setSavedAlert] = useState(false);
  const [auditLogs, setAuditLogs] = useState(() => getAuditLogs());
  const [sessionSeconds, setSessionSeconds] = useState(14820); // ~4 hours on shift

  // Sync profile when role prop changes
  useEffect(() => {
    const current = getOfficerProfile(role);
    setProfile(current);
    setFormData(current);
    setIsEditing(false);
  }, [role]);

  // Live session timer ticking
  useEffect(() => {
    const timer = setInterval(() => {
      setSessionSeconds(prev => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Listen for audit log updates
  useEffect(() => {
    const handleAuditUpdate = (e) => {
      if (e.detail) setAuditLogs(e.detail);
    };
    window.addEventListener('setu_audit_updated', handleAuditUpdate);
    return () => window.removeEventListener('setu_audit_updated', handleAuditUpdate);
  }, []);

  const formatTimer = (totalSec) => {
    const hrs = Math.floor(totalSec / 3600);
    const mins = Math.floor((totalSec % 3600) / 60);
    const secs = totalSec % 60;
    return `${hrs.toString().padStart(2, '0')}h : ${mins.toString().padStart(2, '0')}m : ${secs.toString().padStart(2, '0')}s`;
  };

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSave = (e) => {
    e.preventDefault();
    const updated = saveOfficerProfile(role, formData);
    if (updated) {
      setProfile(updated);
      setIsEditing(false);
      setSavedAlert(true);
      setTimeout(() => setSavedAlert(false), 3000);
    }
  };

  const handleReset = () => {
    if (window.confirm("Reset profile details to official default command credentials?")) {
      const reset = resetOfficerProfile(role);
      setProfile(reset);
      setFormData(reset);
      setIsEditing(false);
      logOfficerAction(role, `Reset credentials to command default for ${reset.fullName}`);
    }
  };

  const handleStatusChange = (newStatus) => {
    handleInputChange('dutyStatus', newStatus);
    const updated = saveOfficerProfile(role, { ...formData, dutyStatus: newStatus });
    if (updated) {
      setProfile(updated);
      logOfficerAction(role, `Changed operational duty status to: ${newStatus}`);
    }
  };

  const isPolice = role === 'police';
  const themeColor = isPolice ? 'bg-police-blue' : 'bg-army-green';
  const badgeBorderColor = isPolice ? 'border-blue-400' : 'border-emerald-400';

  return (
    <div className="max-w-7xl mx-auto space-y-6 select-text pb-12">
      {/* Alert Banner for Save feedback */}
      {savedAlert && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 p-4 rounded-xl flex items-center justify-between shadow-xs animate-in fade-in slide-in-from-top-2 duration-300">
          <div className="flex items-center gap-3">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0" />
            <div>
              <p className="text-sm font-bold">Command Credentials Updated & Synchronized</p>
              <p className="text-xs text-emerald-600">Changes saved to secure device storage and broadcast to SETU Joint Command Node.</p>
            </div>
          </div>
          <span className="text-[10px] uppercase font-bold tracking-wider bg-emerald-200/60 text-emerald-900 px-2.5 py-1 rounded-md">Live Sync</span>
        </div>
      )}

      {/* Hero Header Card */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        {/* Banner with Gradient & Tactical Grid */}
        <div className={`h-36 ${themeColor} relative p-6 flex items-end justify-between overflow-hidden`}>
          <div className="absolute inset-0 opacity-15 bg-[radial-gradient(#fff_1px,transparent_1px)] [background-size:16px_16px]"></div>
          <div className="relative z-10 flex items-center gap-2 text-white/80 text-xs font-semibold uppercase tracking-wider">
            <Shield className="w-4 h-4 text-accent-amber" />
            <span>SETU Identity & Sovereign Credentials Bureau</span>
          </div>

          <div className="relative z-10 hidden sm:flex items-center gap-2 bg-black/30 backdrop-blur-md px-3.5 py-1.5 rounded-lg border border-white/15 text-white text-xs font-mono">
            <Clock className="w-3.5 h-3.5 text-accent-amber animate-pulse" />
            <span>SHIFT: {formatTimer(sessionSeconds)}</span>
          </div>
        </div>

        {/* Profile Content Bar */}
        <div className="p-6 pt-0 relative flex flex-col md:flex-row justify-between items-start md:items-end gap-6 border-b border-slate-100 pb-6">
          {/* Avatar & Main Info */}
          <div className="flex flex-col sm:flex-row items-start sm:items-end gap-5 -mt-12">
            {/* Avatar Badge */}
            <div className="relative">
              <div className={`w-24 h-24 rounded-2xl bg-slate-900 border-4 ${badgeBorderColor} shadow-xl flex items-center justify-center text-white font-bold text-3xl overflow-hidden`}>
                {isPolice ? (
                  <div className="flex flex-col items-center justify-center bg-gradient-to-br from-blue-900 via-slate-900 to-blue-950 w-full h-full text-blue-300">
                    <Shield className="w-10 h-10 mb-0.5" />
                    <span className="text-[10px] font-mono tracking-widest">POLICE</span>
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center bg-gradient-to-br from-emerald-950 via-slate-900 to-emerald-900 w-full h-full text-emerald-300">
                    <Award className="w-10 h-10 mb-0.5" />
                    <span className="text-[10px] font-mono tracking-widest">ARMY</span>
                  </div>
                )}
              </div>
              <span className="absolute bottom-1 right-1 w-4 h-4 rounded-full bg-emerald-500 border-2 border-white ring-2 ring-emerald-400/40" title="Officer Online"></span>
            </div>

            {/* Officer Details */}
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="text-2xl font-extrabold text-slate-800 tracking-tight">
                  {profile.fullName}
                  {profile.postNominal && <span className="text-slate-500 font-semibold text-lg ml-1.5">({profile.postNominal})</span>}
                </h1>
                <span className={`text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full border ${
                  isPolice 
                    ? 'bg-blue-50 text-blue-700 border-blue-200' 
                    : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                }`}>
                  {profile.serviceId}
                </span>
              </div>
              <p className="text-sm font-semibold text-slate-600 mt-0.5">{profile.designation}</p>
              <p className="text-xs text-slate-400 mt-0.5 flex items-center gap-1.5">
                <span>{profile.department}</span>
                <span>•</span>
                <span className="font-mono text-slate-600">{profile.sector}</span>
              </p>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-3 self-stretch sm:self-auto justify-end">
            {!isEditing ? (
              <button
                onClick={() => setIsEditing(true)}
                className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-900 text-white text-xs font-bold transition-all shadow-xs flex items-center gap-2 cursor-pointer"
              >
                <FileText className="w-4 h-4 text-accent-amber" />
                <span>Edit Credentials</span>
              </button>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setFormData(profile);
                    setIsEditing(false);
                  }}
                  className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSave}
                  className="px-4 py-2 rounded-xl bg-accent-amber hover:bg-amber-600 text-slate-950 text-xs font-bold transition-all shadow-md shadow-accent-amber/20 flex items-center gap-1.5 cursor-pointer"
                >
                  <Save className="w-4 h-4" />
                  <span>Save Changes</span>
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Live Operational Status Strip */}
        <div className="bg-slate-50 px-6 py-4 flex flex-wrap items-center justify-between gap-4 text-xs font-medium border-b border-slate-100">
          <div className="flex items-center gap-3">
            <span className="text-slate-500 font-bold uppercase tracking-wider text-[11px]">Duty Status:</span>
            <div className="flex bg-white p-1 rounded-lg border border-slate-200 shadow-2xs">
              {['Active on Duty', 'Standby', 'Tactical Ops', 'Joint Liaison'].map((status) => (
                <button
                  key={status}
                  onClick={() => handleStatusChange(status)}
                  className={`px-3 py-1 rounded-md text-xs font-bold transition-all cursor-pointer ${
                    (formData.dutyStatus || profile.dutyStatus) === status
                      ? 'bg-slate-800 text-white shadow-2xs'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  {status}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-4 text-slate-500 font-mono">
            <div className="flex items-center gap-1.5">
              <Radio className="w-3.5 h-3.5 text-accent-amber" />
              <span>CALLSIGN: <strong className="text-slate-700">{profile.callSign}</strong></span>
            </div>
            <span>•</span>
            <div className="flex items-center gap-1.5">
              <Lock className="w-3.5 h-3.5 text-emerald-600" />
              <span>TOKEN: <strong className="text-slate-700">{profile.hardwareTokenId}</strong></span>
            </div>
          </div>
        </div>
      </div>

      {/* Grid: Profile Form / Details & Live Security Modules */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Columns: Credentials & Contact Information */}
        <div className="lg:col-span-2 space-y-6">
          {/* Main Credentials Panel */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-6">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div className="flex items-center gap-2.5">
                <BadgeCheck className="w-5 h-5 text-accent-amber" />
                <h2 className="text-base font-bold text-slate-800">Operational Command Record</h2>
              </div>
              <span className="text-[11px] font-mono text-slate-400">AUTHENTICATED DISPATCHER</span>
            </div>

            <form onSubmit={handleSave} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Full Name */}
                <div>
                  <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1.5">
                    Officer Full Name
                  </label>
                  <input
                    type="text"
                    disabled={!isEditing}
                    value={formData.fullName || ''}
                    onChange={(e) => handleInputChange('fullName', e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl focus:border-accent-amber outline-hidden disabled:bg-slate-50 disabled:text-slate-700 font-medium transition-colors"
                  />
                </div>

                {/* Post Nominal / Honors */}
                <div>
                  <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1.5">
                    Post-Nominals / Medals
                  </label>
                  <input
                    type="text"
                    disabled={!isEditing}
                    value={formData.postNominal || ''}
                    onChange={(e) => handleInputChange('postNominal', e.target.value)}
                    placeholder="e.g. IPS, SM, VSM"
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl focus:border-accent-amber outline-hidden disabled:bg-slate-50 disabled:text-slate-700 font-medium transition-colors"
                  />
                </div>

                {/* Designation */}
                <div>
                  <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1.5">
                    Official Designation / Rank
                  </label>
                  <input
                    type="text"
                    disabled={!isEditing}
                    value={formData.designation || ''}
                    onChange={(e) => handleInputChange('designation', e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl focus:border-accent-amber outline-hidden disabled:bg-slate-50 disabled:text-slate-700 font-medium transition-colors"
                  />
                </div>

                {/* Service ID */}
                <div>
                  <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1.5">
                    Service Number / IC / IPS Code
                  </label>
                  <input
                    type="text"
                    disabled={!isEditing}
                    value={formData.serviceId || ''}
                    onChange={(e) => handleInputChange('serviceId', e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl focus:border-accent-amber outline-hidden disabled:bg-slate-50 disabled:text-slate-700 font-mono font-medium transition-colors"
                  />
                </div>

                {/* Department / Headquarters */}
                <div>
                  <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1.5">
                    Parent Command / Department
                  </label>
                  <input
                    type="text"
                    disabled={!isEditing}
                    value={formData.department || ''}
                    onChange={(e) => handleInputChange('department', e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl focus:border-accent-amber outline-hidden disabled:bg-slate-50 disabled:text-slate-700 font-medium transition-colors"
                  />
                </div>

                {/* Sector */}
                <div>
                  <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1.5">
                    Operational Sector & Jurisdiction
                  </label>
                  <input
                    type="text"
                    disabled={!isEditing}
                    value={formData.sector || ''}
                    onChange={(e) => handleInputChange('sector', e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl focus:border-accent-amber outline-hidden disabled:bg-slate-50 disabled:text-slate-700 font-medium transition-colors"
                  />
                </div>
              </div>

              {/* Bio / Directive */}
              <div>
                <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1.5">
                  Officer Mission Directive / Scope of Authority
                </label>
                <textarea
                  rows="3"
                  disabled={!isEditing}
                  value={formData.bio || ''}
                  onChange={(e) => handleInputChange('bio', e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl focus:border-accent-amber outline-hidden disabled:bg-slate-50 disabled:text-slate-700 font-medium transition-colors resize-none leading-relaxed"
                />
              </div>

              {/* Secure Comms Grid */}
              <div className="pt-2 border-t border-slate-100">
                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">Secure Field Communications</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-500 mb-1 flex items-center gap-1.5">
                      <Radio className="w-3 h-3 text-accent-amber" />
                      Encrypted Radio Frequency
                    </label>
                    <input
                      type="text"
                      disabled={!isEditing}
                      value={formData.radioFreq || ''}
                      onChange={(e) => handleInputChange('radioFreq', e.target.value)}
                      className="w-full px-3 py-2 text-xs font-mono border border-slate-200 rounded-lg focus:border-accent-amber outline-hidden disabled:bg-slate-50 text-slate-700"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-500 mb-1 flex items-center gap-1.5">
                      <Phone className="w-3 h-3 text-emerald-600" />
                      Tactical VoIP / Phone
                    </label>
                    <input
                      type="text"
                      disabled={!isEditing}
                      value={formData.phone || ''}
                      onChange={(e) => handleInputChange('phone', e.target.value)}
                      className="w-full px-3 py-2 text-xs font-mono border border-slate-200 rounded-lg focus:border-accent-amber outline-hidden disabled:bg-slate-50 text-slate-700"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-500 mb-1 flex items-center gap-1.5">
                      <Mail className="w-3 h-3 text-blue-600" />
                      Official Gov Network Email
                    </label>
                    <input
                      type="email"
                      disabled={!isEditing}
                      value={formData.email || ''}
                      onChange={(e) => handleInputChange('email', e.target.value)}
                      className="w-full px-3 py-2 text-xs font-mono border border-slate-200 rounded-lg focus:border-accent-amber outline-hidden disabled:bg-slate-50 text-slate-700"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-500 mb-1 flex items-center gap-1.5">
                      <Zap className="w-3 h-3 text-purple-600" />
                      Tactical Call Sign
                    </label>
                    <input
                      type="text"
                      disabled={!isEditing}
                      value={formData.callSign || ''}
                      onChange={(e) => handleInputChange('callSign', e.target.value)}
                      className="w-full px-3 py-2 text-xs font-mono font-bold border border-slate-200 rounded-lg focus:border-accent-amber outline-hidden disabled:bg-slate-50 text-slate-700"
                    />
                  </div>
                </div>
              </div>

              {/* Action buttons if editing */}
              {isEditing && (
                <div className="pt-4 flex items-center justify-between border-t border-slate-100">
                  <button
                    type="button"
                    onClick={handleReset}
                    className="px-3.5 py-2 rounded-xl text-xs font-bold text-red-600 hover:bg-red-50 border border-red-200 transition-colors flex items-center gap-1.5 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Reset Defaults</span>
                  </button>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setIsEditing(false)}
                      className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 transition-colors cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-5 py-2 rounded-xl text-xs font-bold bg-accent-amber hover:bg-amber-600 text-slate-950 transition-all shadow-md shadow-accent-amber/20 flex items-center gap-1.5 cursor-pointer"
                    >
                      <Save className="w-3.5 h-3.5" />
                      <span>Save Credentials</span>
                    </button>
                  </div>
                </div>
              )}
            </form>
          </div>

          {/* Statutory & Tactical Authorizations Card */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4">
            <div className="flex items-center gap-2.5 border-b border-slate-100 pb-3">
              <Award className="w-5 h-5 text-emerald-600" />
              <div>
                <h3 className="text-sm font-bold text-slate-800">Verified Sovereign Authorizations</h3>
                <p className="text-[11px] text-slate-400">Statutory and inter-agency powers activated for this credential set</p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {(profile.authorizations || []).map((auth, idx) => (
                <div key={idx} className="p-3.5 bg-slate-50 border border-slate-200/80 rounded-xl flex items-start gap-2.5">
                  <div className="p-1 rounded-md bg-emerald-100 text-emerald-700 mt-0.5">
                    <Check className="w-3.5 h-3.5 stroke-[3]" />
                  </div>
                  <span className="text-xs font-semibold text-slate-700 leading-snug">{auth}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Security Hardware & Live Audit Trail */}
        <div className="space-y-6">
          {/* Security Clearance Card */}
          <div className="bg-slate-900 text-white rounded-2xl p-6 shadow-md border border-slate-800 space-y-4 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-accent-amber/10 rounded-full blur-2xl pointer-events-none"></div>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Lock className="w-4 h-4 text-accent-amber" />
                <span className="text-xs font-bold uppercase tracking-wider text-slate-300">Security Clearance</span>
              </div>
              <span className="text-[10px] font-mono bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 px-2 py-0.5 rounded-full font-bold">
                VERIFIED
              </span>
            </div>

            <div>
              <p className="text-xs font-bold text-accent-amber font-mono tracking-wider">{profile.clearanceLevel}</p>
              <p className="text-[11px] text-slate-400 mt-1 leading-relaxed">
                Authorized for real-time Sovereign AI legal reasoning, BNSS Section 136 military handovers, and emergency PIB broadcast dispatch.
              </p>
            </div>

            <div className="pt-3 border-t border-slate-800 space-y-2 text-xs font-mono">
              <div className="flex justify-between text-slate-400">
                <span>CRYPTO ENGINE:</span>
                <span className="text-slate-200">AES-256 GCM</span>
              </div>
              <div className="flex justify-between text-slate-400">
                <span>DIGITAL SIGNATURE:</span>
                <span className="text-slate-200 truncate max-w-[140px]" title={profile.digitalSignature}>
                  {profile.digitalSignature}
                </span>
              </div>
              <div className="flex justify-between text-slate-400">
                <span>FIPS TOKEN:</span>
                <span className="text-accent-amber font-bold">{profile.hardwareTokenId}</span>
              </div>
            </div>
          </div>

          {/* Live Activity Audit Trail */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <Activity className="w-4 h-4 text-police-blue" />
                <h3 className="text-sm font-bold text-slate-800">Command Audit Trail</h3>
              </div>
              <span className="text-[10px] font-mono text-slate-400">LIVE LOGS</span>
            </div>

            <div className="space-y-3 max-h-[380px] overflow-y-auto pr-1">
              {auditLogs.map((log) => (
                <div key={log.id} className="p-3 bg-slate-50/80 hover:bg-slate-50 border border-slate-150 rounded-xl text-xs space-y-1 transition-colors">
                  <div className="flex items-center justify-between text-[10px]">
                    <span className={`font-bold uppercase px-1.5 py-0.2 rounded ${
                      log.role === 'police' ? 'bg-blue-100 text-blue-800' : 'bg-emerald-100 text-emerald-800'
                    }`}>
                      {log.role}
                    </span>
                    <span className="text-slate-400 font-mono">{log.timestamp} • {log.date}</span>
                  </div>
                  <p className="text-slate-700 font-medium leading-snug">{log.action}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Profile;
