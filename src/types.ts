export interface RCA {
  rootCause: string;
  chain: string[];
  explanation: string;
}

export interface DiagnosticIssue {
  issue: string;
  probability: string;
  explanation: string;
  steps: string[];
  rca: RCA;
}

export interface DiagnosticResult {
  possibleIssues: DiagnosticIssue[];
  isMajor: boolean;
}

export interface Clarification {
  question: string;
  options?: string[];
  reason: string;
}

export interface ChatResponse {
  type: 'clarification' | 'diagnosis';
  clarification?: Clarification;
  diagnosis?: DiagnosticResult;
}

export interface Message {
  role: 'user' | 'assistant';
  content: string;
  data?: ChatResponse;
}

export interface CommonIssue {
  title: string;
  symptoms: string;
  fix: string;
}
