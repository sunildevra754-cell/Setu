import React, { useState, useEffect } from 'react';
import { 
  Map, 
  MapPin, 
  Layers, 
  Info, 
  Shield, 
  Compass, 
  Maximize2,
  AlertTriangle,
  Users
} from 'lucide-react';

const MAP_PINS = [
  {
    id: 1,
    title: "NH44 Checkpoint 4 (Ramban Sector)",
    severity: "critical",
    type: "police",
    x: "48%",
    y: "65%",
    details: "Active highway blockade and crowd altercations. Police Riot Vajra vehicle dispatched."
  },
  {
    id: 2,
    title: "Akhnoor Border Patrol Station",
    severity: "critical",
    type: "army",
    x: "22%",
    y: "38%",
    details: "Radar warnings: Hostile drone intrusion recorded. Army QRT Platoon mobilised."
  },
  {
    id: 3,
    title: "Srinagar Joint Command HQ",
    severity: "low",
    type: "police",
    x: "65%",
    y: "40%",
    details: "Main communications headquarters. Handover dispatch clearances operational."
  },
  {
    id: 4,
    title: "Uri Mountain Tactical Base",
    severity: "high",
    type: "army",
    x: "15%",
    y: "28%",
    details: "Border deployment center. Patrol sweeps dispatched under winter protocols."
  },
  {
    id: 5,
    title: "Jammu Central Dispatch Center",
    severity: "low",
    type: "police",
    x: "52%",
    y: "82%",
    details: "Urban coordination post. Stored dispatches synced with voice reports module."
  },
  {
    id: 6,
    title: "Tawang High-Altitude Post",
    severity: "medium",
    type: "army",
    x: "82%",
    y: "50%",
    details: "Communication relay outpost. Routine surveillance monitoring active."
  }
];

