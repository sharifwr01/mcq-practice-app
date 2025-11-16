import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { APP_TITLE } from "@/const";
import { trpc } from "@/lib/trpc";
import { BookOpen, Plus, Trash2, Edit, Upload, Loader2 } from "lucide-react";
import { useState } from "react";
import { Link } from "wouter";
import { toast } from "sonner";

export default function AdminDashboard() {
  const { user, isAuthenticated } = useAuth();
  const [isAddQuestionOpen, setIsAddQuestionOpen] = useState(false);
  const [isAddCategoryOpen, setIsAddCategoryOpen] = useState(false);
  const [isImportOpen, setIsImportOpen] = useState(false);
  const [jsonInput, setJsonInput] = useState("");

  const utils = trpc.useUtils();

  // Queries
  const questionsQuery = trpc.questions.list.useQuery();
  const categoriesQuery = trpc.categories.list.useQuery();

  // Mutations
  const createQuestionMutation = trpc.questions.create.useMutation({
    onSuccess: () => {
      toast.success("Question created successfully");
      utils.questions.list.invalidate();
      setIsAddQuestionOpen(false);
    },
    onError: (error) => {
      toast.error(error.message || "Failed to create question");
    },
  });

  const deleteQuestionMutation = trpc.questions.delete.useMutation({
    onSuccess: () => {
      toast.success("Question deleted successfully");
      utils.questions.list.invalidate();
    },
    onError: (error) => {
      toast.error(error.message || "Failed to delete question");
    },
  });

  const createCategoryMutation = trpc.categories.create.useMutation({
    onSuccess: () => {
      toast.success("Category created successfully");
      utils.categories.list.invalidate();
      setIsAddCategoryOpen(false);
    },
    onError: (error) => {
      toast.error(error.message || "Failed to create category");
    },
  });

  const deleteCategoryMutation = trpc.categories.delete.useMutation({
    onSuccess: () => {
      toast.success("Category deleted successfully");
      utils.categories.list.invalidate();
    },
    onError: (error) => {
      toast.error(error.message || "Failed to delete category");
    },
  });

  const bulkCreateMutation = trpc.questions.bulkCreate.useMutation({
    onSuccess: () => {
      toast.success("Questions imported successfully");
      utils.questions.list.invalidate();
      setIsImportOpen(false);
      setJsonInput("");
    },
    onError: (error) => {
      toast.error(error.message || "Failed to import questions");
    },
  });

  const handleImportJson = () => {
    try {
      const data = JSON.parse(jsonInput);
      
      // Validate JSON structure
      if (!Array.isArray(data)) {
        toast.error("JSON must be an array of questions");
        return;
      }

      // Transform and validate each question
      const questions = data.map((item: any) => ({
        question: item.question,
        optionA: item.optionA || item.options?.[0],
        optionB: item.optionB || item.options?.[1],
        optionC: item.optionC || item.options?.[2],
        optionD: item.optionD || item.options?.[3],
        correctAnswer: item.correctAnswer,
        difficulty: item.difficulty || "medium",
        categoryId: item.categoryId,
        explanation: item.explanation,
        timeLimit: item.timeLimit || 60,
      }));

      bulkCreateMutation.mutate({ questions });
    } catch (error) {
      toast.error("Invalid JSON format");
    }
  };

  if (!isAuthenticated || user?.role !== "admin") {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Card className="max-w-md bg-card border-border">
          <CardHeader>
            <CardTitle className="text-card-foreground">Access Denied</CardTitle>
            <CardDescription className="text-muted-foreground">
              Admin access required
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
              {user?.name || user?.email} (Admin)
            </span>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        <div className="mb-6">
          <h2 className="text-3xl font-bold mb-2 text-foreground">Admin Dashboard</h2>
          <p className="text-muted-foreground">
            Manage questions, categories, and settings
          </p>
        </div>

        <Tabs defaultValue="questions" className="space-y-6">
          <TabsList className="bg-muted">
            <TabsTrigger value="questions">Questions</TabsTrigger>
            <TabsTrigger value="categories">Categories</TabsTrigger>
            <TabsTrigger value="import">Import JSON</TabsTrigger>
          </TabsList>

          {/* Questions Tab */}
          <TabsContent value="questions" className="space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="text-xl font-semibold text-foreground">
                All Questions ({questionsQuery.data?.length || 0})
              </h3>
              <Dialog open={isAddQuestionOpen} onOpenChange={setIsAddQuestionOpen}>
                <DialogTrigger asChild>
                  <Button className="bg-primary text-primary-foreground hover:bg-primary/90">
                    <Plus className="mr-2 h-4 w-4" />
                    Add Question
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl bg-popover text-popover-foreground border-border">
                  <DialogHeader>
                    <DialogTitle className="text-popover-foreground">Add New Question</DialogTitle>
                    <DialogDescription className="text-muted-foreground">
                      Create a new MCQ question
                    </DialogDescription>
                  </DialogHeader>
                  <QuestionForm
                    onSubmit={(data) => createQuestionMutation.mutate(data)}
                    isLoading={createQuestionMutation.isPending}
                    categories={categoriesQuery.data || []}
                  />
                </DialogContent>
              </Dialog>
            </div>

            <div className="grid gap-4">
              {questionsQuery.isLoading ? (
                <div className="flex items-center justify-center py-12">
                  <Loader2 className="h-8 w-8 animate-spin text-primary" />
                </div>
              ) : questionsQuery.data && questionsQuery.data.length > 0 ? (
                questionsQuery.data.map((question) => (
                  <Card key={question.id} className="bg-card border-border">
                    <CardHeader>
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <CardTitle className="text-lg text-card-foreground">{question.question}</CardTitle>
                          <CardDescription className="text-muted-foreground mt-2">
                            <span className="inline-block px-2 py-1 rounded text-xs bg-secondary text-secondary-foreground mr-2">
                              {question.difficulty}
                            </span>
                            <span className="text-xs">
                              Correct Answer: {question.correctAnswer}
                            </span>
                          </CardDescription>
                        </div>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => deleteQuestionMutation.mutate({ id: question.id })}
                          disabled={deleteQuestionMutation.isPending}
                        >
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                      </div>
                    </CardHeader>
                  </Card>
                ))
              ) : (
                <Card className="bg-card border-border">
                  <CardContent className="py-12 text-center">
                    <p className="text-muted-foreground">No questions yet. Add your first question!</p>
                  </CardContent>
                </Card>
              )}
            </div>
          </TabsContent>

          {/* Categories Tab */}
          <TabsContent value="categories" className="space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="text-xl font-semibold text-foreground">
                All Categories ({categoriesQuery.data?.length || 0})
              </h3>
              <Dialog open={isAddCategoryOpen} onOpenChange={setIsAddCategoryOpen}>
                <DialogTrigger asChild>
                  <Button className="bg-primary text-primary-foreground hover:bg-primary/90">
                    <Plus className="mr-2 h-4 w-4" />
                    Add Category
                  </Button>
                </DialogTrigger>
                <DialogContent className="bg-popover text-popover-foreground border-border">
                  <DialogHeader>
                    <DialogTitle className="text-popover-foreground">Add New Category</DialogTitle>
                    <DialogDescription className="text-muted-foreground">
                      Create a new question category
                    </DialogDescription>
                  </DialogHeader>
                  <CategoryForm
                    onSubmit={(data) => createCategoryMutation.mutate(data)}
                    isLoading={createCategoryMutation.isPending}
                  />
                </DialogContent>
              </Dialog>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {categoriesQuery.isLoading ? (
                <div className="col-span-full flex items-center justify-center py-12">
                  <Loader2 className="h-8 w-8 animate-spin text-primary" />
                </div>
              ) : categoriesQuery.data && categoriesQuery.data.length > 0 ? (
                categoriesQuery.data.map((category) => (
                  <Card key={category.id} className="bg-card border-border">
                    <CardHeader>
                      <div className="flex items-start justify-between">
                        <div>
                          <CardTitle className="text-card-foreground">{category.name}</CardTitle>
                          {category.description && (
                            <CardDescription className="text-muted-foreground mt-2">
                              {category.description}
                            </CardDescription>
                          )}
                        </div>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => deleteCategoryMutation.mutate({ id: category.id })}
                          disabled={deleteCategoryMutation.isPending}
                        >
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                      </div>
                    </CardHeader>
                  </Card>
                ))
              ) : (
                <Card className="col-span-full bg-card border-border">
                  <CardContent className="py-12 text-center">
                    <p className="text-muted-foreground">No categories yet. Add your first category!</p>
                  </CardContent>
                </Card>
              )}
            </div>
          </TabsContent>

          {/* Import JSON Tab */}
          <TabsContent value="import" className="space-y-4">
            <Card className="bg-card border-border">
              <CardHeader>
                <CardTitle className="text-card-foreground">Import Questions from JSON</CardTitle>
                <CardDescription className="text-muted-foreground">
                  Upload a JSON file with questions to bulk import
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label className="text-card-foreground">JSON Data</Label>
                  <Textarea
                    value={jsonInput}
                    onChange={(e) => setJsonInput(e.target.value)}
                    placeholder='[{"question": "...", "optionA": "...", "optionB": "...", "optionC": "...", "optionD": "...", "correctAnswer": "A", "difficulty": "easy"}]'
                    className="min-h-[300px] font-mono text-sm bg-background text-foreground border-border"
                  />
                </div>
                <Button
                  onClick={handleImportJson}
                  disabled={!jsonInput || bulkCreateMutation.isPending}
                  className="bg-primary text-primary-foreground hover:bg-primary/90"
                >
                  {bulkCreateMutation.isPending ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Importing...
                    </>
                  ) : (
                    <>
                      <Upload className="mr-2 h-4 w-4" />
                      Import Questions
                    </>
                  )}
                </Button>
                
                <div className="mt-6 p-4 bg-muted rounded-lg">
                  <h4 className="font-semibold mb-2 text-card-foreground">JSON Format Example:</h4>
                  <pre className="text-xs bg-background p-3 rounded overflow-x-auto text-foreground">
{`[
  {
    "question": "What is 2 + 2?",
    "optionA": "3",
    "optionB": "4",
    "optionC": "5",
    "optionD": "6",
    "correctAnswer": "B",
    "difficulty": "easy",
    "categoryId": 1,
    "explanation": "Basic addition",
    "timeLimit": 30
  }
]`}
                  </pre>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}

