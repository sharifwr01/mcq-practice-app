import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { APP_TITLE } from "@/const";
import { trpc } from "@/lib/trpc";
import { BookOpen, Trophy, Target, Clock, TrendingUp, Home, RotateCcw } from "lucide-react";
import { Link, useParams } from "wouter";

export default function Results() {
  const { sessionId } = useParams<{ sessionId: string }>();
  const { isAuthenticated } = useAuth();

  const sessionQuery = trpc.practice.getSession.useQuery(
    { sessionId: parseInt(sessionId!) },
    { enabled: !!sessionId && isAuthenticated }
  );

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Card className="max-w-md bg-card border-border">
          <CardHeader>
            <CardTitle className="text-card-foreground">Login Required</CardTitle>
            <CardDescription className="text-muted-foreground">
              Please login to view results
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

  if (sessionQuery.isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  const session = sessionQuery.data;
  if (!session) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Card className="max-w-md bg-card border-border">
          <CardHeader>
            <CardTitle className="text-card-foreground">Session Not Found</CardTitle>
            <CardDescription className="text-muted-foreground">
              The practice session could not be found
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Link href="/practice">
              <Button className="w-full bg-primary text-primary-foreground hover:bg-primary/90">
                Start New Practice
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  const accuracy = session.totalQuestions > 0 
    ? ((session.correctAnswers / session.totalQuestions) * 100).toFixed(1)
    : 0;
  
  const avgTimePerQuestion = session.totalQuestions > 0
    ? (session.totalTimeSpent / session.totalQuestions).toFixed(1)
    : 0;

  const getAccuracyColor = (acc: number) => {
    if (acc >= 80) return "text-green-600 dark:text-green-400";
    if (acc >= 60) return "text-yellow-600 dark:text-yellow-400";
    return "text-red-600 dark:text-red-400";
  };

  const getPerformanceMessage = (acc: number) => {
    if (acc >= 90) return "Outstanding! 🎉";
    if (acc >= 80) return "Excellent work! 👏";
    if (acc >= 70) return "Good job! 👍";
    if (acc >= 60) return "Not bad! Keep practicing! 💪";
    return "Keep learning! You'll improve! 📚";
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
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-12">
        <div className="max-w-4xl mx-auto">
          {/* Header Section */}
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-20 h-20 bg-primary/10 rounded-full mb-4">
              <Trophy className="h-10 w-10 text-primary" />
            </div>
            <h2 className="text-3xl font-bold mb-2 text-foreground">
              Practice Session Complete!
            </h2>
            <p className="text-xl text-muted-foreground">
              {getPerformanceMessage(parseFloat(accuracy.toString()))}
            </p>
          </div>

          {/* Stats Grid */}
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            <Card className="bg-card border-border">
              <CardHeader className="pb-3">
                <CardDescription className="text-muted-foreground">Accuracy</CardDescription>
                <CardTitle className={`text-3xl ${getAccuracyColor(parseFloat(accuracy.toString()))}`}>
                  {accuracy}%
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Target className="h-4 w-4" />
                  <span>Overall score</span>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-card border-border">
              <CardHeader className="pb-3">
                <CardDescription className="text-muted-foreground">Correct Answers</CardDescription>
                <CardTitle className="text-3xl text-green-600 dark:text-green-400">
                  {session.correctAnswers}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <TrendingUp className="h-4 w-4" />
                  <span>Out of {session.totalQuestions}</span>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-card border-border">
              <CardHeader className="pb-3">
                <CardDescription className="text-muted-foreground">Wrong Answers</CardDescription>
                <CardTitle className="text-3xl text-red-600 dark:text-red-400">
                  {session.wrongAnswers}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Target className="h-4 w-4" />
                  <span>To improve on</span>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-card border-border">
              <CardHeader className="pb-3">
                <CardDescription className="text-muted-foreground">Avg. Time</CardDescription>
                <CardTitle className="text-3xl text-card-foreground">
                  {avgTimePerQuestion}s
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Clock className="h-4 w-4" />
                  <span>Per question</span>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Session Details */}
          <Card className="mb-8 bg-card border-border">
            <CardHeader>
              <CardTitle className="text-card-foreground">Session Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex justify-between py-2 border-b border-border">
                <span className="text-muted-foreground">Mode</span>
                <span className="font-medium text-card-foreground capitalize">{session.mode}</span>
              </div>
              {session.categoryId && (
                <div className="flex justify-between py-2 border-b border-border">
                  <span className="text-muted-foreground">Category</span>
                  <span className="font-medium text-card-foreground">Category #{session.categoryId}</span>
                </div>
              )}
              {session.difficulty && (
                <div className="flex justify-between py-2 border-b border-border">
                  <span className="text-muted-foreground">Difficulty</span>
                  <span className="font-medium text-card-foreground capitalize">{session.difficulty}</span>
                </div>
              )}
              <div className="flex justify-between py-2 border-b border-border">
                <span className="text-muted-foreground">Total Questions</span>
                <span className="font-medium text-card-foreground">{session.totalQuestions}</span>
              </div>
              <div className="flex justify-between py-2">
                <span className="text-muted-foreground">Total Time Spent</span>
                <span className="font-medium text-card-foreground">
                  {Math.floor(session.totalTimeSpent / 60)}m {session.totalTimeSpent % 60}s
                </span>
              </div>
            </CardContent>
          </Card>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-4">
            <Link href="/practice" className="flex-1">
              <Button className="w-full bg-primary text-primary-foreground hover:bg-primary/90" size="lg">
                <RotateCcw className="mr-2 h-5 w-5" />
                Practice Again
              </Button>
            </Link>
            <Link href="/analytics" className="flex-1">
              <Button variant="outline" className="w-full" size="lg">
                <TrendingUp className="mr-2 h-5 w-5" />
                View Analytics
              </Button>
            </Link>
            <Link href="/" className="flex-1">
              <Button variant="outline" className="w-full" size="lg">
                <Home className="mr-2 h-5 w-5" />
                Go Home
              </Button>
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
