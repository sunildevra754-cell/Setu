import React, { useState } from 'react';
import { 
  FileText, 
  ShieldCheck, 
  Scale, 
  Send, 
  CheckCircle, 
  ArrowRight, 
  UserCheck, 
  RotateCcw,
  Clock,
  MapPin,
  FileSignature
} from 'lucide-react';

const STAGES = [
  { 
    label: 'Reported', 
    description: 'Initial civil disturbance and highway blockade reported by local Police Petrol.', 
    time: '10:00 AM',
    role: 'Police' 
  },
  { 
    label: 'Verified', 
    description: 'Site assessment confirmed by Superintendent of Police. Situation exceeds local civil capabilities.', 
    time: '10:15 AM',
    role: 'Police'
  },
  { 
    label: 'Magistrate Order Issued', 
    description: 'District Magistrate authorizes military assistance under BNSS Section 163 protocol.', 
    time: '10:45 AM',
    role: 'Magistrate'
  },
  { 
    label: 'Army Notified', 
    description: 'Handover packet sent electronically via SETU secure channel to Army Brigade Command.', 
    time: '11:00 AM',
    role: 'System'
  },
  { 
    label: 'Acknowledged', 
    description: 'QRT Colonel signs receipt, taking command of highway checkpoints.', 
    time: '11:15 AM',
    role: 'Army'
  }
];

