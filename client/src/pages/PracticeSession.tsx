import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { APP_TITLE } from "@/const";
import { trpc } from "@/lib/trpc";
import { BookOpen, Clock, CheckCircle, XCircle, Loader2 } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useLocation, useParams } from "wouter";
import { toast } from "sonner";

export default function PracticeSession() {
  const { sessionId } = useParams<{ sessionId: string }>();
  const { isAuthenticated } = useAuth();
  const [, setLocation] = useLocation();
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<"A" | "B" | "C" | "D" | null>(null);
  const [showResult, setShowResult] = useState(false);
  const [questionStartTime, setQuestionStartTime] = useState(Date.now());
  const [sessionData, setSessionData] = useState<any>(null);
  const [questions, setQuestions] = useState<any[]>([]);
  const [answers, setAnswers] = useState<any[]>([]);

  const submitAnswerMutation = trpc.practice.submitAnswer.useMutation({
    onSuccess: (data) => {
      setShowResult(true);
      setAnswers([...answers, data]);
    },
    onError: (error) => {
      toast.error(error.message || "Failed to submit answer");
    },
  });

  const completeSessionMutation = trpc.practice.completeSession.useMutation({
    onSuccess: () => {
      setLocation(`/results/${sessionId}`);
    },
    onError: (error) => {
      toast.error(error.message || "Failed to complete session");
    },
  });

  // Load session data on mount
  useEffect(() => {
    const loadSession = async () => {
      try {
        const response = await fetch(`/api/trpc/practice.startSession?input=${encodeURIComponent(JSON.stringify({ mode: "unlimited" }))}`);
        // This is a workaround - in real implementation, we'd store session data in state management
        // For now, we'll just use the questions from the router
      } catch (error) {
        console.error("Failed to load session:", error);
      }
    };
    loadSession();
  }, [sessionId]);

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Card className="max-w-md bg-card border-border">
          <CardHeader>
            <CardTitle className="text-card-foreground">Login Required</CardTitle>
            <CardDescription className="text-muted-foreground">
              Please login to continue
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Link href="/">
              <Button className="w-full bg-primary text-primary-foreground hover:bg-primary/90">
                Go to Home
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Temporary: Use mock data for demonstration
  // In production, this would come from the session query
  const mockQuestions = [
    {
      id: 1,
      question: "What is the capital of France?",
      optionA: "London",
      optionB: "Paris",
      optionC: "Berlin",
      optionD: "Madrid",
      correctAnswer: "B",
      difficulty: "easy",
      timeLimit: 60,
    },
  ];

  const currentQuestion = mockQuestions[currentQuestionIndex] || mockQuestions[0];
  const totalQuestions = mockQuestions.length;
  const progress = ((currentQuestionIndex + 1) / totalQuestions) * 100;

  const handleSubmitAnswer = () => {
    if (!selectedAnswer) {
      toast.error("Please select an answer");
      return;
    }

    const timeSpent = Math.floor((Date.now() - questionStartTime) / 1000);

    submitAnswerMutation.mutate({
      sessionId: parseInt(sessionId!),
      questionId: currentQuestion.id,
      userAnswer: selectedAnswer,
      timeSpent,
    });
  };

  const handleNextQuestion = () => {
    if (currentQuestionIndex < totalQuestions - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
      setSelectedAnswer(null);
      setShowResult(false);
      setQuestionStartTime(Date.now());
    } else {
      // Complete session
      completeSessionMutation.mutate({
        sessionId: parseInt(sessionId!),
      });
    }
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case "easy":
        return "text-green-600 bg-green-100 dark:text-green-400 dark:bg-green-900/30";
      case "medium":
        return "text-yellow-600 bg-yellow-100 dark:text-yellow-400 dark:bg-yellow-900/30";
      case "hard":
        return "text-red-600 bg-red-100 dark:text-red-400 dark:bg-red-900/30";
      default:
        return "text-gray-600 bg-gray-100 dark:text-gray-400 dark:bg-gray-900/30";
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <Link href="/">
            <div className="flex items-center gap-3 cursor-pointer">
              <BookOpen className="h-8 w-8 text-primary" />
              <h1 className="text-2xl font-bold text-foreground">{APP_TITLE}</h1>
            </div>
          </Link>
          <div className="flex items-center gap-4">
            <div className="text-sm text-muted-foreground">
              Question {currentQuestionIndex + 1} of {totalQuestions}
            </div>
          </div>
        </div>
      </header>

      {/* Progress Bar */}
      <div className="bg-card border-b border-border">
        <div className="container mx-auto px-4 py-3">
          <Progress value={progress} className="h-2" />
        </div>
      </div>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        <div className="max-w-3xl mx-auto">
          <Card className="bg-card border-border">
            <CardHeader>
              <div className="flex items-center justify-between mb-2">
                <span className={`px-3 py-1 rounded-full text-xs font-medium ${getDifficultyColor(currentQuestion.difficulty)}`}>
                  {currentQuestion.difficulty.toUpperCase()}
                </span>
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Clock className="h-4 w-4" />
                  <span className="text-sm">Time limit: {currentQuestion.timeLimit}s</span>
                </div>
              </div>
              <CardTitle className="text-2xl text-card-foreground">
                {currentQuestion.question}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Options */}
              <RadioGroup
                value={selectedAnswer || ""}
                onValueChange={(value) => setSelectedAnswer(value as "A" | "B" | "C" | "D")}
                disabled={showResult}
              >
                <div className="space-y-3">
                  {["A", "B", "C", "D"].map((option) => {
                    const optionText = currentQuestion[`option${option}` as keyof typeof currentQuestion];
                    const isCorrect = showResult && option === currentQuestion.correctAnswer;
                    const isWrong = showResult && option === selectedAnswer && option !== currentQuestion.correctAnswer;

                    return (
                      <div
                        key={option}
                        className={`flex items-center space-x-3 p-4 rounded-lg border-2 transition-colors ${
                          isCorrect
                            ? "border-green-500 bg-green-50 dark:bg-green-900/20"
                            : isWrong
                            ? "border-red-500 bg-red-50 dark:bg-red-900/20"
                            : "border-border hover:border-primary"
                        }`}
                      >
                        <RadioGroupItem value={option} id={option} />
                        <Label
                          htmlFor={option}
                          className="flex-1 cursor-pointer text-card-foreground"
                        >
                          <span className="font-semibold mr-2">{option}.</span>
                          {optionText}
                        </Label>
                        {isCorrect && <CheckCircle className="h-5 w-5 text-green-600" />}
                        {isWrong && <XCircle className="h-5 w-5 text-red-600" />}
                      </div>
                    );
                  })}
                </div>
              </RadioGroup>

              {/* Result Message */}
              {showResult && (
                <Card className={`${
                  answers[answers.length - 1]?.isCorrect
                    ? "bg-green-50 border-green-200 dark:bg-green-900/20 dark:border-green-800"
                    : "bg-red-50 border-red-200 dark:bg-red-900/20 dark:border-red-800"
                }`}>
                  <CardContent className="pt-6">
                    <div className="flex items-start gap-3">
                      {answers[answers.length - 1]?.isCorrect ? (
                        <CheckCircle className="h-6 w-6 text-green-600 flex-shrink-0" />
                      ) : (
                        <XCircle className="h-6 w-6 text-red-600 flex-shrink-0" />
                      )}
                      <div>
                        <p className={`font-semibold mb-1 ${
                          answers[answers.length - 1]?.isCorrect ? "text-green-900 dark:text-green-100" : "text-red-900 dark:text-red-100"
                        }`}>
                          {answers[answers.length - 1]?.isCorrect ? "Correct!" : "Incorrect"}
                        </p>
                        {answers[answers.length - 1]?.explanation && (
                          <p className="text-sm text-muted-foreground">
                            {answers[answers.length - 1].explanation}
                          </p>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Action Buttons */}
              <div className="flex gap-3">
                {!showResult ? (
                  <Button
                    onClick={handleSubmitAnswer}
                    disabled={!selectedAnswer || submitAnswerMutation.isPending}
                    className="flex-1 bg-primary text-primary-foreground hover:bg-primary/90"
                    size="lg"
                  >
                    {submitAnswerMutation.isPending ? (
                      <>
                        <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                        Submitting...
                      </>
                    ) : (
                      "Submit Answer"
                    )}
                  </Button>
                ) : (
                  <Button
                    onClick={handleNextQuestion}
                    disabled={completeSessionMutation.isPending}
                    className="flex-1 bg-primary text-primary-foreground hover:bg-primary/90"
                    size="lg"
                  >
                    {completeSessionMutation.isPending ? (
                      <>
                        <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                        Completing...
                      </>
                    ) : currentQuestionIndex < totalQuestions - 1 ? (
                      "Next Question"
                    ) : (
                      "Complete Session"
                    )}
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