// Question Form Component
function QuestionForm({ 
  onSubmit, 
  isLoading, 
  categories 
}: { 
  onSubmit: (data: any) => void; 
  isLoading: boolean;
  categories: any[];
}) {
  const [formData, setFormData] = useState({
    question: "",
    optionA: "",
    optionB: "",
    optionC: "",
    optionD: "",
    correctAnswer: "A" as "A" | "B" | "C" | "D",
    difficulty: "medium" as "easy" | "medium" | "hard",
    categoryId: undefined as number | undefined,
    explanation: "",
    timeLimit: 60,
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label className="text-popover-foreground">Question</Label>
        <Textarea
          value={formData.question}
          onChange={(e) => setFormData({ ...formData, question: e.target.value })}
          required
          className="bg-background text-foreground border-border"
        />
      </div>

      {["A", "B", "C", "D"].map((option) => (
        <div key={option} className="space-y-2">
          <Label className="text-popover-foreground">Option {option}</Label>
          <Input
            value={formData[`option${option}` as keyof typeof formData] as string}
            onChange={(e) => setFormData({ ...formData, [`option${option}`]: e.target.value })}
            required
            className="bg-background text-foreground border-border"
          />
        </div>
      ))}

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label className="text-popover-foreground">Correct Answer</Label>
          <Select
            value={formData.correctAnswer}
            onValueChange={(value) => setFormData({ ...formData, correctAnswer: value as any })}
          >
            <SelectTrigger className="bg-background text-foreground border-border">
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="bg-popover text-popover-foreground border-border">
              <SelectItem value="A">A</SelectItem>
              <SelectItem value="B">B</SelectItem>
              <SelectItem value="C">C</SelectItem>
              <SelectItem value="D">D</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label className="text-popover-foreground">Difficulty</Label>
          <Select
            value={formData.difficulty}
            onValueChange={(value) => setFormData({ ...formData, difficulty: value as any })}
          >
            <SelectTrigger className="bg-background text-foreground border-border">
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="bg-popover text-popover-foreground border-border">
              <SelectItem value="easy">Easy</SelectItem>
              <SelectItem value="medium">Medium</SelectItem>
              <SelectItem value="hard">Hard</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label className="text-popover-foreground">Category (Optional)</Label>
          <Select
            value={formData.categoryId?.toString() || "none"}
            onValueChange={(value) => setFormData({ ...formData, categoryId: value === "none" ? undefined : parseInt(value) })}
          >
            <SelectTrigger className="bg-background text-foreground border-border">
              <SelectValue placeholder="Select category" />
            </SelectTrigger>
            <SelectContent className="bg-popover text-popover-foreground border-border">
              <SelectItem value="none">None</SelectItem>
              {categories.map((cat) => (
                <SelectItem key={cat.id} value={cat.id.toString()}>
                  {cat.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label className="text-popover-foreground">Time Limit (seconds)</Label>
          <Input
            type="number"
            value={formData.timeLimit}
            onChange={(e) => setFormData({ ...formData, timeLimit: parseInt(e.target.value) })}
            min={10}
            required
            className="bg-background text-foreground border-border"
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label className="text-popover-foreground">Explanation (Optional)</Label>
        <Textarea
          value={formData.explanation}
          onChange={(e) => setFormData({ ...formData, explanation: e.target.value })}
          className="bg-background text-foreground border-border"
        />
      </div>

      <Button type="submit" disabled={isLoading} className="w-full bg-primary text-primary-foreground hover:bg-primary/90">
        {isLoading ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            Creating...
          </>
        ) : (
          "Create Question"
        )}
      </Button>
    </form>
  );
}

// Category Form Component
function CategoryForm({ 
  onSubmit, 
  isLoading 
}: { 
  onSubmit: (data: any) => void; 
  isLoading: boolean;
}) {
  const [formData, setFormData] = useState({
    name: "",
    description: "",
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label className="text-popover-foreground">Category Name</Label>
        <Input
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          required
          className="bg-background text-foreground border-border"
        />
      </div>

      <div className="space-y-2">
        <Label className="text-popover-foreground">Description (Optional)</Label>
        <Textarea
          value={formData.description}
          onChange={(e) => setFormData({ ...formData, description: e.target.value })}
          className="bg-background text-foreground border-border"
        />
      </div>

      <Button type="submit" disabled={isLoading} className="w-full bg-primary text-primary-foreground hover:bg-primary/90">
        {isLoading ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            Creating...
          </>
        ) : (
          "Create Category"
        )}
      </Button>
    </form>
  );
}
