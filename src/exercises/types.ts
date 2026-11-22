
export interface NumericExercise {
  id: string;
  title: string;
  question: string;
  correctAnswer: number;
  tolerance?: number;
  successFeedback: string;
  generalHint: string;
  mistakes?: {
    answer: number;
    feedback: string;
  }[];
}


export interface MultipleChoiceOption {
  id: string;
  text: string;
  feedback: string;
}

export interface MultipleChoiceExercise {
  id: string;
  title: string;
  question: string;
  options: MultipleChoiceOption[];
  correctOptionId: string;
}
