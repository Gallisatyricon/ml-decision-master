export type Difficulty = 'EASY' | 'MEDIUM' | 'HARD';

export type GameState = 'MENU' | 'PLAYING' | 'FEEDBACK' | 'GAME_OVER' | 'VICTORY';

export interface DecisionNode {
  id: string;
  question: string;
  stepLabel?: string; // Short label for breadcrumbs (ex: "GenAI?")
  yesNextId?: string;
  noNextId?: string;
  endResult?: string; // The display name of the solution
  explanation?: string;
}

export interface Scenario {
  id: string;
  title: string;
  context: string;
  dataProfile: {
    samples: string; 
    type: 'LABELLED' | 'UNLABELLED' | 'TEXT' | 'IMAGES' | 'TIME_SERIES';
    structure: 'STRUCTURED' | 'UNSTRUCTURED' | 'TIME_SERIES';
  };
  goal: string;
  
  // Validation logic
  validEndNodeIds: string[]; 
  correctPathParams: string[]; // List of Node IDs representing the ideal path for comparison
  
  correctPathLabel: string; // Human readable path for education
  solutionAlgorithm: string; // Display name
  explanation: string; // Educational content
}