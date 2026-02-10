import React, { useState } from 'react';
import { SCENARIOS, DECISION_NODES } from './constants';
import DecisionMap from './components/DecisionMap';
import ScenarioCard from './components/ScenarioCard';
import { BrainCircuit, Trophy, ArrowRight, BookOpen, AlertTriangle, RotateCcw, CheckCircle2, XCircle } from 'lucide-react';

function App() {
  const [currentStep, setCurrentStep] = useState<'INTRO' | 'GAME' | 'RESULT' | 'FINAL_REPORT'>('INTRO');
  const [activeScenarioIndex, setActiveScenarioIndex] = useState(0);
  const [score, setScore] = useState(0);
  
  // New state to track if we are in retry mode (no points awarded)
  const [isRetryMode, setIsRetryMode] = useState(false);

  const [feedback, setFeedback] = useState<{ 
    isCorrect: boolean; 
    message: string; 
    algo: string; 
    userPath: string[]; 
    divergenceNodeId?: string 
  } | null>(null);
  
  const [historyResults, setHistoryResults] = useState<Array<{scenarioId: string, title: string, success: boolean}>>([]);

  const activeScenario = SCENARIOS[activeScenarioIndex];

  // Helper to reconstruct human readable path from IDs
  const getReadablePath = (nodeIds: string[]) => {
    return nodeIds.map(id => DECISION_NODES[id]?.stepLabel || DECISION_NODES[id]?.endResult || "Fin").filter(Boolean);
  };

  const handleScenarioComplete = (endNodeId: string, resultLabel: string, historyIds: string[]) => {
    
    // 1. Validation Logic
    const isSuccess = activeScenario.validEndNodeIds.includes(endNodeId);
    
    // 2. Score Logic: Only increment if success AND not in retry mode
    if (isSuccess && !isRetryMode) {
      setScore(s => s + 1);
    }

    // 3. Save History (Only if not retrying to avoid duplicates in report)
    if (!isRetryMode) {
        const newResult = {
            scenarioId: activeScenario.id,
            title: activeScenario.title,
            success: isSuccess
        };
        setHistoryResults(prev => [...prev, newResult]);
    }

    // 4. Find Divergence (Where did the user go wrong?)
    let divergenceId = undefined;
    if (!isSuccess) {
        // Find the last common node.
        for (let i = 0; i < historyIds.length; i++) {
            if (activeScenario.correctPathParams[i] !== historyIds[i]) {
                divergenceId = historyIds[i-1] || 'start'; 
                break;
            }
        }
    }

    setFeedback({
      isCorrect: isSuccess,
      message: activeScenario.explanation,
      algo: resultLabel,
      userPath: getReadablePath(historyIds),
      divergenceNodeId: divergenceId
    });
    
    setCurrentStep('RESULT');
  };

  const nextScenario = () => {
    setFeedback(null);
    setIsRetryMode(false); // Reset retry mode for next scenario
    if (activeScenarioIndex < SCENARIOS.length - 1) {
      setActiveScenarioIndex(prev => prev + 1);
      setCurrentStep('GAME');
    } else {
      setCurrentStep('FINAL_REPORT');
    }
  };

  const retryCurrentScenario = () => {
      setIsRetryMode(true); // Enable retry mode (no points)
      setFeedback(null);
      setCurrentStep('GAME');
  };

  const restartGame = () => {
      setActiveScenarioIndex(0);
      setScore(0);
      setIsRetryMode(false);
      setHistoryResults([]);
      setFeedback(null);
      setCurrentStep('INTRO');
  };

  if (currentStep === 'INTRO') {
    return (
      <div className="min-h-screen bg-slate-900 flex flex-col items-center justify-center p-4">
        <div className="max-w-2xl w-full text-center space-y-8 animate-fade-in">
          <div className="flex justify-center mb-6">
            <div className="relative">
              <div className="absolute inset-0 bg-blue-500 blur-2xl opacity-20 rounded-full"></div>
              <BrainCircuit size={80} className="text-blue-400 relative z-10" />
            </div>
          </div>
          
          <h1 className="text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-emerald-400">
            ML Decision Master
          </h1>
          
          <p className="text-xl text-slate-300 leading-relaxed">
            Vous êtes le Chief AI Officer. Votre mission : analyser les besoins métiers et choisir la bonne technologie en parcourant l'arbre de décision Scikit-Learn.
          </p>

          <div className="bg-slate-800/50 p-6 rounded-xl border border-slate-700 text-left space-y-4">
            <h3 className="font-bold text-white flex items-center gap-2">
              <BookOpen size={20} className="text-indigo-400" />
              Rappel des règles (Cours M1S2) :
            </h3>
            <ul className="list-disc list-inside text-slate-400 space-y-2">
              <li><strong className="text-white">GIGO :</strong> Pas de données = Pas de modèle.</li>
              <li><strong className="text-white">Supervisé vs Non-Supervisé :</strong> Avez-vous une colonne "Réponse" (Target) dans votre historique ?</li>
              <li><strong className="text-white">Classification vs Régression :</strong> Prédisez-vous une Catégorie (A/B) ou une Quantité (Chiffre) ?</li>
              <li><strong className="text-white">GenAI :</strong> À réserver uniquement à la création de contenu (Texte/Image).</li>
            </ul>
          </div>

          <button 
            onClick={() => setCurrentStep('GAME')}
            className="group px-8 py-4 bg-blue-600 hover:bg-blue-500 text-white rounded-xl font-bold text-lg transition-all transform hover:scale-105 shadow-lg shadow-blue-900/50 flex items-center justify-center gap-3 mx-auto"
          >
            Commencer la mission <ArrowRight className="group-hover:translate-x-1 transition-transform" />
          </button>
        </div>
      </div>
    );
  }

  if (currentStep === 'FINAL_REPORT') {
      return (
        <div className="min-h-screen bg-slate-900 flex flex-col items-center justify-center p-4">
            <div className="max-w-3xl w-full bg-slate-800 rounded-2xl border border-slate-700 shadow-2xl p-8 animate-fade-in">
                <div className="text-center mb-8">
                    <Trophy className="w-16 h-16 text-yellow-400 mx-auto mb-4" />
                    <h2 className="text-3xl font-bold text-white mb-2">Rapport de Mission</h2>
                    <p className="text-slate-400">Votre score final : <span className="text-emerald-400 font-bold text-xl">{score} / {SCENARIOS.length}</span></p>
                </div>

                <div className="space-y-3 mb-8 max-h-[50vh] overflow-y-auto pr-2">
                    {historyResults.map((result, idx) => (
                        <div key={idx} className="flex items-center justify-between p-4 bg-slate-900/50 rounded-lg border border-slate-700/50">
                            <span className="text-slate-200 font-medium">{idx + 1}. {result.title}</span>
                            {result.success ? (
                                <span className="flex items-center gap-2 text-emerald-400 font-bold text-sm">
                                    <CheckCircle2 size={16} /> Réussite
                                </span>
                            ) : (
                                <span className="flex items-center gap-2 text-rose-400 font-bold text-sm">
                                    <XCircle size={16} /> Échec
                                </span>
                            )}
                        </div>
                    ))}
                </div>

                <div className="flex justify-center">
                    <button 
                        onClick={restartGame}
                        className="flex items-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-500 text-white rounded-lg font-bold transition-colors"
                    >
                        <RotateCcw size={20} /> Nouvelle Partie
                    </button>
                </div>
            </div>
        </div>
      );
  }

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col">
      {/* Header */}
      <header className="bg-slate-900 border-b border-slate-800 p-4 sticky top-0 z-10">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <BrainCircuit className="text-blue-500" />
            <span className="font-bold text-slate-100 hidden sm:block">ML Decision Master</span>
          </div>
          <div className="flex items-center gap-6">
            <div className="flex flex-col items-end">
              <span className="text-xs text-slate-500 uppercase">Scénario</span>
              <span className="text-sm font-mono text-white">{activeScenarioIndex + 1} / {SCENARIOS.length}</span>
            </div>
            <div className="flex flex-col items-end">
              <span className="text-xs text-slate-500 uppercase">Score</span>
              <span className="text-sm font-mono text-emerald-400 font-bold">{score} pts</span>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex flex-col">
        <ScenarioCard scenario={activeScenario} />
        
        <div className="flex-1 bg-slate-950 p-4 md:p-8 flex items-center justify-center relative">
            {/* Background Map Graphic (Subtle) */}
            <div className="absolute inset-0 overflow-hidden opacity-5 pointer-events-none">
                <svg className="w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none">
                    <path d="M0,50 Q50,0 100,50" stroke="white" strokeWidth="0.5" fill="none"/>
                    <path d="M50,50 L50,100" stroke="white" strokeWidth="0.5" fill="none"/>
                </svg>
            </div>

            {currentStep === 'GAME' && (
                <div className="w-full max-w-4xl relative z-10">
                    <h3 className="text-center text-slate-400 mb-8 font-light uppercase tracking-widest text-sm">
                        Tracez votre chemin sur la carte Scikit-Learn
                    </h3>
                    {isRetryMode && (
                        <div className="text-center mb-4 text-amber-400 font-bold bg-amber-950/30 p-2 rounded">
                            Mode Révision : Ce nouvel essai ne rapportera pas de points.
                        </div>
                    )}
                    <DecisionMap 
                        targetSolution={activeScenario.solutionAlgorithm}
                        onComplete={handleScenarioComplete} 
                    />
                </div>
            )}

            {currentStep === 'RESULT' && feedback && (
                <div className="w-full max-w-3xl bg-slate-900 rounded-2xl border border-slate-700 shadow-2xl p-8 animate-fade-in z-20">
                    <div className="flex flex-col items-center text-center">
                        {feedback.isCorrect ? (
                            <div className="w-20 h-20 bg-emerald-500/20 rounded-full flex items-center justify-center mb-6">
                                <Trophy className="w-10 h-10 text-emerald-400" />
                            </div>
                        ) : (
                            <div className="w-20 h-20 bg-rose-500/20 rounded-full flex items-center justify-center mb-6">
                                <AlertTriangle className="w-10 h-10 text-rose-400" />
                            </div>
                        )}
                        
                        <h2 className={`text-3xl font-bold mb-2 ${feedback.isCorrect ? 'text-emerald-400' : 'text-rose-400'}`}>
                            {feedback.isCorrect ? 'Raisonnement Validé !' : 'Raisonnement Incorrect'}
                        </h2>
                        
                        <p className="text-slate-400 mb-6 text-lg">
                            Technologie recommandée : <span className="font-mono text-white bg-slate-800 px-2 py-1 rounded">{feedback.algo}</span>
                        </p>
                        
                        {/* Comparison of Paths */}
                        <div className="w-full grid md:grid-cols-2 gap-4 mb-6 text-left">
                            <div className={`p-4 rounded-xl border ${feedback.isCorrect ? 'bg-emerald-950/30 border-emerald-800' : 'bg-rose-950/30 border-rose-800'}`}>
                                <h4 className={`font-bold mb-3 uppercase text-xs tracking-wider ${feedback.isCorrect ? 'text-emerald-400' : 'text-rose-400'}`}>
                                    Votre Cheminement
                                </h4>
                                <div className="flex flex-wrap gap-2">
                                    {feedback.userPath.map((step, i) => (
                                        <div key={i} className="flex items-center gap-1">
                                            {i > 0 && <ArrowRight size={10} className="text-slate-600" />}
                                            <span className="text-sm text-slate-200 bg-slate-900/50 px-2 py-1 rounded border border-slate-700/50">
                                                {step}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <div className="p-4 rounded-xl border bg-slate-800/50 border-slate-700">
                                <h4 className="font-bold mb-3 uppercase text-xs tracking-wider text-blue-400">
                                    Cheminement Idéal
                                </h4>
                                <p className="text-sm text-slate-300 leading-relaxed">
                                    {activeScenario.correctPathLabel}
                                </p>
                            </div>
                        </div>

                        {/* Specific Error Context */}
                        {!feedback.isCorrect && feedback.divergenceNodeId && (
                             <div className="bg-rose-950/20 p-4 rounded-xl border border-rose-900/50 w-full text-left mb-6">
                                <h4 className="text-rose-400 font-bold text-sm flex items-center gap-2 mb-2">
                                    <AlertTriangle size={16} />
                                    Point de Déviation
                                </h4>
                                <p className="text-slate-300 text-sm">
                                    Vous avez dévié au niveau de l'étape : <strong className="text-white">"{DECISION_NODES[feedback.divergenceNodeId]?.stepLabel}"</strong>.
                                    <br/>
                                    Relisez bien la question : <em>{DECISION_NODES[feedback.divergenceNodeId]?.question}</em>
                                </p>
                             </div>
                        )}

                        <div className="bg-slate-800 p-6 rounded-xl border border-slate-700 w-full text-left mb-8">
                            <h4 className="text-white font-bold mb-2 border-b border-slate-700 pb-2">Analyse Pédagogique :</h4>
                            <p className="text-slate-300 leading-relaxed">
                                {feedback.message}
                            </p>
                        </div>

                        <div className="flex gap-4 w-full max-w-md mx-auto">
                            {!feedback.isCorrect && (
                                <button 
                                    onClick={retryCurrentScenario}
                                    className="flex-1 bg-slate-700 hover:bg-slate-600 text-white font-bold py-4 rounded-xl transition-colors flex items-center justify-center gap-2"
                                >
                                    <RotateCcw size={18} /> Retenter ce cas
                                </button>
                            )}
                            
                            <button 
                                onClick={nextScenario}
                                className="flex-1 bg-blue-600 hover:bg-blue-500 text-white font-bold py-4 rounded-xl transition-colors flex items-center justify-center gap-2"
                            >
                                {activeScenarioIndex < SCENARIOS.length - 1 ? 'Cas Suivant' : 'Voir le bilan final'} <ArrowRight size={18} />
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
      </main>
    </div>
  );
}

export default App;