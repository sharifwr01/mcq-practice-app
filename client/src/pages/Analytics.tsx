import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { APP_TITLE } from "@/const";
import { trpc } from "@/lib/trpc";
import { BookOpen, TrendingUp, Target, Clock, Award, BarChart3 } from "lucide-react";
import { Link } from "wouter";

export default function Analytics() {
  const { user, isAuthenticated } = useAuth();

  const overallStatsQuery = trpc.analytics.getOverallStats.useQuery(undefined, {
    enabled: isAuthenticated,
  });

  const categoryStatsQuery = trpc.analytics.getStatsByCategory.useQuery(undefined, {
    enabled: isAuthenticated,
  });

  const difficultyStatsQuery = trpc.analytics.getStatsByDifficulty.useQuery(undefined, {
    enabled: isAuthenticated,
  });

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Card className="max-w-md bg-card border-border">
          <CardHeader>
            <CardTitle className="text-card-foreground">Login Required</CardTitle>
            <CardDescription className="text-muted-foreground">
              Please login to view analytics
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

  if (overallStatsQuery.isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  const stats = overallStatsQuery.data;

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
          <div className="flex items-center gap-3">
            <span className="text-sm text-muted-foreground">
              {user?.name || user?.email}
            </span>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-12">
        <div className="max-w-6xl mx-auto">
          <div className="mb-8">
            <h2 className="text-3xl font-bold mb-2 text-foreground">Performance Analytics</h2>
            <p className="text-muted-foreground">
              Track your progress and identify areas for improvement
            </p>
          </div>

          {/* Overall Stats */}
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            <Card className="bg-card border-border">
              <CardHeader className="pb-3">
                <CardDescription className="text-muted-foreground">Total Sessions</CardDescription>
                <CardTitle className="text-3xl text-card-foreground">
                  {stats?.totalSessions || 0}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <BarChart3 className="h-4 w-4" />
                  <span>Practice sessions</span>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-card border-border">
              <CardHeader className="pb-3">
                <CardDescription className="text-muted-foreground">Total Questions</CardDescription>
                <CardTitle className="text-3xl text-card-foreground">
                  {stats?.totalQuestions || 0}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Target className="h-4 w-4" />
                  <span>Questions attempted</span>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-card border-border">
              <CardHeader className="pb-3">
                <CardDescription className="text-muted-foreground">Overall Accuracy</CardDescription>
                <CardTitle className="text-3xl text-primary">
                  {stats?.accuracy ? stats.accuracy.toFixed(1) : 0}%
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Award className="h-4 w-4" />
                  <span>Success rate</span>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-card border-border">
              <CardHeader className="pb-3">
                <CardDescription className="text-muted-foreground">Avg. Time/Question</CardDescription>
                <CardTitle className="text-3xl text-card-foreground">
                  {stats?.averageTimePerQuestion ? stats.averageTimePerQuestion.toFixed(1) : 0}s
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Clock className="h-4 w-4" />
                  <span>Average time</span>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Performance Breakdown */}
          <div className="grid md:grid-cols-2 gap-6 mb-8">
            {/* Correct vs Wrong */}
            <Card className="bg-card border-border">
              <CardHeader>
                <CardTitle className="text-card-foreground">Answer Distribution</CardTitle>
                <CardDescription className="text-muted-foreground">
                  Breakdown of correct and wrong answers
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-4 h-4 bg-green-500 rounded"></div>
                      <span className="text-card-foreground">Correct Answers</span>
                    </div>
                    <span className="font-semibold text-card-foreground">{stats?.correctAnswers || 0}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-4 h-4 bg-red-500 rounded"></div>
                      <span className="text-card-foreground">Wrong Answers</span>
                    </div>
                    <span className="font-semibold text-card-foreground">{stats?.wrongAnswers || 0}</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Recent Activity */}
            <Card className="bg-card border-border">
              <CardHeader>
                <CardTitle className="text-card-foreground">Performance Insights</CardTitle>
                <CardDescription className="text-muted-foreground">
                  Key metrics and recommendations
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-start gap-3">
                    <TrendingUp className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="text-sm font-medium text-card-foreground">
                        {stats && stats.accuracy >= 80 
                          ? "Excellent performance! Keep it up!"
                          : stats && stats.accuracy >= 60
                          ? "Good progress! Practice more to improve."
                          : "Keep practicing to improve your accuracy."}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Target className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="text-sm font-medium text-card-foreground">
                        {stats && stats.totalSessions > 10
                          ? "You're a dedicated learner!"
                          : "Complete more sessions to track better insights."}
                      </p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Performance by Difficulty */}
          {difficultyStatsQuery.data && difficultyStatsQuery.data.length > 0 && (
            <Card className="mb-8 bg-card border-border">
              <CardHeader>
                <CardTitle className="text-card-foreground">Performance by Difficulty</CardTitle>
                <CardDescription className="text-muted-foreground">
                  Your accuracy across different difficulty levels
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {difficultyStatsQuery.data.map((stat) => (
                    <div key={stat.difficulty} className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium capitalize text-card-foreground">
                          {stat.difficulty || "All"}
                        </span>
                        <span className="text-sm text-muted-foreground">
                          {stat.accuracy.toFixed(1)}% ({stat.correctAnswers}/{stat.totalQuestions})
                        </span>
                      </div>
                      <div className="w-full bg-secondary rounded-full h-2">
                        <div
                          className="bg-primary h-2 rounded-full transition-all"
                          style={{ width: `${stat.accuracy}%` }}
                        ></div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Performance by Category */}
          {categoryStatsQuery.data && categoryStatsQuery.data.length > 0 && (
            <Card className="bg-card border-border">
              <CardHeader>
                <CardTitle className="text-card-foreground">Performance by Category</CardTitle>
                <CardDescription className="text-muted-foreground">
                  Your accuracy across different categories
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {categoryStatsQuery.data.map((stat) => (
                    <div key={stat.categoryId} className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium text-card-foreground">
                          Category #{stat.categoryId || "All"}
                        </span>
                        <span className="text-sm text-muted-foreground">
                          {stat.accuracy.toFixed(1)}% ({stat.correctAnswers}/{stat.totalQuestions})
                        </span>
                      </div>
                      <div className="w-full bg-secondary rounded-full h-2">
                        <div
                          className="bg-primary h-2 rounded-full transition-all"
                          style={{ width: `${stat.accuracy}%` }}
                        ></div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Empty State */}
          {stats?.totalSessions === 0 && (
            <Card className="bg-card border-border">
              <CardContent className="py-12 text-center">
                <BarChart3 className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-xl font-semibold mb-2 text-card-foreground">No Data Yet</h3>
                <p className="text-muted-foreground mb-6">
                  Start practicing to see your performance analytics
                </p>
                <Link href="/practice">
                  <Button className="bg-primary text-primary-foreground hover:bg-primary/90">
                    Start Practicing
                  </Button>
                </Link>
              </CardContent>
            </Card>
          )}
        </div>
      </main>
    </div>
  );
}
