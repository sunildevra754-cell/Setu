import React, { useState } from 'react';
import { 
  FileText, 
  Check, 
  Edit3, 
  Download, 
  FileCheck, 
  Lock, 
  Sparkles,
  Info,
  CheckCircle2,
  Calendar,
  MapPin
} from 'lucide-react';

const INITIAL_AAR_REPORTS = [
  {
    id: 1,
    title: "Jammu Highway Blockade Resolution (Incident Ref #9081)",
    date: "14 Aug 2026",
    sector: "Pathankot-Srinagar NH44",
    summary: "At 10:00 AM, a local assembly blockaded highway checkpost 4, disrupting vital logistics convoys. Under Section 163 of BNSS, civil police coordinated with the local magistrate to issue dispersal notices. Requisitioned Army QRT Platoon 15 mobilized to support perimeter cordons. Deployed Riot-Control Vajra Vehicle #14 which successfully cleared the blockade using soft-kill dispersals. Checkpoint fully secured by 11:45 AM. Joint handover logs finalized. Communications restored. Casualties: Zero.",
    approved: false
  },
  {
    id: 2,
    title: "Uri Sector Hostile Recon Drone Intercept (Incident Ref #8012)",
    date: "10 Aug 2026",
    sector: "Uri Sector",
    summary: "At 02:40 AM, BGS military radar picked up low-altitude drone intrusion crossing the LoC. Army QRT and signals intelligence teams mobilized. Soft-kill RF jammer assets activated, forcing hostile drone crash in civilian territory. Local civil police successfully cordoned off the crash site, allowing technical forensic teams to safely retrieve flight controller flash chips. Joint SITREP filed to Command. Operations concluded.",
    approved: true
  },
  {
    id: 3,
    title: "Cognitive Curfew Audio Deepfake Mitigation (Incident Ref #7901)",
    date: "04 Aug 2026",
    sector: "Srinagar Sector",
    summary: "AI forensic checks flagged viral WhatsApp audio claiming state-wide curfew imposition as synthetic. Diagnostic triage confirmed voice cloning signatures (91% confidence). Joint denial counter-bulletins drafted in Hindi and English, then pushed to local news channels and district text hubs. Rumor neutralized, mitigating public panic. Cyber forensics dispatched to track local forwarders.",
    approved: true
  }
];

