export interface LeanCanvasData {
  identity: string;
  problem: string;
  solution: string;
  targetMarket: string;
  competition: string;
  revenueStreams: string;
  marketingActivities: string;
  expenses: string[];
  teamAndRoles: string;
  milestones: string;
  appName: string;
  viability: {
    marketDemand: number;
    feasibility: number;
    profitability: number;
    scalability: number;
    innovation: number;
  };
}

export enum LoadingState {
  IDLE = 'IDLE',
  ANALYZING = 'ANALYZING', // New: AI analyzing idea to generate questions
  QUESTIONING = 'QUESTIONING', // New: User answering questions
  GENERATING_PLAN = 'GENERATING_PLAN', // Renamed from GENERATING for clarity
  COMPLETE = 'COMPLETE',
  ERROR = 'ERROR'
}

export interface Question {
  id: number;
  text: string;
}