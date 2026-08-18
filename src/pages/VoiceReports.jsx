import React, { useState } from 'react';
import { 
  Mic, 
  Wifi, 
  WifiOff, 
  Play, 
  Pause, 
  RefreshCw, 
  Check, 
  Clock, 
  AlertCircle,
  Volume2,
  Info
} from 'lucide-react';

const INITIAL_VOICE_REPORTS = [
  {
    id: 1,
    title: "Dispatch #802 (NH44 Patrol)",
    sender: "SI Rohit Kumar (Police)",
    time: "2 mins ago",
    transcript: "Control room, checkpost number 4 reporting heavy stone pelting on state transport bus near Ramban. Security detail holding. Need immediate backup force.",
    language: "Hindi-English",
    priority: "critical",
    synced: false,
    duration: "0:24",
    isPlaying: false
  },
  {
    id: 2,
    title: "Radio Log #109 (Akhnoor Scout)",
    sender: "Subedar Manpreet Singh (Army)",
    time: "15 mins ago",
    transcript: "Local border scouts report suspected movement of unidentified individuals across the dry river bed in sector Akhnoor. Requesting thermal surveillance sweep.",
    language: "Dogri-Hindi",
    priority: "high",
    synced: true,
    duration: "0:45",
    isPlaying: false
  },
  {
    id: 3,
    title: "Intercept #45 (Tawang Patrol)",
    sender: "Constable T. Sangma (Police)",
    time: "1 hour ago",
    transcript: "Tawang Sector Checkpost 2 vehicle check completed. All commercial vehicles registered in logbook. Traffic flow normal. Weather clear.",
    language: "Assamese-English",
    priority: "low",
    synced: true,
    duration: "0:18",
    isPlaying: false
  },
  {
    id: 4,
    title: "Emergency Dispatch #04 (Offline Log)",
    sender: "SSP Office Srinagar (Joint Staff)",
    time: "3 hours ago",
    transcript: "Offline backup log. Internet fiber cut in district office. Grid running on backup diesel. Requesting immediate dispatch of backup satellite transceiver.",
    language: "Kashmiri",
    priority: "critical",
    synced: false,
    duration: "1:12",
    isPlaying: false
  }
];