function AfterAction({ role }) {
  const [reports, setReports] = useState(INITIAL_AAR_REPORTS);
  const [editingId, setEditingId] = useState(null);
  const [editVal, setEditVal] = useState("");
  const [toastMsg, setToastMsg] = useState(null);

  const handleEditStart = (id, currentText) => {
    setEditingId(id);
    setEditVal(currentText);
  };

  const handleEditSave = (id) => {
    setReports(prev =>
      prev.map(rep => rep.id === id ? { ...rep, summary: editVal } : rep)
    );
    setEditingId(null);
    showToast("Report text updated successfully.");
  };

  const handleApprove = (id) => {
    setReports(prev =>
      prev.map(rep => rep.id === id ? { ...rep, approved: true } : rep)
    );
    showToast("Incident After-Action report officially signed and archived.");
  };

  const handleExport = (title) => {
    showToast(`Generating secure PDF... Report exported to secure local filesystem.`);
  };

  const showToast = (text) => {
    setToastMsg(text);
    setTimeout(() => {
      setToastMsg(null);
    }, 3000);
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header briefing */}
      <div className="bg-white p-6 rounded-xl border border-slate-100 shadow-xs flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
            <FileCheck className="w-6 h-6 text-accent-amber" />
            After Action Intelligence Reports
          </h1>
          <p className="text-slate-500 text-sm mt-1">
            Post-incident diagnostics and audit registers. AI generates complete operational chronologies for joint command sign-offs.
          </p>
        </div>
        <span className="text-xs bg-slate-100 border border-slate-200 text-slate-650 font-bold px-3 py-1.5 rounded-md flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5 text-accent-amber" />
          AAR Auto-Drafting Engine Active
        </span>
      </div>

      {/* Toast Notification */}
      {toastMsg && (
        <div className="bg-slate-900 text-white px-4 py-3 rounded-lg shadow-2xl flex items-center gap-2 text-xs font-semibold fixed bottom-6 right-6 z-50 animate-in fade-in slide-in-from-bottom-5">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* Reports List */}
      <div className="space-y-6">
        {reports.map((report) => {
          const isEditing = editingId === report.id;

          return (
            <div 
              key={report.id}
              className={`bg-white rounded-xl border p-6 flex flex-col gap-4 transition-all hover:shadow-md ${
                report.approved ? 'border-l-4 border-l-emerald-500 border-slate-150' : 'border-l-4 border-l-amber-500 border-slate-150'
              }`}
            >
              {/* Report Header */}
              <div className="flex flex-wrap justify-between items-start gap-4 pb-3 border-b border-slate-100">
                <div className="space-y-1">
                  <h2 className="text-base font-bold text-slate-800">{report.title}</h2>
                  <div className="flex flex-wrap items-center gap-4 text-xs text-slate-400 font-semibold">
                    <div className="flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5" />
                      <span>{report.date}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5" />
                      <span>{report.sector}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {report.approved ? (
                    <span className="bg-emerald-50 border border-emerald-200 text-emerald-800 text-[10px] font-bold px-3 py-1 rounded-full flex items-center gap-1">
                      <Lock className="w-3 h-3" />
                      ARCHIVED SIGN-OFF
                    </span>
                  ) : (
                    <span className="bg-amber-50 border border-amber-200 text-amber-805 text-[10px] font-bold px-3 py-1 rounded-full flex items-center gap-1">
                      AWAITING SIGN-OFF
                    </span>
                  )}
                </div>
              </div>

              {/* AI Draft preview card */}
              <div className="bg-slate-50/50 rounded-lg border border-slate-150 p-5 select-text">
                <div className="flex items-center gap-1.5 text-[9px] text-slate-400 font-bold uppercase tracking-widest mb-3">
                  <Sparkles className="w-3.5 h-3.5 text-accent-amber" />
                  <span>AI generated chronology summary</span>
                </div>

                {isEditing ? (
                  <textarea
                    value={editVal}
                    onChange={(e) => setEditVal(e.target.value)}
                    className="w-full h-40 p-3 text-sm bg-white border border-slate-250 focus:border-accent-amber rounded-lg outline-hidden resize-none focus:ring-1 focus:ring-accent-amber"
                  />
                ) : (
                  <p className="text-sm text-slate-700 leading-relaxed font-semibold">
                    {report.summary}
                  </p>
                )}
              </div>

              {/* Actions Footer */}
              <div className="flex justify-between items-center pt-2">
                <div>
                  <button
                    onClick={() => handleExport(report.title)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-655 hover:text-slate-800 bg-white border border-slate-200 hover:border-slate-350 px-3.5 py-2 rounded-lg shadow-2xs hover:shadow-xs transition-colors cursor-pointer"
                  >
                    <Download className="w-4 h-4" />
                    <span>Export AAR</span>
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  {isEditing ? (
                    <>
                      <button
                        onClick={() => setEditingId(null)}
                        className="text-xs font-semibold text-slate-500 hover:text-slate-800 px-3 py-2 cursor-pointer"
                      >
                        Cancel
                      </button>
                      <button
                        onClick={() => handleEditSave(report.id)}
                        className="inline-flex items-center gap-1 text-xs font-bold bg-slate-800 hover:bg-slate-900 text-white px-4 py-2 rounded-lg transition-colors cursor-pointer"
                      >
                        <Check className="w-4 h-4" />
                        <span>Save Changes</span>
                      </button>
                    </>
                  ) : (
                    <>
                      {!report.approved && (
                        <button
                          onClick={() => handleEditStart(report.id, report.summary)}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-slate-700 bg-white border border-slate-200 hover:border-slate-350 hover:bg-slate-50 px-3.5 py-2 rounded-lg transition-all cursor-pointer"
                        >
                          <Edit3 className="w-4 h-4" />
                          <span>Edit Chronology</span>
                        </button>
                      )}
                      {!report.approved ? (
                        <button
                          onClick={() => handleApprove(report.id)}
                          className="inline-flex items-center gap-1 text-xs font-bold bg-accent-amber hover:bg-amber-600 text-white px-4 py-2 rounded-lg shadow-md shadow-accent-amber/20 transition-all cursor-pointer"
                        >
                          <Check className="w-4 h-4" />
                          <span>Approve & Sign</span>
                        </button>
                      ) : (
                        <span className="text-xs text-slate-400 font-semibold flex items-center gap-1">
                          <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                          Approved by {role.toUpperCase()} OPS
                        </span>
                      )}
                    </>
                  )}
                </div>
              </div>

            </div>
          );
        })}
      </div>

      {/* Advisory Banner */}
      <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 flex items-start gap-3">
        <Info className="w-5 h-5 text-police-blue mt-0.5 flex-shrink-0" />
        <div className="text-xs text-slate-600 leading-relaxed font-semibold">
          <p className="font-bold text-slate-750">After-Action Filing Directives (MHA-101):</p>
          <p className="mt-1">
            After Action Reports (AAR) serve as statutory records submitted to the Ministry of Home Affairs. AI drafts must be verified for factual chronology, cross-referenced with magistrate handover stamps, and signed off by the Operations Director.
          </p>
        </div>
      </div>
    </div>
  );
}

export default AfterAction;
