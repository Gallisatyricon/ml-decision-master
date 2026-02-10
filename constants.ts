import { Scenario, DecisionNode } from './types';

export const DECISION_NODES: Record<string, DecisionNode> = {
  start: {
    id: 'start',
    question: "Analysez le scénario : Quel est votre point de départ ?",
    stepLabel: "Départ"
  },
  
  // --- NIVEAU 1 : QUANTITÉ ---
  samples_check: {
    id: 'samples_check',
    question: "Audit de la Volumétrie : Avez-vous plus de 50 échantillons (lignes) de données exploitables ?",
    stepLabel: "Volumétrie > 50 ?",
    yesNextId: 'gen_ai_check',
    noNextId: 'gather_data',
  },
  gather_data: {
    id: 'gather_data',
    question: "Données Insuffisantes",
    endResult: "Collecte de Données",
    explanation: "Stop. Règle absolue : Pas de données = Pas de modèle. Il faut mettre en place des capteurs ou une collecte manuelle avant tout projet."
  },

  // --- NIVEAU 2 : NATURE DE LA TÂCHE ---
  gen_ai_check: {
    id: 'gen_ai_check',
    question: "Besoin Créatif : L'objectif est-il de GÉNÉRER du contenu (rédiger, résumer, imaginer) plutôt que de prédire une valeur ?",
    stepLabel: "Besoin Créatif ?",
    yesNextId: 'use_gen_ai', 
    noNextId: 'supervision_check', 
  },
  use_gen_ai: {
    id: 'use_gen_ai',
    question: "Solution : IA Générative",
    endResult: "LLM (GPT/Gemini) / GenAI",
    explanation: "Le besoin est sémantique et créatif (rédaction). Les modèles statistiques classiques ne savent pas écrire. On utilise un LLM."
  },

  // --- NIVEAU 3 : SUPERVISION ---
  supervision_check: {
    id: 'supervision_check',
    question: "Vérité Terrain : Disposez-vous, dans vos données, de la réponse exacte (label/cible) que vous cherchez à prédire pour le futur ?",
    stepLabel: "Cible Connue ?",
    yesNextId: 'prediction_type_check', // Oui -> Supervisé
    noNextId: 'clustering_check', // Non -> Non-supervisé
  },

  // --- NIVEAU 4 : TYPE DE PRÉDICTION ---
  prediction_type_check: {
    id: 'prediction_type_check',
    question: "Nature de la Cible : Cherchez-vous à classer les données dans une CATÉGORIE finie (ex: Oui/Non, Spam/Ham) ?",
    stepLabel: "Catégorie ou Quantité ?",
    yesNextId: 'data_struct_check', // OUI -> C'est une Classification
    noNextId: 'time_series_check', // NON -> C'est une Quantité (donc Régression ou Time Series)
  },

  // --- BRANCHE RÉGRESSION / TIME SERIES ---
  time_series_check: {
    id: 'time_series_check',
    question: "Dimension Temporelle : La prédiction dépend-elle de l'ordre chronologique passé (ex: saisonnalité, tendance) ?",
    stepLabel: "Temporel ?",
    yesNextId: 'time_series_algo',
    noNextId: 'standard_regression_check',
  },
  time_series_algo: {
    id: 'time_series_algo',
    question: "Solution : Séries Temporelles",
    endResult: "SARIMA / Prophet",
    explanation: "La donnée est une suite chronologique. L'ordre compte (hier influence aujourd'hui). On utilise SARIMA ou Prophet."
  },
  standard_regression_check: {
    id: 'standard_regression_check',
    question: "Complexité / Volume : Le problème implique-t-il des données massives (>100k lignes) ou des relations très complexes ?",
    stepLabel: "Complexité ?",
    yesNextId: 'sgd_regressor',
    noNextId: 'lasso_elastic',
  },
  lasso_elastic: {
    id: 'lasso_elastic',
    question: "Solution : Régression Explicable",
    endResult: "Lasso / ElasticNet",
    explanation: "Régression standard. Idéal pour estimer un chiffre (Prix, Quantité) en gardant une explicabilité des facteurs."
  },
  sgd_regressor: {
    id: 'sgd_regressor',
    question: "Solution : Régression Big Data",
    endResult: "SGD Regressor",
    explanation: "Pour les problèmes de régression sur de très gros volumes de données où la rapidité de calcul est prioritaire."
  },

  // --- BRANCHE CLASSIFICATION ---
  data_struct_check: {
    id: 'data_struct_check',
    question: "Format des Données : S'agit-il de données TABULAIRES / STRUCTURÉES (Excel, CSV, Base de données) ?",
    stepLabel: "Structuré ?",
    yesNextId: 'tabular_complexity_check', // Oui -> Tableaux
    noNextId: 'is_image_check', // Non -> Image ou Texte
  },

  // Classification Structurée
  tabular_complexity_check: {
    id: 'tabular_complexity_check',
    question: "Complexité du Phénomène : Le lien entre les données est-il complexe et non-linéaire (ex: comportement humain, fraude) ?",
    stepLabel: "Phénomène Complexe ?",
    yesNextId: 'ensemble_classifiers', // Complexe
    noNextId: 'linear_svc', // Simple
  },
  ensemble_classifiers: {
    id: 'ensemble_classifiers',
    question: "Solution : Méthodes d'Ensemble",
    endResult: "Random Forest / XGBoost",
    explanation: "La référence pour les données tabulaires complexes. Ces modèles combinent plusieurs arbres de décision pour une précision maximale."
  },
  linear_svc: {
    id: 'linear_svc',
    question: "Solution : Classifieur Linéaire",
    endResult: "Linear SVC / Logistic Regression",
    explanation: "Suffisant si la frontière entre les catégories est simple (une ligne droite suffit à séparer les groupes)."
  },

  // Classification Non-Structurée (Image/Texte)
  is_image_check: {
    id: 'is_image_check',
    question: "Type de Média : S'agit-il d'analyser des IMAGES (Vision par ordinateur) ?",
    stepLabel: "Image ?",
    yesNextId: 'image_algo', // Oui -> Images
    noNextId: 'text_algo', // Non -> On suppose Texte (dans ce jeu simplifié)
  },
  image_algo: {
    id: 'image_algo',
    question: "Solution : Deep Learning (Vision)",
    endResult: "CNN / Vision Transformer",
    explanation: "Pour 'voir' dans une image (pixels), il faut des Réseaux de Neurones Convolutifs (CNN) capables de détecter des formes."
  },
  text_algo: {
    id: 'text_algo',
    question: "Solution : Classification de Texte",
    endResult: "Naive Bayes / BERT",
    explanation: "Pour classer du texte (Spam/Pas Spam, Juridique), on utilise du NLP (Naive Bayes ou Transformers)."
  },

  // --- BRANCHE CLUSTERING (Non-Supervisé) ---
  clustering_check: {
    id: 'clustering_check',
    question: "Objectif : Cherchez-vous à grouper automatiquement des données similaires (Segmentation) ?",
    stepLabel: "Segmentation ?",
    yesNextId: 'known_categories',
    noNextId: 'dim_reduction',
  },
  known_categories: {
    id: 'known_categories',
    question: "Contrainte Métier : Savez-vous à l'avance COMBIEN de groupes vous voulez obtenir (ex: 'Je veux 3 personas') ?",
    stepLabel: "Nombre de Groupes Connu ?",
    yesNextId: 'kmeans', // Oui, K est connu
    noNextId: 'meanshift', // Non, K est inconnu
  },
  kmeans: {
    id: 'kmeans',
    question: "Solution : Segmentation K-Means",
    endResult: "K-Means",
    explanation: "Vous imposez le nombre de groupes (ex: 'Fais-moi 3 groupes de clients'). Rapide et efficace."
  },
  meanshift: {
    id: 'meanshift',
    question: "Solution : Découverte de Clusters",
    endResult: "MeanShift / DBSCAN",
    explanation: "L'algorithme trouve seul le nombre naturel de groupes. Utile pour découvrir des anomalies ou des niches inattendues."
  },
  dim_reduction: {
    id: 'dim_reduction',
    question: "Solution : Réduction de Dimension",
    endResult: "PCA",
    explanation: "Sert à simplifier des tableaux immenses pour pouvoir les visualiser sur un graphique 2D/3D."
  }
};

