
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
