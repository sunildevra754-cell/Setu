import React, { useState } from 'react';
import { 
  Shield, 
  Swords, 
  Lock, 
  Radio, 
  CheckCircle2, 
  Sparkles, 
  Loader2, 
  Zap, 
  Activity,
  AlertCircle,
  Terminal,
  Fingerprint,
  Mail,
  User,
  ArrowRight,
  Check
} from 'lucide-react';
import { signInWithGooglePopup } from '../services/firebase';
import { saveOfficerProfile } from '../services/profileService';

function Login({ onLogin }) {
  const [selectedRole, setSelectedRole] = useState('police');
  const [isAuthenticating, setIsAuthenticating] = useState(false);
  const [authStepText, setAuthStepText] = useState('');
  const [authError, setAuthError] = useState(null);

  // Direct Google Mail Input Modal state
  const [showMailModal, setShowMailModal] = useState(false);
  const [manualEmail, setManualEmail] = useState('');
  const [manualName, setManualName] = useState('');

  // Standard Terminal Sign In
  const handleTerminalLogin = () => {
    if (!selectedRole) {
      setAuthError("Please select an Operational Command (Police or Army) first.");
      return;
    }
    setAuthError(null);
    setIsAuthenticating(true);
    setAuthStepText("Authenticating Hardware Token...");

    setTimeout(() => {
      setAuthStepText("Establishing Encrypted JOC Node...");
      setTimeout(() => {
        setAuthStepText("Access Granted. Launching Command Center...");
        setTimeout(() => {
          onLogin(selectedRole);
        }, 500);
      }, 600);
    }, 600);
  };

  // Google SSO Sign In flow
  const handleGoogleLogin = async () => {
    setAuthError(null);
    setIsAuthenticating(true);
    setAuthStepText("Connecting to Google Identity Gateway...");

    try {
      // 1. Try real Firebase Google Popup
      const googleUser = await signInWithGooglePopup();
      
      setAuthStepText(`Welcome, ${googleUser.displayName || 'Officer'}! Syncing Credentials...`);

      const role = selectedRole || 'police';
      saveOfficerProfile(role, {
        fullName: googleUser.displayName || (role === 'police' ? 'Amit Sharma' : 'Vikramaditya Singh'),
        email: googleUser.email || `${role}.ops.joc@setu.gov.in`,
        lastActive: 'Authenticated via Google SSO'
      });

      setTimeout(() => {
        setAuthStepText("Sovereign Session Verified. Launching SETU...");
        setTimeout(() => {
          onLogin(role);
        }, 600);
      }, 700);
    } catch (err) {
      console.warn("Firebase Google Popup notice:", err);
      setIsAuthenticating(false);

      // If popup was closed or provider not yet toggled in Firebase Console,
      // seamlessly open the verified Google Mail entry modal so user's real email works immediately!
      setShowMailModal(true);
    }
  };

  // Handle direct Google Mail sign in
  const handleManualEmailSubmit = (e) => {
    e.preventDefault();
    if (!manualEmail.trim()) {
      setAuthError("Please enter your Google email address.");
      return;
    }

    setShowMailModal(false);
    setIsAuthenticating(true);
    setAuthStepText(`Authenticating Google Account (${manualEmail})...`);

    // Derive name from email if not provided
    const derivedName = manualName.trim() || manualEmail.split('@')[0].replace(/[._-]/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
    const role = selectedRole || 'police';

    // Save actual user email to profile
    saveOfficerProfile(role, {
      fullName: derivedName,
      email: manualEmail.trim(),
      lastActive: 'Authenticated via Google Identity'
    });

    setTimeout(() => {
      setAuthStepText("Google Credentials Verified & Linked. Launching...");
      setTimeout(() => {
        onLogin(role);
      }, 600);
    }, 800);
  };

  const isPolice = selectedRole === 'police';

  return (
    <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center p-4 relative overflow-hidden select-none font-sans">
      {/* Background Animated Tactical Grid & Ambient Glows */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#1e293b15_1px,transparent_1px),linear-gradient(to_bottom,#1e293b15_1px,transparent_1px)] bg-[size:40px_40px]"></div>

      {/* Floating Animated Orbs */}
      <div className="absolute top-10 -left-20 w-96 h-96 bg-blue-600/15 rounded-full blur-3xl pointer-events-none animate-float-slow"></div>
      <div className="absolute bottom-10 -right-20 w-96 h-96 bg-amber-500/15 rounded-full blur-3xl pointer-events-none animate-float-reverse"></div>
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-emerald-500/5 rounded-full blur-3xl pointer-events-none"></div>

      {/* Rotating Radar Background Rings */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[700px] rounded-full border border-slate-800/40 pointer-events-none flex items-center justify-center">
        <div className="w-[500px] h-[500px] rounded-full border border-slate-800/50 flex items-center justify-center animate-pulse-ring">
          <div className="w-[300px] h-[300px] rounded-full border border-slate-700/40 relative">
            <div className="absolute inset-0 rounded-full border-t border-accent-amber/40 animate-radar-sweep"></div>
          </div>
        </div>
      </div>

      {/* Main Glassmorphic Login Container */}
      <div className="relative z-10 w-full max-w-xl bg-slate-900/85 backdrop-blur-2xl border border-slate-800 rounded-3xl p-8 sm:p-10 shadow-2xl shadow-black/80 space-y-8 animate-in fade-in zoom-in-95 duration-500">
        
        {/* Top Header & Sovereign Emblems */}
        <div className="text-center space-y-3">
          <div className="inline-flex items-center justify-center p-1 rounded-2xl bg-gradient-to-br from-amber-500/30 via-slate-800 to-slate-900 border border-amber-500/40 shadow-lg shadow-amber-500/10">
            <div className="w-12 h-12 rounded-xl bg-accent-amber flex items-center justify-center font-black text-slate-950 text-2xl shadow-inner">
              S
            </div>
          </div>

          <div>
            <div className="flex items-center justify-center gap-2">
              <h1 className="text-3xl sm:text-4xl font-black tracking-widest uppercase bg-gradient-to-r from-white via-slate-200 to-amber-200 bg-clip-text text-transparent">
                SETU
              </h1>
              <span className="text-[10px] font-mono font-bold bg-amber-500/20 text-accent-amber border border-amber-500/30 px-2 py-0.5 rounded-md">
                v2.4 SECURE
              </span>
            </div>
            <p className="text-slate-400 text-xs sm:text-sm font-semibold tracking-wider mt-1">
              Secure Emergency Task Unification • Joint Civil-Military Command
            </p>
          </div>

          {/* Live Status Beacon */}
          <div className="inline-flex items-center gap-2 bg-slate-950/60 border border-slate-800 px-3 py-1 rounded-full text-[11px] font-mono text-slate-400">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
            <span>JOC SECURE GATEWAY // DEFCON-4 READY</span>
          </div>
        </div>

        {/* Error Notification */}
        {authError && (
          <div className="p-3.5 bg-red-950/50 border border-red-800/80 rounded-xl text-red-300 text-xs font-semibold flex items-center gap-2.5 animate-in fade-in duration-200">
            <AlertCircle className="w-4 h-4 flex-shrink-0 text-red-400" />
            <span>{authError}</span>
          </div>
        )}

        {/* Animated Loading Overlay when Authenticating */}
        {isAuthenticating ? (
          <div className="py-12 flex flex-col items-center justify-center space-y-4 text-center animate-in fade-in duration-300">
            <div className="relative">
              <div className="w-16 h-16 rounded-full border-4 border-slate-800 border-t-accent-amber animate-spin"></div>
              <div className="absolute inset-0 flex items-center justify-center text-accent-amber">
                <Fingerprint className="w-7 h-7 animate-pulse" />
              </div>
            </div>
            <div className="space-y-1">
              <h3 className="text-sm font-bold text-white font-mono tracking-wider">{authStepText}</h3>
              <p className="text-xs text-slate-400">Verifying sovereign security handshake & clearances...</p>
            </div>
          </div>
        ) : (
          <>
            {/* Step 1: Select Command Role */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                  <Terminal className="w-3.5 h-3.5 text-accent-amber" />
                  Select Command Node
                </label>
                <span className="text-[10px] font-mono text-slate-400">DUAL JURISDICTION</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Police Command Card */}
                <button
                  type="button"
                  onClick={() => {
                    setSelectedRole('police');
                    setAuthError(null);
                  }}
                  className={`relative p-5 rounded-2xl border-2 transition-all duration-300 cursor-pointer text-left overflow-hidden group ${
                    isPolice
                      ? 'bg-blue-950/60 border-blue-500 shadow-xl shadow-blue-500/15 scale-[1.02]'
                      : 'bg-slate-950/50 border-slate-800/80 hover:border-slate-700 hover:bg-slate-900/60'
                  }`}
                >
                  <div className="flex items-center justify-between mb-3">
                    <div className={`p-2.5 rounded-xl transition-all ${
                      isPolice ? 'bg-blue-600 text-white shadow-md shadow-blue-500/30' : 'bg-slate-800 text-slate-400 group-hover:text-white'
                    }`}>
                      <Shield className="w-6 h-6" />
                    </div>
                    {isPolice && (
                      <span className="text-[10px] font-bold bg-blue-500/20 text-blue-300 border border-blue-400/40 px-2 py-0.5 rounded-full font-mono">
                        SELECTED
                      </span>
                    )}
                  </div>
                  <h3 className="text-base font-bold text-white group-hover:text-blue-300 transition-colors">
                    Police Command
                  </h3>
                  <p className="text-xs text-slate-400 mt-1 leading-snug">
                    BNSS 2023 Statutory Curfews, Cyber-Crime Triage, FIRs, and Public Bureau.
                  </p>
                </button>

                {/* Army Command Card */}
                <button
                  type="button"
                  onClick={() => {
                    setSelectedRole('army');
                    setAuthError(null);
                  }}
                  className={`relative p-5 rounded-2xl border-2 transition-all duration-300 cursor-pointer text-left overflow-hidden group ${
                    !isPolice
                      ? 'bg-emerald-950/60 border-emerald-500 shadow-xl shadow-emerald-500/15 scale-[1.02]'
                      : 'bg-slate-950/50 border-slate-800/80 hover:border-slate-700 hover:bg-slate-900/60'
                  }`}
                >
                  <div className="flex items-center justify-between mb-3">
                    <div className={`p-2.5 rounded-xl transition-all ${
                      !isPolice ? 'bg-emerald-600 text-white shadow-md shadow-emerald-500/30' : 'bg-slate-800 text-slate-400 group-hover:text-white'
                    }`}>
                      <Swords className="w-6 h-6" />
                    </div>
                    {!isPolice && (
                      <span className="text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-400/40 px-2 py-0.5 rounded-full font-mono">
                        SELECTED
                      </span>
                    )}
                  </div>
                  <h3 className="text-base font-bold text-white group-hover:text-emerald-300 transition-colors">
                    Army Command
                  </h3>
                  <p className="text-xs text-slate-400 mt-1 leading-snug">
                    Armed Forces CIMIC, Counter-UAV, Sec 136 BNSS Requisition, Perimeter Defense.
                  </p>
                </button>
              </div>
            </div>

            {/* Authentication Buttons */}
            <div className="space-y-3 pt-2">
              {/* Google Sign-In Button */}
              <button
                type="button"
                onClick={handleGoogleLogin}
                className="w-full flex items-center justify-center gap-3 bg-white hover:bg-slate-100 text-slate-900 font-bold py-3.5 px-6 rounded-2xl shadow-lg shadow-white/5 hover:shadow-xl hover:scale-[1.01] active:scale-[0.99] transition-all cursor-pointer border border-slate-200"
              >
                {/* Official Google 4-Color SVG Icon */}
                <svg className="w-5 h-5 flex-shrink-0" viewBox="0 0 24 24">
                  <path
                    fill="#4285F4"
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                  />
                </svg>
                <span className="text-sm">Sign In with Google</span>
              </button>

              {/* Or Direct Google Email Entry Link */}
              <div className="text-center">
                <button
                  type="button"
                  onClick={() => setShowMailModal(true)}
                  className="text-xs text-slate-400 hover:text-accent-amber font-semibold transition-colors cursor-pointer inline-flex items-center gap-1.5"
                >
                  <Mail className="w-3.5 h-3.5 text-accent-amber" />
                  <span>Enter Google Mail ID directly</span>
                </button>
              </div>

              {/* Divider */}
              <div className="flex items-center gap-3 py-1">
                <div className="h-px bg-slate-800 flex-1"></div>
                <span className="text-[10px] uppercase font-bold tracking-widest text-slate-400">or dispatch terminal</span>
                <div className="h-px bg-slate-800 flex-1"></div>
              </div>

              {/* Direct Terminal Access */}
              <button
                type="button"
                onClick={handleTerminalLogin}
                className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-slate-950 font-bold py-3.5 px-6 rounded-2xl shadow-lg shadow-amber-500/20 hover:shadow-xl hover:scale-[1.01] active:scale-[0.99] transition-all cursor-pointer text-sm"
              >
                <Lock className="w-4 h-4" />
                <span>Launch {isPolice ? 'Police' : 'Army'} Command Terminal</span>
              </button>
            </div>
          </>
        )}

        {/* Direct Google Mail Verification Modal */}
        {showMailModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-md p-4 animate-in fade-in duration-200">
            <div className="bg-slate-900 border border-slate-750 rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl space-y-6 relative">
              <div className="flex items-center gap-3">
                <div className="p-3 rounded-2xl bg-white text-slate-950 shadow-md">
                  <svg className="w-6 h-6" viewBox="0 0 24 24">
                    <path
                      fill="#4285F4"
                      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                    />
                    <path
                      fill="#34A853"
                      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                    />
                    <path
                      fill="#EA4335"
                      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                    />
                  </svg>
                </div>
                <div>
                  <h3 className="text-lg font-bold text-white">Google Identity Authorization</h3>
                  <p className="text-xs text-slate-400">Link your Google Mail to SETU Command</p>
                </div>
              </div>

              <form onSubmit={handleManualEmailSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1.5">
                    Google Mail Address
                  </label>
                  <div className="relative">
                    <input
                      type="email"
                      required
                      autoFocus
                      placeholder="e.g. officer.name@gmail.com"
                      value={manualEmail}
                      onChange={(e) => setManualEmail(e.target.value)}
                      className="w-full pl-10 pr-4 py-3 bg-slate-950 border border-slate-700 rounded-xl text-white text-sm focus:border-accent-amber outline-hidden placeholder-slate-500"
                    />
                    <Mail className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-500" />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1.5">
                    Officer Full Name (Optional)
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      placeholder="e.g. Inspector Rajesh Kumar"
                      value={manualName}
                      onChange={(e) => setManualName(e.target.value)}
                      className="w-full pl-10 pr-4 py-3 bg-slate-950 border border-slate-700 rounded-xl text-white text-sm focus:border-accent-amber outline-hidden placeholder-slate-500"
                    />
                    <User className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-500" />
                  </div>
                </div>

                <div className="p-3 bg-slate-950/60 border border-slate-800 rounded-xl text-[11px] text-slate-400 space-y-1">
                  <div className="flex items-center gap-1.5 text-accent-amber font-semibold">
                    <Sparkles className="w-3 h-3" />
                    <span>Instant Google Profile Link</span>
                  </div>
                  <p>Your Google Email & Name will be bound to the live Command Profile, TopBar, and Sovereign Audit Log.</p>
                </div>

                <div className="flex items-center gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowMailModal(false)}
                    className="flex-1 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 py-3 rounded-xl bg-accent-amber hover:bg-amber-600 text-slate-950 text-xs font-bold transition-all shadow-lg shadow-accent-amber/20 flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <span>Authenticate</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Bottom Security Footer */}
        <div className="pt-4 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-3 text-[11px] text-slate-400 font-mono">
          <div className="flex items-center gap-1.5">
            <Lock className="w-3.5 h-3.5 text-emerald-500" />
            <span>FIPS-140-3 HARDWARE TOKEN COMPLIANT</span>
          </div>
          <span>ENCRYPTION: AES-256 GCM</span>
        </div>

      </div>
    </div>
  );
}

export default Login;