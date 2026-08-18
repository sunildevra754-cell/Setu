import React, { useState, useEffect } from 'react';
import StatCard from '../components/StatCard';
import { 
  AlertTriangle, 
  Radio, 
  ShieldAlert, 
  Truck, 
  Clock, 
  MapPin, 
  ChevronRight, 
  ShieldCheck, 
  AlertOctagon,
  Database,
  RefreshCw,
  TrendingUp,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend 
} from 'recharts';
import { 
  subscribeToIncidents, 
  subscribeToRumors, 
  seedInitialData, 
  INITIAL_SEED_INCIDENTS,
  isFirebaseConfigured
} from '../services/firebase';

function Dashboard({ role }) {
  const [incidents, setIncidents] = useState(() => INITIAL_SEED_INCIDENTS.map((inc, i) => ({ id: `init-inc-${i}`, ...inc })));
  const [rumors, setRumors] = useState([]);
  const [isSeeding, setIsSeeding] = useState(false);
  const [seedStatus, setSeedStatus] = useState(null);

  // Subscribe to live Firestore incidents and rumors
  useEffect(() => {
    const unsubIncidents = subscribeToIncidents((data) => {
      if (data && data.length > 0) {
        setIncidents(data);
      }
    });

    const unsubRumors = subscribeToRumors((data) => {
      if (data && data.length > 0) {
        setRumors(data);
      }
    });

    return () => {
      if (typeof unsubIncidents === 'function') unsubIncidents();
      if (typeof unsubRumors === 'function') unsubRumors();
    };
  }, []);

  const handleSeedData = async () => {
    setIsSeeding(true);
    setSeedStatus(null);
    try {
      const res = await seedInitialData();
      setSeedStatus({
        type: 'success',
        message: `Successfully seeded ${res.countIncidents} incidents and ${res.countRumors} rumors to Firestore!`
      });
    } catch (err) {
      console.error(err);
      setSeedStatus({
        type: 'info',
        message: `Seeded local mock state. (To persist in Cloud Firestore, configure VITE_FIREBASE_* in .env)`
      });
    } finally {
      setIsSeeding(false);
      setTimeout(() => setSeedStatus(null), 5000);
    }
  };

  // Build 7-day trend chart dataset
  const chartData = [
    { day: 'Day -6', total: 18, WhatsApp: 10, Telegram: 5, X: 3 },
    { day: 'Day -5', total: 24, WhatsApp: 14, Telegram: 7, X: 3 },
    { day: 'Day -4', total: 19, WhatsApp: 11, Telegram: 5, X: 3 },
    { day: 'Day -3', total: 32, WhatsApp: 18, Telegram: 10, X: 4 },
    { day: 'Day -2', total: 28, WhatsApp: 16, Telegram: 8, X: 4 },
    { day: 'Yesterday', total: 38, WhatsApp: 22, Telegram: 11, X: 5 },
    { day: 'Today', total: rumors.length > 0 ? rumors.length * 6 + 15 : 45, WhatsApp: 26, Telegram: 14, X: 5 }
  ];

  // Severity styling helper
  const getSeverityStyles = (severity) => {
    switch (severity) {
      case 'low':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'medium':
        return 'bg-amber-50 text-amber-700 border-amber-200';
      case 'high':
        return 'bg-orange-50 text-orange-700 border-orange-200';
      case 'critical':
        return 'bg-red-50 text-red-700 border-red-200 animate-pulse';
      default:
        return 'bg-slate-50 text-slate-700 border-slate-200';
    }
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      {/* Overview Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white p-6 rounded-xl border border-slate-100 shadow-xs">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Operational Command Briefing</h1>
          <p className="text-slate-500 text-sm mt-1">
            Standard Operating Picture for joint civil-military security coordination.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Seed Data Button */}
          <button
            onClick={handleSeedData}
            disabled={isSeeding}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-bold border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 shadow-2xs hover:shadow-xs transition-all cursor-pointer disabled:opacity-50"
            title="Seed sample data to Firestore"
          >
            <Database className={`w-3.5 h-3.5 text-accent-amber ${isSeeding ? 'animate-spin' : ''}`} />
            <span>{isSeeding ? 'Seeding Firestore...' : 'Seed Mock Data'}</span>
          </button>

          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-400 font-semibold uppercase">Status:</span>
            <span className="bg-emerald-100 text-emerald-800 text-xs font-bold px-3 py-1 rounded-full border border-emerald-200 flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping"></span>
              All Channels Secured
            </span>
          </div>
        </div>
      </div>

      {/* Seeding Alert Notification */}
      {seedStatus && (
        <div className={`p-4 rounded-xl flex items-center gap-2.5 text-xs font-semibold border animate-in fade-in duration-200 ${
          seedStatus.type === 'success'
            ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
            : 'bg-amber-50 text-amber-800 border-amber-200'
        }`}>
          {seedStatus.type === 'success' ? <CheckCircle2 className="w-4 h-4 text-emerald-600" /> : <AlertCircle className="w-4 h-4 text-amber-600" />}
          <span>{seedStatus.message}</span>
        </div>
      )}

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          title="Active Incidents" 
          value={incidents.length.toString()} 
          icon={AlertTriangle} 
          color="critical" 
        />
        <StatCard 
          title="Rumors Flagged Today" 
          value={rumors.length > 0 ? (rumors.length * 9).toString() : "45"} 
          icon={Radio} 
          color="medium" 
        />
        <StatCard 
          title="Deepfakes Detected" 
          value="12" 
          icon={ShieldAlert} 
          color="high" 
        />
        <StatCard 
          title="Resources Deployed" 
          value="124" 
          icon={Truck} 
          color={role === 'police' ? 'police' : 'army'} 
        />
      </div>

      {/* STEP 3: Analytics Line Chart - Rumors Detected Last 7 Days */}
      <div className="bg-white p-6 rounded-xl border border-slate-100 shadow-xs space-y-4">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-2">
          <div>
            <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-accent-amber" />
              Rumors Detected — Last 7 Days
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Multi-platform disinformation surge tracking across WhatsApp, Telegram, and X (Twitter).
            </p>
          </div>
          <div className="flex items-center gap-4 text-xs font-semibold text-slate-600">
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-full bg-emerald-600"></span>
              WhatsApp
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-full bg-sky-500"></span>
              Telegram
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-full bg-amber-500"></span>
              Total Trend
            </span>
          </div>
        </div>

        <div className="w-full h-72 pt-2">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData} margin={{ top: 10, right: 20, left: -10, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis 
                dataKey="day" 
                stroke="#94a3b8" 
                fontSize={12} 
                tickLine={false} 
                axisLine={{ stroke: '#e2e8f0' }} 
              />
              <YAxis 
                stroke="#94a3b8" 
                fontSize={12} 
                tickLine={false} 
                axisLine={{ stroke: '#e2e8f0' }} 
              />
              <Tooltip 
                contentStyle={{
                  backgroundColor: '#0f172a',
                  border: '1px solid #334155',
                  borderRadius: '0.5rem',
                  color: '#ffffff',
                  fontSize: '12px',
                  boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.2)'
                }}
                labelStyle={{ fontWeight: 'bold', color: '#f8fafc', marginBottom: '4px' }}
                itemStyle={{ color: '#cbd5e1' }}
              />
              <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '8px' }} />
              <Line 
                type="monotone" 
                dataKey="total" 
                name="Total Flagged" 
                stroke="#d97706" 
                strokeWidth={3} 
                dot={{ r: 4, fill: '#d97706', strokeWidth: 2, stroke: '#ffffff' }}
                activeDot={{ r: 6, fill: '#b45309' }}
              />
              <Line 
                type="monotone" 
                dataKey="WhatsApp" 
                name="WhatsApp" 
                stroke="#16a34a" 
                strokeWidth={2} 
                strokeDasharray="4 2"
                dot={{ r: 3, fill: '#16a34a' }}
              />
              <Line 
                type="monotone" 
                dataKey="Telegram" 
                name="Telegram" 
                stroke="#0284c7" 
                strokeWidth={2} 
                strokeDasharray="4 2"
                dot={{ r: 3, fill: '#0284c7' }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Feed & Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Live Incident Feed */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-slate-100 shadow-xs flex flex-col max-h-[600px]">
          <div className="p-6 border-b border-slate-100 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <AlertOctagon className="w-5 h-5 text-red-500" />
              <h2 className="text-lg font-bold text-slate-800">Critical Incidents Feed</h2>
            </div>
            <div className="flex items-center gap-2">
              <span className="bg-emerald-50 text-emerald-700 text-xs font-bold px-2.5 py-1 rounded-md border border-emerald-100 flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                Firestore Live ({incidents.length})
              </span>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-6 space-y-4">
            {incidents.map((incident) => (
              <div 
                key={incident.id} 
                className="group border border-slate-100 hover:border-slate-200 rounded-xl p-5 hover:bg-slate-50/50 transition-all flex flex-col md:flex-row justify-between gap-4"
              >
                <div className="space-y-2 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={`text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-sm border ${getSeverityStyles(incident.severity)}`}>
                      {incident.severity}
                    </span>
                    <span className="text-xs text-slate-400 font-medium">
                      {incident.category}
                    </span>
                  </div>
                  
                  <h3 className="text-base font-bold text-slate-800 group-hover:text-accent-amber transition-colors">
                    {incident.title}
                  </h3>
                  
                  <p className="text-sm text-slate-600 leading-relaxed">
                    {incident.description}
                  </p>
                  
                  <div className="flex items-center gap-4 text-xs text-slate-400 mt-3 pt-1">
                    <div className="flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5" />
                      <span>{incident.location}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" />
                      <span>{incident.time || 'Recent'}</span>
                    </div>
                  </div>
                </div>

                <div className="flex md:flex-col justify-end items-end gap-2">
                  <button className="flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-slate-800 border border-slate-200 hover:border-slate-300 bg-white px-3 py-1.5 rounded-lg shadow-2xs hover:shadow-xs transition-all cursor-pointer">
                    Inspect
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Tactical Quick Controls */}
        <div className="space-y-6">
          {/* Force Status overview */}
          <div className="bg-white rounded-xl border border-slate-100 shadow-xs p-6">
            <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-accent-amber" />
              Force Capabilities
            </h3>
            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-xs font-semibold text-slate-600 mb-1.5">
                  <span>Police Patrolling Response Readiness</span>
                  <span>92%</span>
                </div>
                <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                  <div className="h-full bg-police-blue rounded-full" style={{ width: '92%' }}></div>
                </div>
              </div>
              
              <div>
                <div className="flex justify-between text-xs font-semibold text-slate-600 mb-1.5">
                  <span>Army Quick Reaction Teams (QRT)</span>
                  <span>88%</span>
                </div>
                <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                  <div className="h-full bg-army-green rounded-full" style={{ width: '88%' }}></div>
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs font-semibold text-slate-600 mb-1.5">
                  <span>Joint Cyber-Response Grid</span>
                  <span>75%</span>
                </div>
                <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                  <div className="h-full bg-accent-amber rounded-full" style={{ width: '75%' }}></div>
                </div>
              </div>
            </div>

            <div className="mt-6 pt-6 border-t border-slate-100 text-center">
              <span className="text-xs text-slate-400 block mb-2">Logged in as:</span>
              <div className="inline-flex items-center gap-2 px-3 py-1 bg-slate-50 border border-slate-200 rounded-md">
                <span className={`w-2.5 h-2.5 rounded-full ${role === 'police' ? 'bg-police-blue' : 'bg-army-green'}`}></span>
                <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">{role} Ops Office</span>
              </div>
            </div>
          </div>

          {/* Quick Notice Board */}
          <div className="bg-white rounded-xl border border-slate-100 shadow-xs p-6 space-y-4">
            <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider">Joint Protocol Advisory</h3>
            <div className="p-4 bg-amber-50/50 border-l-4 border-accent-amber rounded-r-lg">
              <p className="text-xs font-semibold text-amber-800">Protocol 44 Active</p>
              <p className="text-xs text-amber-700 mt-1 leading-relaxed">
                Ensure any inter-agency troop redeployment is updated in the Joint Handover timelines within 15 minutes of authorization.
              </p>
            </div>
            <div className="p-4 bg-blue-50/50 border-l-4 border-blue-600 rounded-r-lg">
              <p className="text-xs font-semibold text-blue-800">PIB Coordination Alert</p>
              <p className="text-xs text-blue-700 mt-1 leading-relaxed">
                All media releases regarding deepfakes should run through the Legal Assistant AI validation checks first.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;