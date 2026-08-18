/**
 * ==============================================================================
 * SETU Profile & Officer Credentials Service
 * ==============================================================================
 */

const DEFAULT_PROFILES = {
  police: {
    role: 'police',
    fullName: 'Amit Sharma',
    postNominal: 'IPS',
    designation: 'Superintendent of Police / Joint Ops Director',
    serviceId: 'IPS-2018-9412',
    department: 'State Police Law & Order HQ',
    division: 'Joint Operations Command (JOC)',
    sector: 'Sector 4 North (Jammu-Pathankot Corridor)',
    callSign: 'EAGLE-1 / POLICE-DIR',
    radioFreq: '142.850 MHz (Secure Encrypted VHF)',
    email: 'sp.ops.joc@setu.gov.in',
    phone: '+91-191-2549801 (VoIP Ext 402)',
    clearanceLevel: 'LEVEL 4 - TOP SECRET (COSMIC CIMIC)',
    dutyStatus: 'Active on Duty', // Active on Duty | Standby | Tactical Ops | Liaison
    avatarBadge: 'police',
    joinedDate: '12 Jan 2021',
    lastActive: 'Just now',
    hardwareTokenId: 'YUBI-FIPS-88219-IND',
    digitalSignature: 'SHA256:8F4A19CD2049BA72DE9401C0832F',
    bio: 'Directing multi-agency civil-military de-escalation, rapid cognitive triage against synthetic misinformation, and statutory BNSS 2023 legal cordons.',
    authorizations: [
      'Statutory BNSS Section 163 Curfew / Prohibitory SITREP Signoff',
      'PIB Multi-Channel Public Counter-Bulletin Release',
      'Inter-Agency Joint Command Handover Authorization',
      'Electronic Evidence Chain of Custody Certifier (BSA Sec 61)'
    ]
  },
  army: {
    role: 'army',
    fullName: 'Vikramaditya Singh',
    postNominal: 'SM, VSM',
    designation: 'Colonel, General Staff (Operations)',
    serviceId: 'IC-58920M',
    department: 'HQ Western Command / 9 Corps',
    division: 'Civil-Military Cooperation (CIMIC) Bureau',
    sector: 'Western Border Command - Northern Line',
    callSign: 'THUNDER-6 / CIMIC-ARMY',
    radioFreq: '38.450 MHz (MIL-STD Frequency Hopping)',
    email: 'col.ops.9corps@setu.mil.in',
    phone: 'TAC-MILNET-8821 (VoIP Ext 901)',
    clearanceLevel: 'LEVEL 4 - COMBINED DEFENSE PROTOCOL',
    dutyStatus: 'Active on Duty',
    avatarBadge: 'army',
    joinedDate: '04 Oct 2017',
    lastActive: 'Just now',
    hardwareTokenId: 'DEF-CRYPTO-99410-ARMY',
    digitalSignature: 'SHA256:3C9DE740EF1183204DA98701BC45',
    bio: 'Supervising counter-UAV air defense corridors, Section 136 BNSS army requisition SOPs, forward perimeter containment, and logistics pooling.',
    authorizations: [
      'Section 136 BNSS Armed Forces Tactical Requisition Deployment',
      'Counter-Drone Soft-Kill & Jamming Clearance',
      'Military EOD & Crash Debris Forensic Recovery Protocol',
      'Joint Armed Forces Tactical Rules of Engagement (ROE)'
    ]
  }
};

const STORAGE_KEY_PREFIX = 'setu_profile_';
const AUDIT_LOG_KEY = 'setu_audit_logs';

/**
 * Gets the current profile for a given role (or active role).
 */
export function getOfficerProfile(role = 'police') {
  try {
    const raw = localStorage.getItem(`${STORAGE_KEY_PREFIX}${role}`);
    if (raw) {
      return JSON.parse(raw);
    }
  } catch (e) {
    console.warn("Error reading profile from storage:", e);
  }
  return DEFAULT_PROFILES[role] || DEFAULT_PROFILES.police;
}

/**
 * Saves updated profile data to localStorage and dispatches a window event.
 */
export function saveOfficerProfile(role, updatedData) {
  try {
    const current = getOfficerProfile(role);
    const merged = { ...current, ...updatedData, lastUpdated: new Date().toISOString() };
    localStorage.setItem(`${STORAGE_KEY_PREFIX}${role}`, JSON.stringify(merged));
    
    // Log audit event
    logOfficerAction(role, `Updated command profile credentials for ${merged.fullName}`);
    
    // Dispatch custom event for real-time reactivity across components
    window.dispatchEvent(new CustomEvent('setu_profile_updated', { detail: { role, profile: merged } }));
    return merged;
  } catch (e) {
    console.error("Error saving profile:", e);
    return null;
  }
}

/**
 * Resets profile to defaults.
 */
export function resetOfficerProfile(role) {
  const defaults = DEFAULT_PROFILES[role] || DEFAULT_PROFILES.police;
  localStorage.setItem(`${STORAGE_KEY_PREFIX}${role}`, JSON.stringify(defaults));
  window.dispatchEvent(new CustomEvent('setu_profile_updated', { detail: { role, profile: defaults } }));
  return defaults;
}

/**
 * Logs an action performed by the current officer into local audit trail.
 */
export function logOfficerAction(role, actionText) {
  try {
    const logs = getAuditLogs();
    const newEntry = {
      id: Date.now(),
      role,
      action: actionText,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
      date: new Date().toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' })
    };
    const updated = [newEntry, ...logs].slice(0, 30); // Keep latest 30 actions
    localStorage.setItem(AUDIT_LOG_KEY, JSON.stringify(updated));
    window.dispatchEvent(new CustomEvent('setu_audit_updated', { detail: updated }));
    return updated;
  } catch (e) {
    console.warn("Failed to log audit action:", e);
  }
  return [];
}

/**
 * Gets audit logs.
 */
export function getAuditLogs() {
  try {
    const raw = localStorage.getItem(AUDIT_LOG_KEY);
    if (raw) {
      return JSON.parse(raw);
    }
  } catch (e) {}
  
  // Seed sample logs if empty
  return [
    {
      id: 1,
      role: 'police',
      action: 'Verified and signed off on PIB Fact-Check Counter Bulletin #84',
      timestamp: '11:42 AM',
      date: 'Today'
    },
    {
      id: 2,
      role: 'army',
      action: 'Authorized UAV soft-kill jammer in Sector 4 Northern Corridor',
      timestamp: '10:15 AM',
      date: 'Today'
    },
    {
      id: 3,
      role: 'police',
      action: 'Submitted Section 163 BNSS Curfew Assessment SITREP to DM',
      timestamp: '09:05 AM',
      date: 'Today'
    },
    {
      id: 4,
      role: 'army',
      action: 'Logged into Secure Terminal via FIPS-140 Hardware Key',
      timestamp: '08:30 AM',
      date: 'Today'
    }
  ];
}