function JointHandover({ role }) {
  const [activeStage, setActiveStage] = useState(3); // Defaults to "Army Notified" stage

  const handleNextStage = () => {
    if (activeStage < STAGES.length - 1) {
      setActiveStage(prev => prev + 1);
    }
  };

  const handleReset = () => {
    setActiveStage(0);
  };

  const getStageIcon = (index, currentActive) => {
    const iconClass = `w-5 h-5`;
    const isCompleted = index < currentActive;
    const isActive = index === currentActive;

    switch (index) {
      case 0: return <FileText className={iconClass} />;
      case 1: return <ShieldCheck className={iconClass} />;
      case 2: return <FileSignature className={iconClass} />;
      case 3: return <Send className={iconClass} />;
      case 4: return <UserCheck className={iconClass} />;
      default: return <Clock className={iconClass} />;
    }
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      {/* Page Title Header */}
      <div className="bg-white p-6 rounded-xl border border-slate-100 shadow-xs flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Inter-Agency Handover Protocol</h1>
          <p className="text-slate-500 text-sm mt-1">
            Civil-Military operational transfer logs. Track civil authority delegation, magistrate clearance, and tactical army response dispatches.
          </p>
        </div>
        <div className="flex gap-2">
          {activeStage < STAGES.length - 1 ? (
            <button
              onClick={handleNextStage}
              className="inline-flex items-center gap-2 bg-accent-amber hover:bg-amber-600 text-white font-bold text-xs px-4 py-2.5 rounded-lg shadow-md shadow-accent-amber/20 transition-all cursor-pointer"
            >
              Advance Handover Stage
              <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              onClick={handleReset}
              className="inline-flex items-center gap-2 bg-slate-800 hover:bg-slate-900 text-white font-bold text-xs px-4 py-2.5 rounded-lg transition-colors cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              Reset Timeline
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Progress Stepper Timeline */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-slate-100 shadow-xs p-6 flex flex-col">
          <h2 className="text-lg font-bold text-slate-800 mb-6 flex items-center gap-2">
            <Clock className="w-5 h-5 text-police-blue" />
            Operational Handover Timeline
          </h2>

          <div className="relative flex-1 pl-8 border-l border-slate-200 ml-4 space-y-8">
            {STAGES.map((stage, index) => {
              const isCompleted = index < activeStage;
              const isActive = index === activeStage;
              const isPending = index > activeStage;

              return (
                <div key={index} className="relative group">
                  {/* Step node/indicator */}
                  <span className={`absolute -left-12 top-0 rounded-full w-8 h-8 flex items-center justify-center border-2 transition-all ${
                    isCompleted 
                      ? 'bg-emerald-500 border-emerald-500 text-white shadow-md shadow-emerald-550/20' 
                      : isActive 
                        ? 'bg-accent-amber border-accent-amber text-white shadow-md shadow-accent-amber/20 scale-110' 
                        : 'bg-white border-slate-350 text-slate-400'
                  }`}>
                    {isCompleted ? <CheckCircle className="w-4 h-4" /> : getStageIcon(index, activeStage)}
                  </span>

                  {/* Step Details */}
                  <div className={`p-4 rounded-xl border transition-all ${
                    isActive 
                      ? 'bg-slate-50 border-slate-200 shadow-xs' 
                      : isCompleted 
                        ? 'bg-slate-50/20 border-slate-100 opacity-80' 
                        : 'bg-transparent border-transparent opacity-50'
                  }`}>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className={`text-sm font-bold ${
                        isActive ? 'text-slate-900 text-base' : isCompleted ? 'text-slate-850' : 'text-slate-450'
                      }`}>
                        {stage.label}
                      </h3>
                      <div className="flex items-center gap-2 text-xs">
                        <span className="bg-slate-200 text-slate-600 font-bold px-2 py-0.5 rounded-sm uppercase tracking-wide text-[9px]">
                          {stage.role}
                        </span>
                        {(isCompleted || isActive) && (
                          <span className="text-slate-400 font-semibold flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            {stage.time}
                          </span>
                        )}
                      </div>
                    </div>
                    <p className="text-xs text-slate-600 mt-2 leading-relaxed max-w-xl">
                      {stage.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Handover Incident Summary Card */}
        <div className="space-y-6">
          <div className="bg-white rounded-xl border border-slate-100 shadow-xs p-6 space-y-4 select-text">
            <div className="flex justify-between items-center pb-3 border-b border-slate-100">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Handover Packet</span>
              <span className="bg-slate-100 border border-slate-200 text-slate-700 text-[10px] font-bold px-2.5 py-0.5 rounded-md">
                Ref: JH-2026-9081
              </span>
            </div>

            <div className="space-y-4">
              <div>
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Incident Classification</span>
                <span className="text-sm font-bold text-slate-850">Civil Disturbance & NH44 Highway Blockade</span>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Sector</span>
                  <div className="flex items-center gap-1 mt-0.5 text-xs font-semibold text-slate-700">
                    <MapPin className="w-3.5 h-3.5 text-red-500" />
                    <span>Pathankot Highway</span>
                  </div>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Legal Order</span>
                  <div className="flex items-center gap-1 mt-0.5 text-xs font-semibold text-slate-700">
                    <Scale className="w-3.5 h-3.5 text-indigo-500" />
                    <span>Sec 163 BNSS (2023)</span>
                  </div>
                </div>
              </div>

              <div>
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Initiating Department</span>
                <span className="text-xs font-semibold text-slate-750 block mt-0.5">J&K Civil Police (Operations Wing)</span>
              </div>

              <div>
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Assigned Recipient Unit</span>
                <span className="text-xs font-semibold text-slate-750 block mt-0.5">15 corps, Tactical Response Brigade</span>
              </div>

              <div>
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Authorizing Authority</span>
                <span className="text-xs font-semibold text-slate-750 block mt-0.5">District Magistrate (DM), Ramban District</span>
              </div>

              <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg">
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Status Summary</span>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                  {activeStage === 4 
                    ? "Transfer fully complete. Tactical Control shifted to Military Command. Local police supporting with outer cordon." 
                    : activeStage >= 3
                      ? "Dispatches delivered. Awaiting final digital signature check from Army Operations Room."
                      : "Handover in preparation. Legal authorization and magistrate review currently active."
                  }
                </p>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100 flex items-center justify-between text-xs">
              <span className="text-slate-450">Current Handover Progress:</span>
              <span className="font-bold text-accent-amber">
                {Math.round(((activeStage + 1) / STAGES.length) * 100)}% Complete
              </span>
            </div>
          </div>

          {/* Guidelines info */}
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-5">
            <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider mb-2">Legal Handover Directive</h3>
            <p className="text-[11px] text-slate-600 leading-relaxed">
              Under Indian law, military mobilization in support of civil authority requires strict documentation clearances from the executive magistrate. The SETU handover dashboard integrates digital signatures to ensure legal compliance in crisis situations.
            </p>
          </div>
        </div>

      </div>
    </div>
  );
}

export default JointHandover;
