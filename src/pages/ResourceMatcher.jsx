import React, { useState } from 'react';
import { 
  Cpu, 
  Users, 
  Truck, 
  Activity, 
  Wifi, 
  Check, 
  AlertTriangle,
  Zap,
  Info,
  CheckCircle2
} from 'lucide-react';

const MOCK_RESOURCES = [
  {
    id: 1,
    name: "15 Corps Quick Reaction Platoon (QRT)",
    type: "Manpower",
    status: "Available",
    strength: "30 personnel",
    details: "High-altitude trained, military combat operations, field cordon specialist."
  },
  {
    id: 2,
    name: "Police Riot-Control Vajra Vehicle #14",
    type: "Vehicles",
    status: "Available",
    strength: "1 vehicle (6 personnel)",
    details: "Water cannon, crowd control shields, and multi-shell tear gas launchers."
  },
  {
    id: 3,
    name: "CRPF Trauma Support Unit Charlie",
    type: "Medical Units",
    status: "Available",
    strength: "4 Ambulances (12 staff)",
    details: "Emergency trauma resuscitation kit, mobile operational theatre."
  },
  {
    id: 4,
    name: "Mobile SatComm Transceiver Terminal B",
    type: "Communication",
    status: "Deployed",
    strength: "1 terminal set",
    details: "Direct GSAT-14 secure military satellite transceiver transceiver uplink."
  }
];

const MOCK_INCIDENTS_FOR_MATCH = [
  {
    id: 1,
    title: "NH44 Checkpost Riot & Stone-Pelting",
    severity: "critical",
    location: "Ramban District",
    matches: { 1: 82, 2: 98, 3: 65, 4: 15 },
    reasons: {
      1: "Platoon provides physical cordon but lacks specialized non-lethal crowd tear-gas shields.",
      2: "Perfect tactical deployment fit. Vajra riot-control vehicle possesses high-pressure water cannons to clear blockade.",
      3: "Trauma team can back up injured personnel but does not control active riot conditions.",
      4: "Local communication is stable; satellite terminal deployment is unnecessary."
    }
  },
  {
    id: 2,
    title: "Hostile Recon Intrusion at Akhnoor Border",
    severity: "critical",
    location: "Akhnoor Sector",
    matches: { 1: 94, 2: 25, 3: 40, 4: 70 },
    reasons: {
      1: "Optimal resource match. 15 Corps QRT is trained in local night patrols and mountainous ambush mitigation.",
      2: "Heavy riot vehicles cannot negotiate river-bed mud and mountainous terrain.",
      3: "Standard medical support is helpful, but tactical perimeter clearance is required first.",
      4: "SatComm provides secure encrypted radio relay for patrol teams in satellite shadow zones."
    }
  },
  {
    id: 3,
    title: "Command Center Fiber Disruption (Srinagar)",
    severity: "high",
    location: "Srinagar HQ",
    matches: { 1: 20, 2: 10, 3: 15, 4: 95 },
    reasons: {
      1: "Combat manpower cannot repair communication line infrastructure.",
      2: "Riot vehicle has no electronic diagnostic or satellite transmission facilities.",
      3: "Medical resources are irrelevant to electronic network outages.",
      4: "Perfect match. Mobile Satellite terminal provides immediate 100Mbps fallback encrypted satellite uplink."
    }
  }
];

