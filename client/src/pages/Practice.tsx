import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { APP_TITLE } from "@/const";
import { trpc } from "@/lib/trpc";
import { BookOpen, Loader2 } from "lucide-react";
import { useState } from "react";
import { Link, useLocation } from "wouter";
import { toast } from "sonner";

export default function Practice() {
  const { user, isAuthenticated } = useAuth();
  const [, setLocation] = useLocation();
  const [mode, setMode] = useState<"unlimited" | "limited">("limited");
  const [questionLimit, setQuestionLimit] = useState<number>(15);
  const [categoryId, setCategoryId] = useState<number | undefined>(undefined);
  const [difficulty, setDifficulty] = useState<"easy" | "medium" | "hard" | undefined>(undefined);

  const categoriesQuery = trpc.categories.list.useQuery();
  const startSessionMutation = trpc.practice.startSession.useMutation({
    onSuccess: (data) => {
      toast.success("Practice session started!");
      setLocation(`/practice/${data.sessionId}`);
    },
    onError: (error) => {
      toast.error(error.message || "Failed to start practice session");
    },
  });

  const handleStartPractice = () => {
    if (!isAuthenticated) {
      toast.error("Please login to start practicing");
      return;
    }

    startSessionMutation.mutate({
      mode,
      questionLimit: mode === "limited" ? questionLimit : undefined,
      categoryId,
      difficulty,
    });
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Card className="max-w-md bg-card border-border">
          <CardHeader>
            <CardTitle className="text-card-foreground">Login Required</CardTitle>
            <CardDescription className="text-muted-foreground">
              Please login to start practicing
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
        <div className="max-w-2xl mx-auto">
          <h2 className="text-3xl font-bold mb-2 text-foreground">Start Practice Session</h2>
          <p className="text-muted-foreground mb-8">
            Configure your practice session and start learning
          </p>

          <Card className="bg-card border-border">
            <CardHeader>
              <CardTitle className="text-card-foreground">Practice Settings</CardTitle>
              <CardDescription className="text-muted-foreground">
                Choose your practice mode and filters
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Practice Mode */}
              <div className="space-y-3">
                <Label className="text-card-foreground">Practice Mode</Label>
                <RadioGroup value={mode} onValueChange={(value) => setMode(value as "unlimited" | "limited")}>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="unlimited" id="unlimited" />
                    <Label htmlFor="unlimited" className="cursor-pointer text-card-foreground">
                      Unlimited - Practice all available questions
                    </Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="limited" id="limited" />
                    <Label htmlFor="limited" className="cursor-pointer text-card-foreground">
                      Limited - Choose specific number of questions
                    </Label>
                  </div>
                </RadioGroup>
              </div>

              {/* Question Limit (only for limited mode) */}
              {mode === "limited" && (
                <div className="space-y-3">
                  <Label className="text-card-foreground">Number of Questions</Label>
                  <Select
                    value={questionLimit.toString()}
                    onValueChange={(value) => setQuestionLimit(parseInt(value))}
                  >
                    <SelectTrigger className="bg-background text-foreground border-border">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-popover text-popover-foreground border-border">
                      <SelectItem value="15">15 Questions</SelectItem>
                      <SelectItem value="30">30 Questions</SelectItem>
                      <SelectItem value="50">50 Questions</SelectItem>
                      <SelectItem value="100">100 Questions</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              )}

              {/* Category Filter */}
              <div className="space-y-3">
                <Label className="text-card-foreground">Category (Optional)</Label>
                <Select
                  value={categoryId?.toString() || "all"}
                  onValueChange={(value) => setCategoryId(value === "all" ? undefined : parseInt(value))}
                >
                  <SelectTrigger className="bg-background text-foreground border-border">
                    <SelectValue placeholder="All Categories" />
                  </SelectTrigger>
                  <SelectContent className="bg-popover text-popover-foreground border-border">
                    <SelectItem value="all">All Categories</SelectItem>
                    {categoriesQuery.data?.map((category) => (
                      <SelectItem key={category.id} value={category.id.toString()}>
                        {category.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Difficulty Filter */}
              <div className="space-y-3">
                <Label className="text-card-foreground">Difficulty (Optional)</Label>
                <Select
                  value={difficulty || "all"}
                  onValueChange={(value) => setDifficulty(value === "all" ? undefined : value as "easy" | "medium" | "hard")}
                >
                  <SelectTrigger className="bg-background text-foreground border-border">
                    <SelectValue placeholder="All Difficulties" />
                  </SelectTrigger>
                  <SelectContent className="bg-popover text-popover-foreground border-border">
                    <SelectItem value="all">All Difficulties</SelectItem>
                    <SelectItem value="easy">Easy</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="hard">Hard</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Start Button */}
              <Button
                onClick={handleStartPractice}
                disabled={startSessionMutation.isPending}
                className="w-full bg-primary text-primary-foreground hover:bg-primary/90"
                size="lg"
              >
                {startSessionMutation.isPending ? (
                  <>
                    <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                    Starting...
                  </>
                ) : (
                  "Start Practice"
                )}
              </Button>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
