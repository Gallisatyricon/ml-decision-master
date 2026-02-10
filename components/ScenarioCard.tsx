import React from 'react';
import { Database, FileText, Target, Users } from 'lucide-react';
import { Scenario } from '../types';

interface ScenarioCardProps {
  scenario: Scenario;
}

const ScenarioCard: React.FC<ScenarioCardProps> = ({ scenario }) => {
  return (
    <div className="bg-slate-900 border-b border-slate-800 p-6 shadow-md">
      <div className="max-w-4xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-6">
          <div className="flex-1">
            <h2 className="text-2xl font-bold text-white mb-2">{scenario.title}</h2>
            <p className="text-slate-300 leading-relaxed mb-4">{scenario.context}</p>
            
            <div className="flex items-center gap-2 text-blue-400 font-medium">
              <Target size={18} />
              <span>Objectif : {scenario.goal}</span>
            </div>
          </div>

          <div className="bg-slate-800 p-4 rounded-lg border border-slate-700 md:w-64 shrink-0">
            <h4 className="text-xs font-semibold text-slate-500 uppercase mb-3">Profil des Données</h4>
            <ul className="space-y-3">
              <li className="flex items-center gap-2 text-sm text-slate-300">
                <Users size={16} className="text-emerald-400" />
                <span>Volume : <span className="text-white font-mono">{scenario.dataProfile.samples}</span></span>
              </li>
              <li className="flex items-center gap-2 text-sm text-slate-300">
                <Database size={16} className="text-indigo-400" />
                <span>Type : <span className="text-white">{scenario.dataProfile.type}</span></span>
              </li>
              <li className="flex items-center gap-2 text-sm text-slate-300">
                <FileText size={16} className="text-amber-400" />
                <span>Structure : <span className="text-white">{scenario.dataProfile.structure}</span></span>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ScenarioCard;