function CommandMap({ role }) {
  const [viewMode, setViewMode] = useState(role); // Defaults to active logged in role
  const [selectedPin, setSelectedPin] = useState(MAP_PINS[0]);

  // Adjust viewMode if user switches role globally
  useEffect(() => {
    setViewMode(role);
  }, [role]);

  // Filters pins based on toggle switch
  const activePins = MAP_PINS.filter(pin => {
    if (viewMode === 'police') return pin.type === 'police';
    if (viewMode === 'army') return pin.type === 'army';
    return true; // Combined View
  });

  const getSeverityPinColor = (severity) => {
    switch (severity) {
      case 'low': return 'text-emerald-500 bg-emerald-500/20';
      case 'medium': return 'text-amber-500 bg-amber-500/20';
      case 'high': return 'text-orange-500 bg-orange-500/20';
      case 'critical': return 'text-red-500 bg-red-500/20';
      default: return 'text-slate-400 bg-slate-400/20';
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header Controls */}
      <div className="bg-white p-6 rounded-xl border border-slate-100 shadow-xs flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
            <Compass className="w-6 h-6 text-accent-amber" />
            Tactical Command Map
          </h1>
          <p className="text-slate-500 text-sm mt-1">
            Real-time geospatial overlay. Pulse radars trace incident coordinates, checkpoints, and joint resource sectors.
          </p>
        </div>

        {/* Tactical Map View Mode Toggle */}
        <div className="flex bg-slate-100 p-1 rounded-lg border border-slate-200">
          <button
            onClick={() => setViewMode('police')}
            className={`px-3 py-1.5 rounded-md text-xs font-bold transition-all cursor-pointer ${
              viewMode === 'police' 
                ? 'bg-police-blue text-white shadow-xs' 
                : 'text-slate-550 hover:text-slate-800'
            }`}
          >
            Police View
          </button>
          <button
            onClick={() => setViewMode('army')}
            className={`px-3 py-1.5 rounded-md text-xs font-bold transition-all cursor-pointer ${
              viewMode === 'army' 
                ? 'bg-army-green text-white shadow-xs' 
                : 'text-slate-550 hover:text-slate-800'
            }`}
          >
            Army View
          </button>
          <button
            onClick={() => setViewMode('combined')}
            className={`px-3 py-1.5 rounded-md text-xs font-bold transition-all cursor-pointer ${
              viewMode === 'combined' 
                ? 'bg-slate-800 text-white shadow-xs' 
                : 'text-slate-550 hover:text-slate-800'
            }`}
          >
            Combined View
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        
        {/* Map Area */}
        <div className="lg:col-span-3 bg-slate-950 rounded-2xl h-[550px] relative border border-slate-800 overflow-hidden shadow-2xl flex flex-col justify-between p-4">
          
          {/* Grid Background Pattern */}
          <div 
            className="absolute inset-0 opacity-15 pointer-events-none"
            style={{
              backgroundImage: 'radial-gradient(circle, #5b21b6 1px, transparent 1px), linear-gradient(to right, #ffffff11 1px, transparent 1px), linear-gradient(to bottom, #ffffff11 1px, transparent 1px)',
              backgroundSize: '16px 16px, 40px 40px, 40px 40px'
            }}
          />

          {/* Radar sweeping scan animation */}
          <div className="absolute inset-0 pointer-events-none overflow-hidden rounded-2xl opacity-10">
            <div className="w-[120%] h-[120%] -top-[10%] -left-[10%] bg-gradient-to-tr from-indigo-500/0 via-indigo-500/20 to-indigo-500/0 rotate-0 animate-[spin_8s_linear_infinite]" />
          </div>

          {/* Map Top Bar widgets */}
          <div className="flex justify-between items-center z-10">
            <div className="bg-black/60 border border-slate-800/80 px-3 py-1.5 rounded-lg backdrop-blur-md flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping"></span>
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">GPS Satellite Feeds Active</span>
            </div>
            <div className="p-1.5 bg-black/60 border border-slate-800/80 rounded-lg text-slate-400 hover:text-white cursor-pointer hover:bg-slate-900 transition-colors">
              <Maximize2 className="w-4 h-4" />
            </div>
          </div>

          {/* Map Pins overlay */}
          <div className="absolute inset-0">
            {activePins.map((pin) => {
              const severityColors = getSeverityPinColor(pin.severity);
              const isSelected = selectedPin && selectedPin.id === pin.id;

              return (
                <button
                  key={pin.id}
                  onClick={() => setSelectedPin(pin)}
                  className="absolute transform -translate-x-1/2 -translate-y-1/2 group cursor-pointer focus:outline-hidden z-10"
                  style={{ left: pin.x, top: pin.y }}
                >
                  {/* Outer Pulsing Glow */}
                  <span className={`absolute top-0 left-0 -translate-x-1.5 -translate-y-1.5 rounded-full w-7 h-7 animate-ping opacity-60 ${severityColors}`} />
                  
                  {/* Solid Center Pin */}
                  <div className={`p-1.5 rounded-full border shadow-lg transition-transform duration-200 ${
                    isSelected 
                      ? 'bg-accent-amber border-white scale-125 z-20' 
                      : `bg-slate-950 border-slate-700 hover:scale-110 ${severityColors.split(' ')[0]}`
                  }`}>
                    {pin.type === 'police' ? (
                      <Shield className="w-3.5 h-3.5" />
                    ) : (
                      <MapPin className="w-3.5 h-3.5" />
                    )}
                  </div>

                  {/* Tiny label on hover */}
                  <span className="absolute left-full ml-2 top-1/2 -translate-y-1/2 whitespace-nowrap bg-slate-900 border border-slate-800 text-[10px] font-bold text-white px-2 py-0.5 rounded-md opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity duration-200">
                    {pin.title}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Map Bottom Status bar */}
          <div className="bg-black/60 border border-slate-800/80 px-4 py-2.5 rounded-xl backdrop-blur-md flex items-center justify-between text-xs z-10 max-w-md w-full mx-auto md:ml-0 shadow-2xl">
            <div className="flex items-center gap-1.5 text-slate-400">
              <Compass className="w-4 h-4 text-accent-amber" />
              <span>Grid Center: <strong>34.0837° N, 74.7973° E</strong> (Srinagar)</span>
            </div>
          </div>

        </div>

        {/* Sidebar Info Card / Legend */}
        <div className="space-y-6">
          {/* Selected Pin Details */}
          {selectedPin ? (
            <div className="bg-white rounded-xl border border-slate-100 shadow-xs p-6 space-y-4 animate-in fade-in slide-in-from-bottom-2 select-text">
              <div className="pb-3 border-b border-slate-100">
                <span className="text-[9px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-sm border bg-red-50 text-red-700 border-red-200">
                  {selectedPin.severity} Severity
                </span>
                <h3 className="text-base font-bold text-slate-800 mt-2">{selectedPin.title}</h3>
                <span className="text-[10px] text-slate-400 font-semibold uppercase">
                  {selectedPin.type === 'police' ? 'Police Sector Control' : 'Army Operations Cordon'}
                </span>
              </div>

              <div className="space-y-3">
                <p className="text-xs text-slate-650 leading-relaxed font-semibold">
                  {selectedPin.details}
                </p>
                <div className="p-3 bg-slate-50 border border-slate-150 rounded-lg flex items-start gap-2">
                  <Info className="w-3.5 h-3.5 text-police-blue mt-0.5 flex-shrink-0" />
                  <p className="text-[10px] text-slate-500 leading-normal">
                    Tactical deployment updates for this coordinate can be synchronized via the <strong>Resource Matcher</strong>.
                  </p>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-slate-50 border border-dashed border-slate-300 rounded-xl p-6 text-center text-slate-400 text-xs">
              Click any pin on the map grid to view situational details.
            </div>
          )}

          {/* Map Legend */}
          <div className="bg-white rounded-xl border border-slate-100 shadow-xs p-6 space-y-4">
            <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider">Map Legend</h3>
            
            <div className="grid grid-cols-2 gap-3 text-xs font-medium text-slate-650">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-red-500 block"></span>
                <span>Critical Risk</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-orange-500 block"></span>
                <span>High Risk</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-500 block"></span>
                <span>Medium Risk</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 block"></span>
                <span>Low Risk</span>
              </div>
              <div className="flex items-center gap-2 border-t border-slate-100 pt-2 col-span-2">
                <Shield className="w-3.5 h-3.5 text-blue-500" />
                <span>Police Site Cordon</span>
              </div>
              <div className="flex items-center gap-2 col-span-2">
                <MapPin className="w-3.5 h-3.5 text-emerald-600" />
                <span>Army Base Post</span>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}

export default CommandMap;