function ResourceMatcher({ role }) {
  const [resources, setResources] = useState(MOCK_RESOURCES);
  const [selectedResId, setSelectedResId] = useState(1);
  const [deploymentLog, setDeploymentLog] = useState({});

  const activeRes = resources.find(r => r.id === selectedResId) || resources[0];

  const handleDeploy = (resId, incidentId, incidentTitle) => {
    // Set resource as deployed
    setResources(prev =>
      prev.map(r => r.id === resId ? { ...r, status: 'Deployed' } : r)
    );

    // Save deployment link
    setDeploymentLog(prev => ({
      ...prev,
      [resId]: incidentTitle
    }));
  };

  const getResourceTypeIcon = (type) => {
    switch (type) {
      case 'Manpower': return <Users className="w-4 h-4 text-emerald-600" />;
      case 'Vehicles': return <Truck className="w-4 h-4 text-indigo-600" />;
      case 'Medical Units': return <Activity className="w-4 h-4 text-red-500" />;
      case 'Communication': return <Wifi className="w-4 h-4 text-blue-500" />;
      default: return <Cpu className="w-4 h-4 text-slate-500" />;
    }
  };

  const getMatchScoreColor = (score) => {
    if (score > 85) return 'bg-emerald-500 text-white';
    if (score > 60) return 'bg-amber-500 text-slate-900';
    return 'bg-slate-350 text-white';
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header briefing */}
      <div className="bg-white p-6 rounded-xl border border-slate-100 shadow-xs flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Tactical Resource Matcher</h1>
          <p className="text-slate-500 text-sm mt-1">
            Matching engine analyzing capabilities, response coordinates, and transit times. Select resources to inspect match statistics for active dispatches.
          </p>
        </div>
        <span className="text-xs bg-slate-100 border border-slate-200 text-slate-650 font-bold px-3 py-1.5 rounded-md flex items-center gap-1.5">
          <Zap className="w-3.5 h-3.5 text-accent-amber animate-pulse" />
          AI Match Matrix Operational
        </span>
      </div>

      {/* Split screen content */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Left Column: Resources */}
        <div className="bg-white rounded-xl border border-slate-100 shadow-xs p-6 flex flex-col">
          <h2 className="text-base font-bold text-slate-800 mb-4 uppercase tracking-wider">Tactical Resource Bank</h2>
          
          <div className="space-y-4 flex-1">
            {resources.map((res) => {
              const isSelected = selectedResId === res.id;
              const isDeployed = res.status === 'Deployed';

              return (
                <div 
                  key={res.id}
                  onClick={() => setSelectedResId(res.id)}
                  className={`p-5 rounded-xl border cursor-pointer transition-all flex flex-col justify-between gap-3 ${
                    isSelected 
                      ? 'border-accent-amber bg-amber-50/5 shadow-xs ring-1 ring-accent-amber/20' 
                      : 'border-slate-150 hover:bg-slate-50/50'
                  }`}
                >
                  <div className="flex justify-between items-start">
                    <div className="flex items-center gap-2">
                      <div className="p-1.5 bg-slate-50 rounded-md border border-slate-150">
                        {getResourceTypeIcon(res.type)}
                      </div>
                      <div>
                        <h3 className="text-sm font-bold text-slate-850">{res.name}</h3>
                        <span className="text-[10px] text-slate-400 font-semibold uppercase">{res.type} • {res.strength}</span>
                      </div>
                    </div>
                    
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                      isDeployed
                        ? 'bg-red-50 text-red-700 border-red-150' 
                        : 'bg-emerald-50 text-emerald-700 border-emerald-150'
                    }`}>
                      {res.status}
                    </span>
                  </div>

                  <p className="text-xs text-slate-500 font-medium">
                    {res.details}
                  </p>

                  {/* Deployed link badge */}
                  {deploymentLog[res.id] && (
                    <div className="mt-2 p-2 bg-slate-50 border border-slate-200 rounded-md flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 flex-shrink-0" />
                      <span className="text-[10px] font-bold text-slate-600 truncate">
                        Assigned to: {deploymentLog[res.id]}
                      </span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Column: Open Incidents with match scores */}
        <div className="bg-white rounded-xl border border-slate-100 shadow-xs p-6 flex flex-col">
          <div className="pb-4 mb-4 border-b border-slate-150">
            <h2 className="text-base font-bold text-slate-800 uppercase tracking-wider">Matched Incidents Registry</h2>
            <p className="text-xs text-slate-400 mt-1 leading-normal">
              Scores show suitability for: <span className="font-bold text-slate-700">"{activeRes.name}"</span>
            </p>
          </div>

          <div className="space-y-6 flex-1">
            {MOCK_INCIDENTS_FOR_MATCH.map((incident) => {
              const score = incident.matches[activeRes.id] || 0;
              const reason = incident.reasons[activeRes.id] || "No suitability analysis run.";
              const isResDeployed = activeRes.status === 'Deployed';
              const isAssignedToThis = deploymentLog[activeRes.id] === incident.title;

              return (
                <div 
                  key={incident.id}
                  className={`p-5 rounded-xl border border-slate-150 transition-all flex flex-col gap-3 ${
                    isAssignedToThis ? 'border-emerald-550 bg-emerald-50/5 ring-1 ring-emerald-550/20' : ''
                  }`}
                >
                  <div className="flex justify-between items-start gap-4">
                    <div>
                      <span className="text-[9px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-sm border bg-red-50 text-red-700 border-red-200">
                        {incident.severity}
                      </span>
                      <h3 className="text-sm font-bold text-slate-850 mt-1">{incident.title}</h3>
                      <p className="text-[10px] text-slate-400 font-semibold">{incident.location}</p>
                    </div>

                    {/* Suitability score badge */}
                    <div className="flex flex-col items-center flex-shrink-0">
                      <span className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-xs shadow-xs ${getMatchScoreColor(score)}`}>
                        {score}%
                      </span>
                      <span className="text-[8px] text-slate-400 font-bold uppercase mt-1">Match</span>
                    </div>
                  </div>

                  {/* Suitability Reason */}
                  <div className="bg-slate-50 p-3 rounded-lg border border-slate-150 text-[11px] text-slate-650 leading-relaxed font-semibold">
                    <span className="text-[8px] font-bold text-slate-400 uppercase tracking-wider block mb-0.5">Matching Reason</span>
                    {reason}
                  </div>

                  {/* Deploy Action */}
                  <div className="text-right pt-2 border-t border-slate-100">
                    {isAssignedToThis ? (
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700">
                        <Check className="w-4 h-4" />
                        Deployed & Operational
                      </span>
                    ) : (
                      <button
                        onClick={() => handleDeploy(activeRes.id, incident.id, incident.title)}
                        disabled={isResDeployed}
                        className={`inline-flex items-center gap-1.5 text-xs font-bold px-3 py-2 rounded-lg transition-colors cursor-pointer ${
                          isResDeployed
                            ? 'bg-slate-100 text-slate-400 border border-slate-200 cursor-not-allowed'
                            : 'bg-slate-800 hover:bg-slate-900 text-white'
                        }`}
                      >
                        Deploy to Incident
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

      </div>

      {/* Advisory Banner */}
      <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 flex items-start gap-3">
        <Info className="w-5 h-5 text-police-blue mt-0.5 flex-shrink-0" />
        <div className="text-xs text-slate-600 leading-relaxed font-semibold">
          <p className="font-bold text-slate-750">Unified Resource Logistics Policy:</p>
          <p className="mt-1">
            Always prioritize deploying resources with a match score higher than <strong>80%</strong>. Tactical vehicular assets (like crowd-control trucks) should only be deployed to sectors with clear executive authorization logged in the Handover Protocol.
          </p>
        </div>
      </div>
    </div>
  );
}

export default ResourceMatcher;
