export interface GuideFaq {
  question: string;
  answer: string;
}

export interface ToolGuide {
  h1: string;
  intro: string;
  whatItDoes: string;
  steps: string[];
  workedExample: {
    scenario: string;
    inputs: string;
    output: string;
    explanation: string;
  };
  methodHeading: string;
  methodDetail: string;
  formulaCode?: string;
  useCases: string[];
  limitsNote: string;
  commonMistakes: string[];
  privacyNote: string;
  faqs: GuideFaq[];
  nextStep: string;
}