function VoiceReports({ role }) {
  const [reports, setReports] = useState(INITIAL_VOICE_REPORTS);
  const [isSyncing, setIsSyncing] = useState(false);
  const [activePlayId, setActivePlayId] = useState(null);

  // Sync simulation
  const handleSyncAll = () => {
    if (isSyncing) return;
    setIsSyncing(true);

    setTimeout(() => {
      setReports(prev => prev.map(report => ({ ...report, synced: true })));
      setIsSyncing(false);
    }, 2000);
  };

  const handlePlayToggle = (id) => {
    setActivePlayId(prev => prev === id ? null : id);
  };

  const getPriorityStyle = (priority) => {
    switch (priority) {
      case 'low': return 'bg-emerald-50 text-emerald-700 border-emerald-150';
      case 'medium': return 'bg-amber-50 text-amber-700 border-amber-150';
      case 'high': return 'bg-orange-50 text-orange-700 border-orange-150';
      case 'critical': return 'bg-red-50 text-red-700 border-red-155 animate-pulse';
      default: return 'bg-slate-50 text-slate-700';
    }
  };

  // Check how many are offline (pending sync)
  const unsyncedCount = reports.filter(r => !r.synced).length;

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header Panel */}
      <div className="bg-white p-6 rounded-xl border border-slate-100 shadow-xs flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
            <Mic className="w-6 h-6 text-accent-amber" />
            Multi-Lingual Voice Dispatches
          </h1>
          <p className="text-slate-500 text-sm mt-1">
            Real-time audio intercept transcription. Speech-to-text translation engine logs regional voice communications with offline-first synchronization.
          </p>
        </div>

        {/* Sync Action */}
        <div className="flex items-center gap-3">
          {unsyncedCount > 0 && (
            <span className="text-xs text-amber-600 bg-amber-50 border border-amber-200 px-3 py-2 rounded-lg font-bold flex items-center gap-1.5">
              <WifiOff className="w-4 h-4" />
              {unsyncedCount} Dispatch(s) Offline
            </span>
          )}
          <button
            onClick={handleSyncAll}
            disabled={unsyncedCount === 0 || isSyncing}
            className={`inline-flex items-center gap-2 font-bold text-xs px-4 py-2.5 rounded-lg shadow-md transition-all cursor-pointer ${
              unsyncedCount === 0 
                ? 'bg-slate-100 text-slate-400 border border-slate-200 shadow-none cursor-not-allowed'
                : isSyncing
                  ? 'bg-amber-100 text-amber-700 border border-amber-200 shadow-none'
                  : 'bg-accent-amber hover:bg-amber-600 text-white shadow-accent-amber/20'
            }`}
          >
            {isSyncing ? (
              <>
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                Synchronizing Logs...
              </>
            ) : (
              <>
                <RefreshCw className="w-3.5 h-3.5" />
                Sync Local Queue
              </>
            )}
          </button>
        </div>
      </div>

      {/* Dispatches Grid */}
      <div className="grid grid-cols-1 gap-6">
        {reports.map((report) => {
          const isPlaying = activePlayId === report.id;
          return (
            <div 
              key={report.id} 
              className={`bg-white rounded-xl border p-6 flex flex-col md:flex-row items-start justify-between gap-6 transition-all hover:shadow-md ${
                isPlaying ? 'border-accent-amber ring-1 ring-accent-amber/35' : 'border-slate-150'
              }`}
            >
              
              {/* Left Play/Waveform Area */}
              <div className="flex items-start gap-4 flex-1">
                <button
                  onClick={() => handlePlayToggle(report.id)}
                  className={`w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0 transition-colors cursor-pointer ${
                    isPlaying 
                      ? 'bg-accent-amber text-white' 
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                  title={isPlaying ? 'Pause' : 'Play Dispatch Recording'}
                >
                  {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5 translate-x-0.5" />}
                </button>

                <div className="space-y-2 flex-1">
                  <div className="flex flex-wrap items-center gap-3">
                    <h3 className="text-base font-bold text-slate-800">{report.title}</h3>
                    <span className="text-xs text-slate-400 font-semibold">{report.sender}</span>
                    <span className="text-xs text-slate-400 font-medium flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" />
                      {report.time}
                    </span>
                  </div>

                  {/* Waveform Visualization */}
                  <div className="h-8 flex items-center gap-0.5 max-w-sm py-1 bg-slate-50 rounded-md px-3 border border-slate-100 overflow-hidden">
                    <Volume2 className="w-4 h-4 text-slate-400 mr-2 flex-shrink-0" />
                    {[...Array(24)].map((_, i) => {
                      const heights = [3, 6, 8, 4, 12, 16, 20, 24, 10, 6, 8, 14, 22, 18, 12, 4, 14, 20, 16, 8, 10, 14, 6, 4];
                      const height = isPlaying 
                        ? heights[(i + Math.floor(Date.now() / 200)) % heights.length] 
                        : heights[i % heights.length] * 0.4;
                      return (
                        <div 
                          key={i} 
                          className={`w-1 rounded-full transition-all duration-150 ${
                            isPlaying ? 'bg-accent-amber' : 'bg-slate-300'
                          }`}
                          style={{ height: `${height}px` }}
                        />
                      );
                    })}
                    <span className="text-[10px] text-slate-400 ml-4 font-bold">{report.duration}</span>
                  </div>

                  {/* Audio Transcript text block */}
                  <div className="bg-slate-50/50 p-4 rounded-lg border border-slate-100 select-text">
                    <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider block mb-1">Auto-Transcript (AI Translation)</span>
                    <p className="text-sm text-slate-700 leading-relaxed font-semibold italic">"{report.transcript}"</p>
                  </div>
                </div>
              </div>

              {/* Right Metadata Columns */}
              <div className="flex flex-row md:flex-col items-center md:items-end justify-between md:justify-center gap-4 w-full md:w-auto border-t md:border-t-0 md:border-l border-slate-100 pt-4 md:pt-0 md:pl-6">
                {/* Language Tag */}
                <div className="text-left md:text-right">
                  <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider block">Language Dialect</span>
                  <span className="bg-blue-50 border border-blue-150 text-blue-800 text-xs font-bold px-2.5 py-1 rounded-md block mt-1">
                    {report.language}
                  </span>
                </div>

                {/* Priority */}
                <div className="text-left md:text-right">
                  <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider block">Priority Level</span>
                  <span className={`border text-xs font-bold px-2.5 py-1 rounded-md inline-block mt-1 uppercase ${getPriorityStyle(report.priority)}`}>
                    {report.priority}
                  </span>
                </div>

                {/* Sync status */}
                <div className="text-left md:text-right">
                  <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider block">Sync Status</span>
                  {report.synced ? (
                    <span className="text-emerald-600 text-xs font-bold flex items-center gap-1 mt-1 justify-end">
                      <Wifi className="w-3.5 h-3.5" />
                      Synced
                    </span>
                  ) : (
                    <span className="text-amber-600 text-xs font-bold flex items-center gap-1 mt-1 justify-end animate-pulse">
                      <WifiOff className="w-3.5 h-3.5" />
                      Pending Local Sync
                    </span>
                  )}
                </div>
              </div>

            </div>
          );
        })}
      </div>

      {/* Offline Info Box */}
      <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 flex items-start gap-3">
        <Info className="w-5 h-5 text-police-blue mt-0.5 flex-shrink-0" />
        <div className="text-xs text-slate-600 leading-relaxed">
          <p className="font-bold text-slate-750">Offline Local-First Grid Capability:</p>
          <p className="mt-1">
            During connectivity blackouts, SETU client caches dispatches locally using Service Workers and IndexedDB. Once secure satellite/cellular channels are restored, operators can click <strong>Sync Local Queue</strong> to broadcast dispatches to the central registry.
          </p>
        </div>
      </div>
    </div>
  );
}

export default VoiceReports;
