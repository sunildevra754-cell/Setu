import React from 'react';

function StatCard({ title, value, icon: Icon, color }) {
  // Map color names to Tailwind border/text/background classes
  const colorMap = {
    police: {
      border: 'border-l-4 border-l-police-blue',
      text: 'text-police-blue',
      bg: 'bg-police-blue/5',
    },
    army: {
      border: 'border-l-4 border-l-army-green',
      text: 'text-army-green',
      bg: 'bg-army-green/5',
    },
    amber: {
      border: 'border-l-4 border-l-accent-amber',
      text: 'text-accent-amber',
      bg: 'bg-accent-amber/5',
    },
    low: {
      border: 'border-l-4 border-l-severity-low',
      text: 'text-severity-low',
      bg: 'bg-severity-low/5',
    },
    medium: {
      border: 'border-l-4 border-l-severity-medium',
      text: 'text-severity-medium',
      bg: 'bg-severity-medium/5',
    },
    high: {
      border: 'border-l-4 border-l-severity-high',
      text: 'text-severity-high',
      bg: 'bg-severity-high/5',
    },
    critical: {
      border: 'border-l-4 border-l-severity-critical',
      text: 'text-severity-critical',
      bg: 'bg-severity-critical/5',
    },
  };

  const selectedColor = colorMap[color] || colorMap['amber'];

  return (
    <div className={`bg-white rounded-xl shadow-xs border border-slate-100 p-6 flex items-center justify-between transition-all hover:shadow-md ${selectedColor.border}`}>
      <div>
        <p className="text-sm font-medium text-slate-500 uppercase tracking-wider">{title}</p>
        <p className="text-3xl font-bold text-slate-800 mt-2">{value}</p>
      </div>
      {Icon && (
        <div className={`p-3 rounded-lg ${selectedColor.bg} ${selectedColor.text}`}>
          <Icon className="w-8 h-8" />
        </div>
      )}
    </div>
  );
}

export default StatCard;
