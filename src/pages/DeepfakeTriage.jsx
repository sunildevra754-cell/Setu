import React, { useState } from 'react';
import { 
  UploadCloud, 
  Video, 
  Music, 
  Image, 
  ShieldAlert, 
  Check, 
  Loader2, 
  FileVideo, 
  AlertTriangle,
  Info
} from 'lucide-react';

const INITIAL_MEDIA_ITEMS = [
  {
    id: 1,
    name: "joint_command_briefing_leak.mp4",
    type: "video",
    size: "14.2 MB",
    score: 91, // Synthetic confidence
    date: "10 mins ago",
    flagged: false,
    reason: "Lip-sync discrepancy detected in speech-audio alignment frames."
  },
  {
    id: 2,
    name: "border_post_altercation.jpg",
    type: "image",
    size: "2.4 MB",
    score: 14, // Low synthetic confidence, likely authentic
    date: "45 mins ago",
    flagged: false,
    reason: "EXIF metadata holds authentic camera tags. No neural inpainting signatures."
  },
  {
    id: 3,
    name: "audio_curfew_declaration.wav",
    type: "audio",
    size: "1.1 MB",
    score: 87, // High synthetic confidence
    date: "1 hour ago",
    flagged: true,
    reason: "Pitch modulation aligns with standard synthetic vocal generation models."
  },
  {
    id: 4,
    name: "delhi_protest_confrontation.mp4",
    type: "video",
    size: "42.8 MB",
    score: 65, // Medium synthetic confidence
    date: "3 hours ago",
    flagged: false,
    reason: "AI synthesis checks flagged temporal anomalies in background crowds."
  }
];

