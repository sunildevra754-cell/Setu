import React, { useState, useEffect } from 'react';
import { 
  Radio, 
  MessageCircle, // WhatsApp representation
  Send,          // Telegram representation
  Globe,         // X representation
  CheckCircle2, 
  XCircle, 
  AlertCircle, 
  Sparkles, 
  X, 
  Check, 
  Edit3,
  ThumbsDown,
  Info,
  Loader2,
  RefreshCw,
  Database
} from 'lucide-react';
import { generateCounterFactBulletin } from '../services/aiService';
import { subscribeToRumors, updateRumor, INITIAL_SEED_RUMORS } from '../services/firebase';

function RumorFeed({ role }) {
  const [rumors, setRumors] = useState(() => INITIAL_SEED_RUMORS.map((r, i) => ({ id: `init-${i}`, ...r })));
  const [selectedRumor, setSelectedRumor] = useState(null);
  const [editMode, setEditMode] = useState(false);
  const [englishText, setEnglishText] = useState("");
  const [hindiText, setHindiText] = useState("");
  const [alertMsg, setAlertMsg] = useState(null);
  const [isGenerating, setIsGenerating] = useState(false);

  // Subscribe to real-time rumors from Firestore
  useEffect(() => {
    const unsubscribe = subscribeToRumors((fetchedRumors) => {
      if (fetchedRumors && fetchedRumors.length > 0) {
        setRumors(fetchedRumors);
      }
    });
    return () => {
      if (typeof unsubscribe === 'function') unsubscribe();
    };
  }, []);

  // Platform details helper
  const getPlatformIcon = (platform) => {
    switch (platform) {
      case 'WhatsApp':
        return <MessageCircle className="w-4 h-4 text-emerald-500" />;
      case 'Telegram':
        return <Send className="w-4 h-4 text-sky-500" />;
      case 'X':
        return <Globe className="w-4 h-4 text-slate-800" />;
      default:
        return <Radio className="w-4 h-4 text-slate-400" />;
    }
  };

  const getPlatformClass = (platform) => {
    switch (platform) {
      case 'WhatsApp':
        return 'bg-emerald-50 text-emerald-700 border-emerald-100';
      case 'Telegram':
        return 'bg-sky-50 text-sky-700 border-sky-100';
      case 'X':
        return 'bg-slate-100 text-slate-750 border-slate-200';
      default:
        return 'bg-slate-50 text-slate-650';
    }
  };

  // Confidence styling helper
  const getConfidenceStyles = (confidence) => {
    switch (confidence) {
      case 'Verified':
        return 'bg-emerald-50 text-emerald-700 border-emerald-250 font-bold';
      case 'False':
        return 'bg-red-50 text-red-700 border-red-250 font-bold';
      case 'Unverified':
        return 'bg-amber-50 text-amber-700 border-amber-250 font-bold';
      default:
        return 'bg-slate-50 text-slate-700 border-slate-200';
    }
  };

  const handleOpenBulletinModal = async (rumor) => {
    setSelectedRumor(rumor);
    setEditMode(false);
    setAlertMsg(null);
    setIsGenerating(true);
    // Initial placeholder while AI generates
    setEnglishText("Contacting Groq Llama AI to draft verified counter-bulletin in English...");
    setHindiText("ग्रॉक एलएलएम द्वारा हिंदी में आधिकारिक स्पष्टीकरण तैयार किया जा रहा है...");

    try {
      const result = await generateCounterFactBulletin(rumor.snippet);
      setEnglishText(result.english);
      setHindiText(result.hindi);
      
      // Update local and firestore if ID is available
      if (rumor.id) {
        updateRumor(rumor.id, {
          bulletinEnglish: result.english,
          bulletinHindi: result.hindi
        });
      }
    } catch (err) {
      console.error(err);
      setEnglishText(rumor.bulletinEnglish || "Failed to generate AI bulletin.");
      setHindiText(rumor.bulletinHindi || "स्पष्टीकरण तैयार करने में त्रुटि।");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleRegenerateBulletin = async () => {
    if (!selectedRumor || isGenerating) return;
    setIsGenerating(true);
    setAlertMsg(null);
    try {
      const result = await generateCounterFactBulletin(selectedRumor.snippet);
      setEnglishText(result.english);
      setHindiText(result.hindi);
      setAlertMsg({ type: 'success', text: 'Regenerated fresh bulletin using Groq Llama AI!' });

      if (selectedRumor.id) {
        updateRumor(selectedRumor.id, {
          bulletinEnglish: result.english,
          bulletinHindi: result.hindi
        });
      }
    } catch (err) {
      console.error(err);
      setAlertMsg({ type: 'error', text: 'Failed to regenerate bulletin from AI.' });
    } finally {
      setIsGenerating(false);
    }
  };

  const handleApprove = () => {
    if (selectedRumor?.id) {
      updateRumor(selectedRumor.id, {
        bulletinEnglish: englishText,
        bulletinHindi: hindiText,
        status: 'approved',
        confidence: 'False'
      });
    }
    setAlertMsg({ type: 'success', text: 'Bulletin approved! Saved to Firestore & queued for automatic multi-channel broadcast.' });
    setTimeout(() => {
      setSelectedRumor(null);
    }, 2000);
  };

  const handleReject = () => {
    if (selectedRumor?.id) {
      updateRumor(selectedRumor.id, {
        status: 'rejected'
      });
    }
    setAlertMsg({ type: 'error', text: 'Bulletin rejected. Transferred to analysis pool for re-drafting.' });
    setTimeout(() => {
      setSelectedRumor(null);
    }, 2000);
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header section */}
      <div className="bg-white p-6 rounded-xl border border-slate-100 shadow-xs flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Cognitive Warfare & Rumor Hub</h1>
          <p className="text-slate-500 text-sm mt-1">
            Real-time social media tracking, automated cognitive triage, and verified counter-strike bulletin generator.
          </p>
        </div>
        <div className="flex gap-2">
          <span className="text-xs bg-red-100 text-red-800 border border-red-200 font-bold px-3 py-1.5 rounded-md flex items-center gap-1">
            <Radio className="w-3.5 h-3.5 animate-pulse" />
            3 Critical Fake Alerts
          </span>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="bg-white rounded-xl border border-slate-100 shadow-xs overflow-hidden">
        <div className="p-6 border-b border-slate-100 flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-800">Flagged Misinformation Feed</h2>
          <span className="text-xs text-slate-400 font-semibold">Showing {rumors.length} analyzed reports</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-55 border-b border-slate-100 text-slate-400 text-[10px] uppercase font-bold tracking-wider">
                <th className="py-4 px-6">Message Snippet</th>
                <th className="py-4 px-6">Source Platform</th>
                <th className="py-4 px-6">AI Evaluation</th>
                <th className="py-4 px-6">Detected At</th>
                <th className="py-4 px-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {rumors.map((rumor) => (
                <tr key={rumor.id} className="hover:bg-slate-50/50 transition-colors">
                  <td className="py-5 px-6 font-medium text-slate-700 max-w-md">
                    <p className="line-clamp-2 italic">"{rumor.snippet}"</p>
                  </td>
                  <td className="py-5 px-6">
                    <div className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-xs font-semibold ${getPlatformClass(rumor.platform)}`}>
                      {getPlatformIcon(rumor.platform)}
                      <span>{rumor.platform}</span>
                    </div>
                  </td>
                  <td className="py-5 px-6">
                    <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border text-xs ${getConfidenceStyles(rumor.confidence)}`}>
                      {rumor.confidence === 'Verified' && <CheckCircle2 className="w-3.5 h-3.5" />}
                      {rumor.confidence === 'False' && <XCircle className="w-3.5 h-3.5" />}
                      {rumor.confidence === 'Unverified' && <AlertCircle className="w-3.5 h-3.5" />}
                      <span>{rumor.confidence}</span>
                    </span>
                  </td>
                  <td className="py-5 px-6 text-slate-400 text-xs font-medium">
                    {rumor.timestamp}
                  </td>
                  <td className="py-5 px-6 text-right">
                    <button
                      onClick={() => handleOpenBulletinModal(rumor)}
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-700 bg-white border border-slate-200 hover:border-slate-350 hover:bg-slate-50 px-3 py-2 rounded-lg shadow-2xs hover:shadow-xs transition-all cursor-pointer"
                    >
                      <Sparkles className="w-3.5 h-3.5 text-accent-amber" />
                      Generate Counter-Fact
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Informative Guidance */}
      <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 flex items-start gap-3">
        <Info className="w-5 h-5 text-police-blue mt-0.5 flex-shrink-0" />
        <div className="text-xs text-slate-600 leading-relaxed">
          <p className="font-bold text-slate-750">Unified Media Strategy (SOP 12):</p>
          <p className="mt-1">
            When rumors are flagged as <strong>False</strong>, the system generates double-barrel counter-bulletins in English and Hindi. Army and Police commands can quickly verify, edit, and dispatch these bulletins to registered press bodies, WhatsApp grievance cells, and local broadcasting systems.
          </p>
        </div>
      </div>

      {/* Counter-Fact Bulletin Generator Modal */}
      {selectedRumor && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 overflow-y-auto">
          <div className="bg-white rounded-xl shadow-2xl border border-slate-100 max-w-4xl w-full max-h-[90vh] flex flex-col animate-in fade-in zoom-in-95 duration-200">
            {/* Modal Header */}
            <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50 rounded-t-xl">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-accent-amber" />
                <div>
                  <h3 className="text-lg font-bold text-slate-800">PIB & Security Command Joint Bulletin</h3>
                  <p className="text-xs text-slate-500 mt-0.5">AI-Generated Official Denials / Fact Sheet</p>
                </div>
              </div>
              <button 
                onClick={() => setSelectedRumor(null)}
                className="p-1.5 rounded-lg hover:bg-slate-200 text-slate-400 hover:text-slate-600 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Content */}
            <div className="p-6 overflow-y-auto space-y-6 flex-1">
              {/* Alert Message for actions */}
              {alertMsg && (
                <div className={`p-4 rounded-lg flex items-center gap-2 text-sm font-semibold border ${
                  alertMsg.type === 'success' 
                    ? 'bg-emerald-50 text-emerald-800 border-emerald-100' 
                    : 'bg-red-50 text-red-800 border-red-155'
                }`}>
                  {alertMsg.type === 'success' ? <CheckCircle2 className="w-4 h-4" /> : <XCircle className="w-4 h-4" />}
                  <span>{alertMsg.text}</span>
                </div>
              )}

              {/* Source Message Preview */}
              <div className="bg-slate-50 p-4 border border-slate-200 rounded-lg">
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block mb-1">Originating Message</span>
                <p className="text-sm italic text-slate-700 font-medium">"{selectedRumor.snippet}"</p>
              </div>

              {/* AI Status Badge if generating */}
              {isGenerating && (
                <div className="flex items-center gap-3 p-3 bg-amber-50 border border-amber-200 rounded-lg text-amber-900 text-xs font-semibold animate-pulse">
                  <Loader2 className="w-4 h-4 animate-spin text-accent-amber" />
                  <span>Drafting bilingual bulletin via Groq AI model...</span>
                </div>
              )}

              {/* Side by side translation */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* English Side */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-700 tracking-wider uppercase">English Release Draft</span>
                    {editMode ? (
                      <span className="text-[10px] bg-slate-100 text-slate-500 font-bold px-1.5 py-0.5 rounded">Editing</span>
                    ) : (
                      <span className="text-[10px] bg-emerald-100 text-emerald-800 font-bold px-1.5 py-0.5 rounded">Locked Draft</span>
                    )}
                  </div>
                  {editMode ? (
                    <textarea 
                      value={englishText}
                      onChange={(e) => setEnglishText(e.target.value)}
                      disabled={isGenerating}
                      className="w-full h-48 p-3 text-sm border border-slate-200 focus:border-accent-amber rounded-lg outline-hidden resize-none focus:ring-1 focus:ring-accent-amber"
                    />
                  ) : (
                    <div className="bg-slate-50/50 p-4 border border-slate-100 rounded-lg text-sm text-slate-750 leading-relaxed h-48 overflow-y-auto whitespace-pre-wrap select-text relative">
                      {isGenerating && (
                        <div className="absolute inset-0 bg-white/60 backdrop-blur-2xs flex items-center justify-center">
                          <Loader2 className="w-6 h-6 animate-spin text-accent-amber" />
                        </div>
                      )}
                      {englishText}
                    </div>
                  )}
                </div>

                {/* Hindi Side */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-700 tracking-wider uppercase">Hindi Release Draft (हिंदी)</span>
                    {editMode ? (
                      <span className="text-[10px] bg-slate-100 text-slate-500 font-bold px-1.5 py-0.5 rounded">Editing</span>
                    ) : (
                      <span className="text-[10px] bg-emerald-100 text-emerald-800 font-bold px-1.5 py-0.5 rounded">Locked Draft</span>
                    )}
                  </div>
                  {editMode ? (
                    <textarea 
                      value={hindiText}
                      onChange={(e) => setHindiText(e.target.value)}
                      disabled={isGenerating}
                      className="w-full h-48 p-3 text-sm border border-slate-200 focus:border-accent-amber rounded-lg outline-hidden resize-none focus:ring-1 focus:ring-accent-amber"
                    />
                  ) : (
                    <div className="bg-slate-50/50 p-4 border border-slate-100 rounded-lg text-sm text-slate-750 leading-relaxed h-48 overflow-y-auto whitespace-pre-wrap select-text font-serif relative">
                      {isGenerating && (
                        <div className="absolute inset-0 bg-white/60 backdrop-blur-2xs flex items-center justify-center">
                          <Loader2 className="w-6 h-6 animate-spin text-accent-amber" />
                        </div>
                      )}
                      {hindiText}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Modal Actions */}
            <div className="p-6 border-t border-slate-100 flex flex-wrap justify-between items-center gap-4 bg-slate-50 rounded-b-xl">
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setEditMode(!editMode)}
                  disabled={isGenerating}
                  className={`inline-flex items-center gap-1.5 text-xs font-semibold px-4 py-2.5 rounded-lg border transition-all cursor-pointer ${
                    editMode 
                      ? 'bg-slate-800 text-white border-slate-800 hover:bg-slate-900' 
                      : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <Edit3 className="w-4 h-4" />
                  <span>{editMode ? 'Lock Changes' : 'Edit Translation'}</span>
                </button>

                <button
                  onClick={handleRegenerateBulletin}
                  disabled={isGenerating}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-2.5 rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 transition-all cursor-pointer disabled:opacity-50"
                  title="Re-run AI Generation with Groq"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isGenerating ? 'animate-spin text-accent-amber' : ''}`} />
                  <span>Regenerate AI</span>
                </button>
              </div>

              <div className="flex items-center gap-3">
                <button
                  onClick={handleReject}
                  disabled={isGenerating}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold bg-white border border-red-200 text-red-600 hover:bg-red-50 px-4 py-2.5 rounded-lg transition-colors cursor-pointer"
                >
                  <ThumbsDown className="w-4 h-4" />
                  <span>Reject Bulletin</span>
                </button>
                <button
                  onClick={handleApprove}
                  disabled={isGenerating}
                  className="inline-flex items-center gap-1.5 text-xs font-bold bg-accent-amber hover:bg-amber-600 text-white px-5 py-2.5 rounded-lg shadow-md shadow-accent-amber/20 transition-all cursor-pointer"
                >
                  <Check className="w-4 h-4" />
                  <span>Approve & Dispatch</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default RumorFeed;