export const SCENARIOS: Scenario[] = [
  // 1. CAS DU COURS (PDF)
  {
    id: 'energy_optimization',
    title: "Cas 1 (Tutoriel) : Optimisation Énergétique",
    context: "Secteur : Énergie.\nDonnées : Historique conso (MW) + Météo + Calendrier sur 5 ans.\nBesoin : Anticiper la courbe de charge à 48h.",
    dataProfile: {
      samples: "Historique Riche",
      type: 'TIME_SERIES',
      structure: 'TIME_SERIES'
    },
    goal: "Prédire la consommation future (Quantité temporelle).",
    validEndNodeIds: ['time_series_algo'],
    correctPathParams: ['samples_check', 'gen_ai_check', 'supervision_check', 'prediction_type_check', 'time_series_check', 'time_series_algo'],
    correctPathLabel: "Données Suffisantes -> Pas de Création -> Cible Connue -> PAS une Catégorie (Quantité) -> Temporel (Série).",
    solutionAlgorithm: "Time Series (SARIMA / Prophet)",
    explanation: "C'est une Série Temporelle. L'ordre des données est vital (Saisonnalité). Une régression simple échouerait à capter les cycles."
  },

  // 2. CAS GEN AI
  {
    id: 'complaints_summary',
    title: "Cas 2 : Synthèse de Plaintes",
    context: "Secteur : Service Client.\nDonnées : 500 emails texte brut.\nBesoin : Générer un résumé court pour chaque email.",
    dataProfile: {
      samples: "Flux continu",
      type: 'TEXT',
      structure: 'UNSTRUCTURED'
    },
    goal: "Rédiger un résumé.",
    validEndNodeIds: ['use_gen_ai'],
    correctPathParams: ['samples_check', 'gen_ai_check', 'use_gen_ai'],
    correctPathLabel: "Données Suffisantes -> Besoin de CRÉER du contenu (Résumé) -> GenAI.",
    solutionAlgorithm: "GenAI (LLM)",
    explanation: "Le ML classique ne sait pas rédiger. Pour comprendre et synthétiser du langage naturel, il faut une IA Générative (LLM)."
  },

  // 3. CLASSIFICATION TEXTE
  {
    id: 'legal_sorting',
    title: "Cas 3 : Tri de Courrier Entrant",
    context: "Secteur : Administratif.\nDonnées : Scans OCR.\nBesoin : Ranger les docs dans les dossiers 'Facture', 'Contrat' ou 'Réclamation'.",
    dataProfile: {
      samples: "20k docs",
      type: 'TEXT',
      structure: 'UNSTRUCTURED'
    },
    goal: "Classer le document (Étiquette).",
    validEndNodeIds: ['text_algo'],
    correctPathParams: ['samples_check', 'gen_ai_check', 'supervision_check', 'prediction_type_check', 'data_struct_check', 'is_image_check', 'text_algo'],
    correctPathLabel: "Données OK -> Pas Création -> Cible Connue -> Catégorie -> Pas Structuré -> Pas Image (Texte).",
    solutionAlgorithm: "Naive Bayes / BERT",
    explanation: "On cherche une catégorie unique existante. C'est de la Classification de Texte (NLP), pas de la génération."
  },

  // 4. RÉGRESSION SIMPLE
  {
    id: 'real_estate',
    title: "Cas 4 : Estimation Immobilière",
    context: "Secteur : Immobilier.\nDonnées : Excel (Surface, Quartier, Pièces, Prix vente).\nBesoin : Estimer le prix conseillé.",
    dataProfile: {
      samples: "5k lignes",
      type: 'LABELLED',
      structure: 'STRUCTURED'
    },
    goal: "Prédire un Prix (Montant).",
    validEndNodeIds: ['lasso_elastic'],
    correctPathParams: ['samples_check', 'gen_ai_check', 'supervision_check', 'prediction_type_check', 'time_series_check', 'standard_regression_check', 'lasso_elastic'],
    correctPathLabel: "Données OK -> Pas Création -> Cible Connue -> PAS Catégorie (Quantité) -> Pas Temporel -> Facteurs Simples.",
    solutionAlgorithm: "Lasso / ElasticNet",
    explanation: "On prédit un nombre continu (Prix) à partir de critères fixes. C'est une Régression Supervisée."
  },

  // 5. CLUSTERING K-MEANS
  {
    id: 'marketing_personas',
    title: "Cas 5 : Découverte de Clientèle",
    context: "Secteur : E-commerce.\nDonnées : Logs navigation.\nBesoin : Le marketing veut 4 groupes de clients types.",
    dataProfile: {
      samples: "100k visites",
      type: 'UNLABELLED',
      structure: 'STRUCTURED'
    },
    goal: "Grouper les comportements.",
    validEndNodeIds: ['kmeans'],
    correctPathParams: ['samples_check', 'gen_ai_check', 'supervision_check', 'clustering_check', 'known_categories', 'kmeans'],
    correctPathLabel: "Données OK -> Pas Création -> Pas de Cible (Inconnue) -> Grouper -> Nombre connu (4).",
    solutionAlgorithm: "K-Means",
    explanation: "On explore (Non-supervisé). Le nombre de groupes est imposé par le métier -> K-Means."
  },

  // 6. CLASSIFICATION COMPLEXE (CHURN)
  {
    id: 'churn_prediction',
    title: "Cas 6 : Rétention Client (Churn)",
    context: "Secteur : Télécom.\nDonnées : CRM complet.\nBesoin : Identifier qui va résilier (Oui/Non) le mois prochain.",
    dataProfile: {
      samples: "1M clients",
      type: 'LABELLED',
      structure: 'STRUCTURED'
    },
    goal: "Classer : Départ vs Reste.",
    validEndNodeIds: ['ensemble_classifiers'],
    correctPathParams: ['samples_check', 'gen_ai_check', 'supervision_check', 'prediction_type_check', 'data_struct_check', 'tabular_complexity_check', 'ensemble_classifiers'],
    correctPathLabel: "Données OK -> Pas Création -> Cible Connue -> Catégorie -> Structuré -> Complexe.",
    solutionAlgorithm: "Random Forest / XGBoost",
    explanation: "Données tabulaires riches et comportement complexe : Les méthodes d'Ensemble (XGBoost) sont les meilleures ici."
  },

  // 7. VISION PAR ORDINATEUR
  {
    id: 'quality_control',
    title: "Cas 7 : Contrôle Qualité Usine",
    context: "Secteur : Industrie.\nDonnées : Photos de pièces.\nBesoin : Détecter pièces défectueuses.",
    dataProfile: {
      samples: "50k images",
      type: 'IMAGES',
      structure: 'UNSTRUCTURED'
    },
    goal: "Classer : Bon vs Mauvais.",
    validEndNodeIds: ['image_algo'],
    correctPathParams: ['samples_check', 'gen_ai_check', 'supervision_check', 'prediction_type_check', 'data_struct_check', 'is_image_check', 'image_algo'],
    correctPathLabel: "Données OK -> Pas Création -> Cible Connue -> Catégorie -> Pas Structuré -> Image.",
    solutionAlgorithm: "CNN / Vision Transformer",
    explanation: "Pour analyser des pixels (Image), seul le Deep Learning (CNN) fonctionne efficacement."
  },

  // 8. FRAUDE (COMPLEXE)
  {
    id: 'fraud_detection',
    title: "Cas 8 : Fraude Bancaire",
    context: "Secteur : Banque.\nDonnées : Transactions.\nBesoin : Bloquer les fraudes (0.01% du volume).",
    dataProfile: {
      samples: "Millions",
      type: 'LABELLED',
      structure: 'STRUCTURED'
    },
    goal: "Classer : Fraude vs Légitime.",
    validEndNodeIds: ['ensemble_classifiers'],
    correctPathParams: ['samples_check', 'gen_ai_check', 'supervision_check', 'prediction_type_check', 'data_struct_check', 'tabular_complexity_check', 'ensemble_classifiers'],
    correctPathLabel: "Données OK -> Pas Création -> Cible Connue -> Catégorie -> Structuré -> Complexe.",
    solutionAlgorithm: "XGBoost (Boosting)",
    explanation: "Classification binaire sur données structurées. Le déséquilibre des classes et la complexité demandent du Gradient Boosting."
  }
];