function DeepfakeTriage({ role }) {
  const [mediaItems, setMediaItems] = useState(INITIAL_MEDIA_ITEMS);
  const [isUploading, setIsUploading] = useState(false);

  // Helper to draw media-type icons
  const getMediaIcon = (type) => {
    switch (type) {
      case 'video':
        return <Video className="w-5 h-5 text-indigo-500" />;
      case 'audio':
        return <Music className="w-5 h-5 text-pink-500" />;
      case 'image':
        return <Image className="w-5 h-5 text-sky-500" />;
      default:
        return <FileVideo className="w-5 h-5 text-slate-400" />;
    }
  };

  // Helper to color gauge and text based on score severity
  const getScoreColor = (score) => {
    if (score < 40) return { stroke: 'stroke-emerald-500', text: 'text-emerald-600', bg: 'bg-emerald-50' };
    if (score < 75) return { stroke: 'stroke-amber-500', text: 'text-amber-600', bg: 'bg-amber-50' };
    return { stroke: 'stroke-red-500', text: 'text-red-650', bg: 'bg-red-50' };
  };

  // Simulate file analysis on click/drop
  const handleUploadSimulate = () => {
    if (isUploading) return;
    setIsUploading(true);

    setTimeout(() => {
      const newFile = {
        id: Date.now(),
        name: `intercepted_dispatch_radio_${Math.floor(Math.random() * 900 + 100)}.wav`,
        type: 'audio',
        size: '1.8 MB',
        score: Math.floor(Math.random() * 40) + 60, // 60% to 99%
        date: "Just now",
        flagged: false,
        reason: "Neural pattern checks flagged artificial voice cloning signatures in the high frequency bands."
      };
      setMediaItems(prev => [newFile, ...prev]);
      setIsUploading(false);
    }, 2000);
  };

  const handleToggleFlag = (id) => {
    setMediaItems(prev =>
      prev.map(item => 
        item.id === id ? { ...item, flagged: !item.flagged } : item
      )
    );
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      {/* Header briefing */}
      <div className="bg-white p-6 rounded-xl border border-slate-100 shadow-xs flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Synthetic Media & Deepfake Triage</h1>
          <p className="text-slate-500 text-sm mt-1">
            Deep-learning diagnostic zone. Intercept and examine audio, video, and image dispatches to identify artificial synthesis.
          </p>
        </div>
        <span className="text-xs bg-slate-100 text-slate-650 font-bold px-3 py-1.5 rounded-md flex items-center gap-1.5">
          <ShieldAlert className="w-3.5 h-3.5" />
          Neural Engine v4.8 Active
        </span>
      </div>

      {/* Drag & Drop simulated Upload zone */}
      <div 
        onClick={handleUploadSimulate}
        className={`bg-white border-2 border-dashed rounded-2xl p-10 text-center flex flex-col items-center justify-center cursor-pointer transition-all hover:bg-slate-50/50 ${
          isUploading ? 'border-accent-amber bg-amber-50/5' : 'border-slate-300 hover:border-slate-400'
        }`}
      >
        {isUploading ? (
          <div className="space-y-3">
            <Loader2 className="w-12 h-12 text-accent-amber animate-spin mx-auto" />
            <p className="text-sm font-bold text-slate-700">Deconstructing and analyzing media packets...</p>
            <p className="text-xs text-slate-400">Running lip-sync check, GAN artifact analysis, and voice cloning metrics</p>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="p-4 bg-slate-50 rounded-full inline-block">
              <UploadCloud className="w-8 h-8 text-slate-400" />
            </div>
            <div>
              <p className="text-base font-bold text-slate-800">Drag files here to execute Synthetic Triage Scan</p>
              <p className="text-xs text-slate-400 mt-1">Supports MP4, WAV, MP3, JPG, PNG (Max 50MB). Click to browse and simulate scan.</p>
            </div>
          </div>
        )}
      </div>

      {/* Diagnostic list */}
      <div className="bg-white rounded-xl border border-slate-100 shadow-xs overflow-hidden">
        <div className="p-6 border-b border-slate-100">
          <h2 className="text-lg font-bold text-slate-800 font-sans">Forensic Analysis Registry</h2>
          <p className="text-xs text-slate-400 mt-0.5">Logs of media packets intercepted in local sectors</p>
        </div>

        <div className="divide-y divide-slate-100">
          {mediaItems.map((item) => {
            const gaugeColors = getScoreColor(item.score);
            // Circle math
            const radius = 24;
            const circumference = 2 * Math.PI * radius;
            const strokeDashoffset = circumference - (item.score / 100) * circumference;

            return (
              <div key={item.id} className="p-6 hover:bg-slate-50/50 transition-colors flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
                
                {/* Media Thumbnail & Identity */}
                <div className="flex items-start gap-4 flex-1">
                  <div className="w-14 h-14 rounded-lg bg-slate-150 border border-slate-200 flex items-center justify-center flex-shrink-0 relative overflow-hidden">
                    {getMediaIcon(item.type)}
                    <span className="absolute bottom-0 inset-x-0 bg-slate-900/60 text-[8px] text-white font-bold text-center py-0.5 uppercase">
                      {item.type}
                    </span>
                  </div>
                  
                  <div className="space-y-1 max-w-lg">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold text-slate-800 truncate block max-w-xs">{item.name}</span>
                      <span className="text-xs text-slate-400">({item.size})</span>
                    </div>
                    <p className="text-xs text-slate-500 font-medium">{item.reason}</p>
                    <span className="text-[10px] text-slate-400 font-semibold block pt-1">Processed: {item.date}</span>
                  </div>
                </div>

                {/* Score Gauge and Inter-agency Actions */}
                <div className="flex flex-wrap items-center gap-6 self-end lg:self-center">
                  
                  {/* Gauge */}
                  <div className="flex items-center gap-3">
                    <div className="relative w-16 h-16 flex items-center justify-center">
                      <svg className="w-full h-full transform -rotate-90">
                        <circle
                          cx="32"
                          cy="32"
                          r={radius}
                          className="stroke-slate-200 fill-transparent"
                          strokeWidth="4"
                        />
                        <circle
                          cx="32"
                          cy="32"
                          r={radius}
                          className={`${gaugeColors.stroke} fill-transparent transition-all duration-500`}
                          strokeWidth="4"
                          strokeDasharray={circumference}
                          strokeDashoffset={strokeDashoffset}
                        />
                      </svg>
                      <span className="absolute text-xs font-bold text-slate-800">{item.score}%</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Synthetic confidence</span>
                      <span className={`text-xs font-bold ${gaugeColors.text}`}>
                        {item.score > 75 ? 'Critical Synthesis' : item.score > 40 ? 'Suspicious Alteration' : 'Authentic Media'}
                      </span>
                    </div>
                  </div>

                  {/* Flag Action Button */}
                  <div className="border-l border-slate-100 pl-6 flex items-center">
                    <button
                      onClick={() => handleToggleFlag(item.id)}
                      className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                        item.flagged
                          ? 'bg-red-50 border border-red-200 text-red-650'
                          : 'bg-white border border-slate-200 hover:border-slate-350 text-slate-700 shadow-2xs hover:shadow-xs'
                      }`}
                    >
                      {item.flagged ? (
                        <>
                          <Check className="w-4 h-4 text-red-600" />
                          <span>Flagged to Joint Command</span>
                        </>
                      ) : (
                        <>
                          <AlertTriangle className="w-4 h-4 text-accent-amber" />
                          <span>Flag to both forces</span>
                        </>
                      )}
                    </button>
                  </div>

                </div>

              </div>
            );
          })}
        </div>
      </div>

      {/* Advisory Banner */}
      <div className="bg-amber-50/50 border border-amber-250 rounded-xl p-5 flex items-start gap-3">
        <Info className="w-5 h-5 text-accent-amber mt-0.5 flex-shrink-0" />
        <div className="text-xs text-amber-800 leading-relaxed">
          <p className="font-bold">Inter-Agency Escalation Protocol:</p>
          <p className="mt-1">
            Flagging a media packet as synthetic instantly propagates the warning to both <strong>Police Command</strong> and <strong>Army Quick Response Cells</strong>. This triggers warning alerts on the Command Map and notifies the Legal Assistant for immediate advisory drafting.
          </p>
        </div>
      </div>
    </div>
  );
}

export default DeepfakeTriage;
