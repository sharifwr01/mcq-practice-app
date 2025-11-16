import { eq, and, sql, inArray } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { 
  InsertUser, 
  users, 
  categories, 
  questions, 
  practiceSessions, 
  questionAttempts,
  InsertCategory,
  InsertQuestion,
  InsertPracticeSession,
  InsertQuestionAttempt,
  Question
} from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

// ============ Category Functions ============

export async function getAllCategories() {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(categories);
}

export async function getCategoryById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(categories).where(eq(categories.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function createCategory(category: InsertCategory) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(categories).values(category);
  return result;
}

export async function updateCategory(id: number, category: Partial<InsertCategory>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(categories).set(category).where(eq(categories.id, id));
}

export async function deleteCategory(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.delete(categories).where(eq(categories.id, id));
}

// ============ Question Functions ============

export async function getAllQuestions() {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(questions);
}

export async function getQuestionById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(questions).where(eq(questions.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getQuestionsByFilters(filters: {
  categoryId?: number;
  difficulty?: "easy" | "medium" | "hard";
}) {
  const db = await getDb();
  if (!db) return [];
  
  const conditions = [];
  if (filters.categoryId) {
    conditions.push(eq(questions.categoryId, filters.categoryId));
  }
  if (filters.difficulty) {
    conditions.push(eq(questions.difficulty, filters.difficulty));
  }
  
  if (conditions.length === 0) {
    return await db.select().from(questions);
  }
  
  return await db.select().from(questions).where(and(...conditions));
}

export async function getRandomQuestions(filters: {
  categoryId?: number;
  difficulty?: "easy" | "medium" | "hard";
  limit?: number;
}) {
  const db = await getDb();
  if (!db) return [];
  
  const conditions = [];
  if (filters.categoryId) {
    conditions.push(eq(questions.categoryId, filters.categoryId));
  }
  if (filters.difficulty) {
    conditions.push(eq(questions.difficulty, filters.difficulty));
  }
  
  const query = db.select().from(questions);
  
  if (conditions.length > 0) {
    query.where(and(...conditions));
  }
  
  // Add random ordering
  const allQuestions = await query;
  
  // Shuffle array
  const shuffled = allQuestions.sort(() => Math.random() - 0.5);
  
  // Return limited or all
  if (filters.limit) {
    return shuffled.slice(0, filters.limit);
  }
  
  return shuffled;
}

export async function createQuestion(question: InsertQuestion) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(questions).values(question);
  return result;
}

export async function bulkCreateQuestions(questionList: InsertQuestion[]) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(questions).values(questionList);
  return result;
}

export async function updateQuestion(id: number, question: Partial<InsertQuestion>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(questions).set(question).where(eq(questions.id, id));
}

export async function deleteQuestion(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.delete(questions).where(eq(questions.id, id));
}

// ============ Practice Session Functions ============

export async function createPracticeSession(session: InsertPracticeSession) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(practiceSessions).values(session);
  return result[0].insertId;
}

export async function updatePracticeSession(id: number, session: Partial<InsertPracticeSession>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(practiceSessions).set(session).where(eq(practiceSessions.id, id));
}

export async function getPracticeSessionById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(practiceSessions).where(eq(practiceSessions.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getUserPracticeSessions(userId: number) {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(practiceSessions).where(eq(practiceSessions.userId, userId));
}

// ============ Question Attempt Functions ============

export async function createQuestionAttempt(attempt: InsertQuestionAttempt) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(questionAttempts).values(attempt);
  return result;
}

export async function getSessionAttempts(sessionId: number) {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(questionAttempts).where(eq(questionAttempts.sessionId, sessionId));
}

// ============ Performance Analytics Functions ============

export async function getUserPerformanceStats(userId: number) {
  const db = await getDb();
  if (!db) return null;
  
  const sessions = await db.select().from(practiceSessions).where(eq(practiceSessions.userId, userId));
  
  if (sessions.length === 0) {
    return {
      totalSessions: 0,
      totalQuestions: 0,
      correctAnswers: 0,
      wrongAnswers: 0,
      accuracy: 0,
      averageTimePerQuestion: 0,
    };
  }
  
  const totalSessions = sessions.length;
  const totalQuestions = sessions.reduce((sum, s) => sum + s.totalQuestions, 0);
  const correctAnswers = sessions.reduce((sum, s) => sum + s.correctAnswers, 0);
  const wrongAnswers = sessions.reduce((sum, s) => sum + s.wrongAnswers, 0);
  const totalTime = sessions.reduce((sum, s) => sum + s.totalTimeSpent, 0);
  
  return {
    totalSessions,
    totalQuestions,
    correctAnswers,
    wrongAnswers,
    accuracy: totalQuestions > 0 ? (correctAnswers / totalQuestions) * 100 : 0,
    averageTimePerQuestion: totalQuestions > 0 ? totalTime / totalQuestions : 0,
  };
}

export async function getUserPerformanceByCategory(userId: number) {
  const db = await getDb();
  if (!db) return [];
  
  const sessions = await db
    .select()
    .from(practiceSessions)
    .where(eq(practiceSessions.userId, userId));
  
  const categoryStats = new Map<number | null, {
    categoryId: number | null;
    totalQuestions: number;
    correctAnswers: number;
    wrongAnswers: number;
    accuracy: number;
  }>();
  
  for (const session of sessions) {
    const catId = session.categoryId;
    const existing = categoryStats.get(catId) || {
      categoryId: catId,
      totalQuestions: 0,
      correctAnswers: 0,
      wrongAnswers: 0,
      accuracy: 0,
    };
    
    existing.totalQuestions += session.totalQuestions;
    existing.correctAnswers += session.correctAnswers;
    existing.wrongAnswers += session.wrongAnswers;
    existing.accuracy = existing.totalQuestions > 0 
      ? (existing.correctAnswers / existing.totalQuestions) * 100 
      : 0;
    
    categoryStats.set(catId, existing);
  }
  
  return Array.from(categoryStats.values());
}

export async function getUserPerformanceByDifficulty(userId: number) {
  const db = await getDb();
  if (!db) return [];
  
  const sessions = await db
    .select()
    .from(practiceSessions)
    .where(eq(practiceSessions.userId, userId));
  
  const difficultyStats = new Map<string | null, {
    difficulty: string | null;
    totalQuestions: number;
    correctAnswers: number;
    wrongAnswers: number;
    accuracy: number;
  }>();
  
  for (const session of sessions) {
    const diff = session.difficulty;
    const existing = difficultyStats.get(diff) || {
      difficulty: diff,
      totalQuestions: 0,
      correctAnswers: 0,
      wrongAnswers: 0,
      accuracy: 0,
    };
    
    existing.totalQuestions += session.totalQuestions;
    existing.correctAnswers += session.correctAnswers;
    existing.wrongAnswers += session.wrongAnswers;
    existing.accuracy = existing.totalQuestions > 0 
      ? (existing.correctAnswers / existing.totalQuestions) * 100 
      : 0;
    
    difficultyStats.set(diff, existing);
  }
  
  return Array.from(difficultyStats.values());
}
