# MCQ Practice App - Customization Guide

This guide provides detailed instructions on how to customize and extend the MCQ Practice App to meet your specific requirements. The application is designed with modularity in mind, making it easy to add new features and modify existing ones.

## Table of Contents

1. [Category System Customization](#category-system-customization)
2. [Timer System Configuration](#timer-system-configuration)
3. [Difficulty Level Management](#difficulty-level-management)
4. [Performance Analytics Enhancement](#performance-analytics-enhancement)
5. [Theme and Styling Customization](#theme-and-styling-customization)
6. [Adding New Question Fields](#adding-new-question-fields)
7. [Custom Practice Modes](#custom-practice-modes)
8. [API Extension](#api-extension)

---

## Category System Customization

The category system allows you to organize questions into different subjects or topics. The implementation is already complete, but you can extend it further.

### Current Implementation

Categories are stored in the `categories` table with the following fields:
- `id`: Unique identifier
- `name`: Category name
- `description`: Optional description
- `createdAt`: Creation timestamp
- `updatedAt`: Last update timestamp

### Adding Category Hierarchy

To create a hierarchical category system (parent-child relationships):

**Step 1: Update Database Schema**

Edit `drizzle/schema.ts` and add a parent reference:

```typescript
export const categories = mysqlTable("categories", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description"),
  parentId: int("parentId").references(() => categories.id), // Add this line
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});
```

**Step 2: Apply Migration**

```bash
pnpm db:push
```

**Step 3: Update Database Helpers**

Add a function in `server/db.ts` to get subcategories:

```typescript
export async function getSubcategories(parentId: number) {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(categories).where(eq(categories.parentId, parentId));
}
```

**Step 4: Update tRPC Router**

Add a new procedure in `server/routers.ts`:

```typescript
categories: router({
  // ... existing procedures
  getSubcategories: publicProcedure
    .input(z.object({ parentId: z.number() }))
    .query(async ({ input }) => {
      return await db.getSubcategories(input.parentId);
    }),
}),
```

**Step 5: Update Frontend**

Modify the category selector in `client/src/pages/Practice.tsx` to show hierarchical categories.

### Adding Category Icons

**Step 1: Update Schema**

Add an `icon` field to the categories table:

```typescript
export const categories = mysqlTable("categories", {
  // ... existing fields
  icon: varchar("icon", { length: 50 }), // lucide-react icon name
});
```

**Step 2: Update Admin Panel**

Add an icon selector in the category form in `client/src/pages/AdminDashboard.tsx`.

**Step 3: Display Icons**

Use the icon name to render the appropriate Lucide React icon in the UI.

---

## Timer System Configuration

The timer system is implemented with per-question time limits. You can customize it further.

### Current Implementation

Each question has a `timeLimit` field (in seconds) that specifies how long users have to answer.

### Adding Quiz-Level Timer

To implement a total quiz timer:

**Step 1: Update Practice Session Schema**

Add a `totalTimeLimit` field in `drizzle/schema.ts`:

```typescript
export const practiceSessions = mysqlTable("practiceSessions", {
  // ... existing fields
  totalTimeLimit: int("totalTimeLimit"), // in seconds
});
```

**Step 2: Apply Migration**

```bash
pnpm db:push
```

**Step 3: Update Start Session Logic**

Modify the `startSession` mutation in `server/routers.ts`:

```typescript
startSession: protectedProcedure
  .input(z.object({
    // ... existing inputs
    totalTimeLimit: z.number().optional(),
  }))
  .mutation(async ({ ctx, input }) => {
    // ... existing logic
    const sessionId = await db.createPracticeSession({
      // ... existing fields
      totalTimeLimit: input.totalTimeLimit || null,
    });
    // ... rest of logic
  }),
```

**Step 4: Implement Frontend Timer**

Add a countdown timer in `client/src/pages/PracticeSession.tsx`:

```typescript
const [timeRemaining, setTimeRemaining] = useState(totalTimeLimit);

useEffect(() => {
  if (timeRemaining <= 0) {
    // Auto-submit when time runs out
    completeSessionMutation.mutate({ sessionId });
    return;
  }

  const timer = setInterval(() => {
    setTimeRemaining(prev => prev - 1);
  }, 1000);

  return () => clearInterval(timer);
}, [timeRemaining]);
```

### Adding Pause/Resume Functionality

**Step 1: Add State Management**

```typescript
const [isPaused, setIsPaused] = useState(false);
const [pausedTime, setPausedTime] = useState(0);
```

**Step 2: Implement Pause Logic**

```typescript
const handlePause = () => {
  setIsPaused(true);
  setPausedTime(Date.now());
};

const handleResume = () => {
  const pauseDuration = Date.now() - pausedTime;
  setQuestionStartTime(prev => prev + pauseDuration);
  setIsPaused(false);
};
```

**Step 3: Update UI**

Add pause/resume buttons in the practice session interface.

---

## Difficulty Level Management

The application supports three difficulty levels: easy, medium, and hard. You can extend this system.

### Adding More Difficulty Levels

**Step 1: Update Schema**

Modify the enum in `drizzle/schema.ts`:

```typescript
export const questions = mysqlTable("questions", {
  // ... existing fields
  difficulty: mysqlEnum("difficulty", ["beginner", "easy", "medium", "hard", "expert"]).default("medium").notNull(),
});
```

**Step 2: Apply Migration**

```bash
pnpm db:push
```

**Step 3: Update tRPC Validators**

Update the Zod schemas in `server/routers.ts`:

```typescript
difficulty: z.enum(["beginner", "easy", "medium", "hard", "expert"]).optional(),
```

**Step 4: Update Frontend Selectors**

Add the new difficulty levels to all difficulty selectors in the frontend.

### Implementing Adaptive Difficulty

To automatically adjust difficulty based on user performance:

**Step 1: Create Performance Analyzer**

Add a function in `server/db.ts`:

```typescript
export async function getRecommendedDifficulty(userId: number) {
  const stats = await getUserPerformanceStats(userId);
  
  if (stats.accuracy >= 90) return "hard";
  if (stats.accuracy >= 70) return "medium";
  return "easy";
}
```

**Step 2: Use in Practice Session**

Modify the `startSession` mutation to suggest difficulty:

```typescript
const recommendedDifficulty = await db.getRecommendedDifficulty(ctx.user.id);
// Return recommendation to frontend
```

---

## Performance Analytics Enhancement

The analytics system tracks overall performance, category-wise stats, and difficulty-wise stats. You can add more visualizations.

### Adding Chart Visualizations

**Step 1: Install Chart Library**

The project already includes Recharts through shadcn/ui. You can use it directly.

**Step 2: Create Chart Components**

Add a new component in `client/src/components/PerformanceChart.tsx`:

```typescript
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

export function PerformanceChart({ data }: { data: any[] }) {
  return (
    <ResponsiveContainer width="100%" height={300}>
      <LineChart data={data}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="date" />
        <YAxis />
        <Tooltip />
        <Legend />
        <Line type="monotone" dataKey="accuracy" stroke="#8884d8" />
      </LineChart>
    </ResponsiveContainer>
  );
}
```

**Step 3: Add Time-Series Data**

Update the database to track performance over time:

```typescript
export const performanceHistory = mysqlTable("performanceHistory", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").references(() => users.id).notNull(),
  date: timestamp("date").defaultNow().notNull(),
  accuracy: int("accuracy").notNull(),
  questionsAnswered: int("questionsAnswered").notNull(),
});
```

**Step 4: Create API Endpoint**

Add a tRPC procedure to fetch historical data:

```typescript
analytics: router({
  // ... existing procedures
  getHistoricalPerformance: protectedProcedure
    .input(z.object({
      days: z.number().default(30),
    }))
    .query(async ({ ctx, input }) => {
      // Fetch and return historical data
    }),
}),
```

### Adding Leaderboard

**Step 1: Create Leaderboard Query**

Add a function in `server/db.ts`:

```typescript
export async function getLeaderboard(limit: number = 10) {
  const db = await getDb();
  if (!db) return [];
  
  // Aggregate user performance and rank
  const leaderboard = await db
    .select({
      userId: users.id,
      userName: users.name,
      totalQuestions: sql<number>`SUM(${practiceSessions.totalQuestions})`,
      accuracy: sql<number>`(SUM(${practiceSessions.correctAnswers}) * 100.0 / SUM(${practiceSessions.totalQuestions}))`,
    })
    .from(practiceSessions)
    .innerJoin(users, eq(practiceSessions.userId, users.id))
    .groupBy(users.id, users.name)
    .orderBy(sql`accuracy DESC`)
    .limit(limit);
  
  return leaderboard;
}
```

**Step 2: Create tRPC Endpoint**

```typescript
analytics: router({
  // ... existing procedures
  getLeaderboard: publicProcedure
    .input(z.object({ limit: z.number().default(10) }))
    .query(async ({ input }) => {
      return await db.getLeaderboard(input.limit);
    }),
}),
```

**Step 3: Create Leaderboard Page**

Create a new page to display the leaderboard with rankings and badges.

---

## Theme and Styling Customization

The application supports light and dark themes. You can customize colors and styles.

### Changing Color Scheme

**Step 1: Edit CSS Variables**

Modify `client/src/index.css`:

```css
:root {
  --primary: var(--color-blue-700); /* Change to your preferred color */
  --primary-foreground: var(--color-blue-50);
  /* Update other color variables as needed */
}
```

**Step 2: Use Tailwind Color Classes**

You can use any Tailwind color class. The theme system automatically adjusts for dark mode.

### Adding Custom Fonts

**Step 1: Import Font**

Add a Google Fonts import in `client/index.html`:

```html
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
```

**Step 2: Update CSS**

Modify `client/src/index.css`:

```css
body {
  font-family: 'Inter', sans-serif;
}
```

### Creating Custom Themes

You can create multiple theme presets:

```typescript
const themes = {
  default: { primary: '#3b82f6', secondary: '#64748b' },
  green: { primary: '#10b981', secondary: '#6b7280' },
  purple: { primary: '#8b5cf6', secondary: '#6b7280' },
};
```

Store the user's theme preference in the database and apply it dynamically.

---

## Adding New Question Fields

You can extend the question model with additional fields.

### Example: Adding Tags

**Step 1: Update Schema**

```typescript
export const questionTags = mysqlTable("questionTags", {
  id: int("id").autoincrement().primaryKey(),
  questionId: int("questionId").references(() => questions.id).notNull(),
  tag: varchar("tag", { length: 50 }).notNull(),
});
```

**Step 2: Apply Migration**

```bash
pnpm db:push
```

**Step 3: Update Database Helpers**

Add functions to manage tags in `server/db.ts`.

**Step 4: Update Admin Panel**

Add a tag input field in the question form.

**Step 5: Add Tag Filtering**

Implement tag-based question filtering in the practice mode.

### Example: Adding Images to Questions

**Step 1: Update Schema**

```typescript
export const questions = mysqlTable("questions", {
  // ... existing fields
  imageUrl: text("imageUrl"),
});
```

**Step 2: Implement Image Upload**

Use the S3 storage helpers from `server/storage.ts`:

```typescript
import { storagePut } from "./storage";

// In your upload handler
const imageUrl = await storagePut(
  `questions/${questionId}-${Date.now()}.png`,
  imageBuffer,
  "image/png"
);
```

**Step 3: Display Images**

Show the image in the question display component.

---

## Custom Practice Modes

You can create new practice modes beyond unlimited and limited.

### Example: Timed Challenge Mode

**Step 1: Add Mode to Schema**

```typescript
mode: mysqlEnum("mode", ["unlimited", "limited", "timed_challenge"]).notNull(),
```

**Step 2: Implement Mode Logic**

Create a new practice mode where users must answer as many questions as possible within a fixed time (e.g., 5 minutes).

**Step 3: Update Frontend**

Add a new option in the practice settings.

### Example: Exam Simulation Mode

Create a mode that simulates real exam conditions:
- Fixed number of questions
- Total time limit
- No going back to previous questions
- No immediate feedback
- Results shown only at the end

---

## API Extension

The application uses tRPC for type-safe API calls. You can easily add new endpoints.

### Adding a New Feature

**Step 1: Define Database Function**

Add your data access logic in `server/db.ts`:

```typescript
export async function getCustomData(userId: number) {
  const db = await getDb();
  if (!db) return null;
  // Your query logic
}
```

**Step 2: Create tRPC Procedure**

Add a new router or extend existing ones in `server/routers.ts`:

```typescript
customFeature: router({
  getData: protectedProcedure
    .input(z.object({ /* input schema */ }))
    .query(async ({ ctx, input }) => {
      return await db.getCustomData(ctx.user.id);
    }),
  
  updateData: protectedProcedure
    .input(z.object({ /* input schema */ }))
    .mutation(async ({ ctx, input }) => {
      // Update logic
    }),
}),
```

**Step 3: Use in Frontend**

Call the API from your React components:

```typescript
const { data, isLoading } = trpc.customFeature.getData.useQuery();

const updateMutation = trpc.customFeature.updateData.useMutation({
  onSuccess: () => {
    toast.success("Updated successfully");
  },
});
```

---

## Best Practices

When customizing the application, follow these best practices:

1. **Database Changes**: Always run `pnpm db:push` after modifying the schema
2. **Type Safety**: Use TypeScript types and Zod validation for all data
3. **Error Handling**: Implement proper error handling in both backend and frontend
4. **Testing**: Test your changes thoroughly before deploying
5. **Documentation**: Document your customizations for future reference
6. **Performance**: Consider performance implications of complex queries
7. **Security**: Validate all user inputs and use `protectedProcedure` for authenticated endpoints
8. **Modularity**: Keep your code modular and reusable

---

## Advanced Customizations

### Multi-Language Support

Implement internationalization (i18n) using libraries like `react-i18next`:

1. Install the library
2. Create translation files for different languages
3. Wrap your app with the i18n provider
4. Use translation keys instead of hardcoded text

### Gamification

Add gamification elements:
- Achievement badges
- Experience points (XP)
- Level system
- Streak tracking
- Daily challenges

### Social Features

Implement social features:
- Share results on social media
- Challenge friends
- Study groups
- Discussion forums for questions

### Advanced Analytics

Implement advanced analytics:
- Learning curve analysis
- Weak topic identification
- Personalized study recommendations
- Predictive performance modeling

---

## Getting Help

If you need help with customization:

1. Review the existing code structure
2. Check the tRPC and Drizzle ORM documentation
3. Examine similar implementations in the codebase
4. Test changes incrementally

Remember to save checkpoints before making major changes so you can rollback if needed.

## Conclusion

The MCQ Practice App is designed to be highly customizable. With the modular architecture and clear separation of concerns, you can extend it to meet your specific requirements. Start with small customizations and gradually build more complex features as you become familiar with the codebase.
