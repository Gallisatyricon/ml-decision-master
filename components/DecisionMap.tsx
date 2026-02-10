import React, { useState, useEffect } from 'react';
import { ArrowRight, Check, X, AlertCircle, RefreshCcw } from 'lucide-react';
import { DECISION_NODES } from '../constants';
import { DecisionNode } from '../types';

interface DecisionMapProps {
  onComplete: (endNodeId: string, resultLabel: string, history: string[]) => void;
  targetSolution: string; 
}

const DecisionMap: React.FC<DecisionMapProps> = ({ onComplete, targetSolution }) => {
  const [currentNodeId, setCurrentNodeId] = useState<string>('samples_check');
  const [history, setHistory] = useState<string[]>([]);
  const [isFinished, setIsFinished] = useState(false);
  const [finalNode, setFinalNode] = useState<DecisionNode | null>(null);

  const currentNode = DECISION_NODES[currentNodeId];

  // Effect to reset state when targetSolution changes (new scenario loaded)
  useEffect(() => {
    reset();
  }, [targetSolution]);

  const handleDecision = (direction: 'yes' | 'no') => {
    const nextId = direction === 'yes' ? currentNode.yesNextId : currentNode.noNextId;
    
    // On garde l'historique des IDs visités
    const newHistory = [...history, currentNodeId];
    setHistory(newHistory);

    if (nextId && DECISION_NODES[nextId]) {
      const nextNode = DECISION_NODES[nextId];
      // Si le noeud a un 'endResult', c'est une feuille de l'arbre
      if (nextNode.endResult) {
        finishGame(nextNode, newHistory);
      } else {
        setCurrentNodeId(nextId);
      }
    } else {
        console.error("Path dead end or undefined node for ID:", nextId);
    }
  };

  const finishGame = (node: DecisionNode, finalHistory: string[]) => {
    setFinalNode(node);
    setIsFinished(true);
    // On renvoie l'ID, le label et l'historique complet (incluant le noeud final)
    onComplete(node.id, node.endResult || "Inconnu", [...finalHistory, node.id]);
  };

  const reset = () => {
    setCurrentNodeId('samples_check');
    setHistory([]);
    setIsFinished(false);
    setFinalNode(null);
  };

  if (isFinished && finalNode) {
    return (
      <div className="flex flex-col items-center justify-center p-6 bg-slate-800 rounded-xl border border-slate-700 animate-fade-in text-center">
        <div className="mb-4 bg-emerald-500/20 p-4 rounded-full">
          <Check className="w-12 h-12 text-emerald-400" />
        </div>
        <h3 className="text-xl font-bold text-white mb-2">Technologie Identifiée</h3>
        <p className="text-2xl text-emerald-300 font-bold mb-4">{finalNode.endResult}</p>
        <p className="text-slate-300 mb-6">{finalNode.explanation}</p>
        <button 
          onClick={reset}
          className="flex items-center gap-2 px-4 py-2 bg-slate-700 hover:bg-slate-600 rounded-lg text-sm text-slate-200 transition-colors"
        >
          <RefreshCcw size={16} /> Recommencer le chemin
        </button>
      </div>
    );
  }

  return (
    <div className="w-full max-w-2xl mx-auto">
      {/* Breadcrumbs */}
      <div className="flex flex-wrap gap-2 mb-6 text-xs text-slate-400">
        <span className="opacity-50">Parcours :</span>
        {history.map((id, idx) => (
          <React.Fragment key={id}>
            {idx > 0 && <ArrowRight size={12} />}
            <span className={idx === history.length - 1 ? "text-blue-400 font-bold" : ""}>
                {DECISION_NODES[id].stepLabel || DECISION_NODES[id].question.substring(0, 15) + '...'}
            </span>
          </React.Fragment>
        ))}
      </div>

      {/* Card */}
      <div className="bg-slate-800 rounded-xl p-8 border border-slate-700 shadow-2xl animate-fade-in relative overflow-hidden">
        {/* Decorative background element */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/5 rounded-full blur-3xl -mr-16 -mt-16 pointer-events-none"></div>

        <h3 className="text-lg font-semibold text-blue-400 mb-6 uppercase tracking-wider text-xs">
          Décision Stratégique
        </h3>
        
        <p className="text-xl md:text-2xl font-light text-white mb-10 leading-relaxed">
          {currentNode.question}
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <button
            onClick={() => handleDecision('yes')}
            className="group relative p-6 bg-slate-700/50 hover:bg-emerald-900/30 border border-slate-600 hover:border-emerald-500/50 rounded-lg transition-all duration-300 text-left"
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-xl font-bold text-white group-hover:text-emerald-400">OUI</span>
              <Check className="text-slate-500 group-hover:text-emerald-400 transition-colors" />
            </div>
            <span className="text-sm text-slate-400 group-hover:text-slate-300">
               Confirmé / C'est le cas
            </span>
          </button>

          <button
            onClick={() => handleDecision('no')}
            className="group relative p-6 bg-slate-700/50 hover:bg-rose-900/30 border border-slate-600 hover:border-rose-500/50 rounded-lg transition-all duration-300 text-left"
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-xl font-bold text-white group-hover:text-rose-400">NON</span>
              <X className="text-slate-500 group-hover:text-rose-400 transition-colors" />
            </div>
            <span className="text-sm text-slate-400 group-hover:text-slate-300">
               Négatif / Pas applicable
            </span>
          </button>
        </div>
      </div>

      <div className="mt-6 flex items-start gap-3 p-4 bg-slate-800/50 rounded-lg border border-slate-700/50">
        <AlertCircle className="w-5 h-5 text-blue-400 shrink-0 mt-0.5" />
        <p className="text-sm text-slate-400">
          Conseil : Répondez strictement par OUI ou NON en fonction des données fournies dans le profil du cas. Si vous hésitez, relisez la case "Profil des Données".
        </p>
      </div>
    </div>
  );
};

export default DecisionMap;