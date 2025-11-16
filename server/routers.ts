import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { z } from "zod";
import * as db from "./db";
import { TRPCError } from "@trpc/server";

// Admin-only procedure
const adminProcedure = protectedProcedure.use(({ ctx, next }) => {
  if (ctx.user.role !== 'admin') {
    throw new TRPCError({ 
      code: 'FORBIDDEN',
      message: 'Admin access required' 
    });
  }
  return next({ ctx });
});

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  // Category management
  categories: router({
    list: publicProcedure.query(async () => {
      return await db.getAllCategories();
    }),
    
    getById: publicProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        return await db.getCategoryById(input.id);
      }),
    
    create: adminProcedure
      .input(z.object({
        name: z.string().min(1),
        description: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        return await db.createCategory(input);
      }),
    
    update: adminProcedure
      .input(z.object({
        id: z.number(),
        name: z.string().min(1).optional(),
        description: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        const { id, ...data } = input;
        await db.updateCategory(id, data);
        return { success: true };
      }),
    
    delete: adminProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        await db.deleteCategory(input.id);
        return { success: true };
      }),
  }),

  // Question management
  questions: router({
    list: publicProcedure.query(async () => {
      return await db.getAllQuestions();
    }),
    
    getById: publicProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        return await db.getQuestionById(input.id);
      }),
    
    getByFilters: publicProcedure
      .input(z.object({
        categoryId: z.number().optional(),
        difficulty: z.enum(["easy", "medium", "hard"]).optional(),
      }))
      .query(async ({ input }) => {
        return await db.getQuestionsByFilters(input);
      }),
    
    getRandom: publicProcedure
      .input(z.object({
        categoryId: z.number().optional(),
        difficulty: z.enum(["easy", "medium", "hard"]).optional(),
        limit: z.number().optional(),
      }))
      .query(async ({ input }) => {
        return await db.getRandomQuestions(input);
      }),
    
    create: adminProcedure
      .input(z.object({
        categoryId: z.number().optional(),
        question: z.string().min(1),
        optionA: z.string().min(1),
        optionB: z.string().min(1),
        optionC: z.string().min(1),
        optionD: z.string().min(1),
        correctAnswer: z.enum(["A", "B", "C", "D"]),
        difficulty: z.enum(["easy", "medium", "hard"]).default("medium"),
        explanation: z.string().optional(),
        timeLimit: z.number().default(60),
      }))
      .mutation(async ({ input }) => {
        return await db.createQuestion(input);
      }),
    
    bulkCreate: adminProcedure
      .input(z.object({
        questions: z.array(z.object({
          categoryId: z.number().optional(),
          question: z.string().min(1),
          optionA: z.string().min(1),
          optionB: z.string().min(1),
          optionC: z.string().min(1),
          optionD: z.string().min(1),
          correctAnswer: z.enum(["A", "B", "C", "D"]),
          difficulty: z.enum(["easy", "medium", "hard"]).default("medium"),
          explanation: z.string().optional(),
          timeLimit: z.number().default(60),
        }))
      }))
      .mutation(async ({ input }) => {
        return await db.bulkCreateQuestions(input.questions);
      }),
    
    update: adminProcedure
      .input(z.object({
        id: z.number(),
        categoryId: z.number().optional(),
        question: z.string().min(1).optional(),
        optionA: z.string().min(1).optional(),
        optionB: z.string().min(1).optional(),
        optionC: z.string().min(1).optional(),
        optionD: z.string().min(1).optional(),
        correctAnswer: z.enum(["A", "B", "C", "D"]).optional(),
        difficulty: z.enum(["easy", "medium", "hard"]).optional(),
        explanation: z.string().optional(),
        timeLimit: z.number().optional(),
      }))
      .mutation(async ({ input }) => {
        const { id, ...data } = input;
        await db.updateQuestion(id, data);
        return { success: true };
      }),
    
    delete: adminProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        await db.deleteQuestion(input.id);
        return { success: true };
      }),
  }),

  // Practice session management
  practice: router({
    startSession: protectedProcedure
      .input(z.object({
        categoryId: z.number().optional(),
        difficulty: z.enum(["easy", "medium", "hard"]).optional(),
        mode: z.enum(["unlimited", "limited"]),
        questionLimit: z.number().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        // Get random questions based on filters
        const questions = await db.getRandomQuestions({
          categoryId: input.categoryId,
          difficulty: input.difficulty,
          limit: input.mode === "limited" ? input.questionLimit : undefined,
        });
        
        if (questions.length === 0) {
          throw new TRPCError({
            code: 'NOT_FOUND',
            message: 'No questions found matching the criteria',
          });
        }
        
        // Create practice session
        const sessionId = await db.createPracticeSession({
          userId: ctx.user.id,
          categoryId: input.categoryId || null,
          difficulty: input.difficulty || null,
          mode: input.mode,
          questionLimit: input.questionLimit || null,
          totalQuestions: questions.length,
          correctAnswers: 0,
          wrongAnswers: 0,
          totalTimeSpent: 0,
        });
        
        return {
          sessionId,
          questions,
        };
      }),
    
    submitAnswer: protectedProcedure
      .input(z.object({
        sessionId: z.number(),
        questionId: z.number(),
        userAnswer: z.enum(["A", "B", "C", "D"]),
        timeSpent: z.number(),
      }))
      .mutation(async ({ input }) => {
        // Get the question to check correct answer
        const question = await db.getQuestionById(input.questionId);
        if (!question) {
          throw new TRPCError({
            code: 'NOT_FOUND',
            message: 'Question not found',
          });
        }
        
        const isCorrect = question.correctAnswer === input.userAnswer;
        
        // Record the attempt
        await db.createQuestionAttempt({
          sessionId: input.sessionId,
          questionId: input.questionId,
          userAnswer: input.userAnswer,
          isCorrect,
          timeSpent: input.timeSpent,
        });
        
        return {
          isCorrect,
          correctAnswer: question.correctAnswer,
          explanation: question.explanation,
        };
      }),
    
    completeSession: protectedProcedure
      .input(z.object({
        sessionId: z.number(),
      }))
      .mutation(async ({ input }) => {
        // Get all attempts for this session
        const attempts = await db.getSessionAttempts(input.sessionId);
        
        const correctAnswers = attempts.filter(a => a.isCorrect).length;
        const wrongAnswers = attempts.filter(a => !a.isCorrect).length;
        const totalTimeSpent = attempts.reduce((sum, a) => sum + a.timeSpent, 0);
        
        // Update session with final stats
        await db.updatePracticeSession(input.sessionId, {
          correctAnswers,
          wrongAnswers,
          totalTimeSpent,
          completedAt: new Date(),
        });
        
        return {
          correctAnswers,
          wrongAnswers,
          totalQuestions: attempts.length,
          totalTimeSpent,
          accuracy: attempts.length > 0 ? (correctAnswers / attempts.length) * 100 : 0,
        };
      }),
    
    getSession: protectedProcedure
      .input(z.object({ sessionId: z.number() }))
      .query(async ({ input }) => {
        return await db.getPracticeSessionById(input.sessionId);
      }),
    
    getUserSessions: protectedProcedure
      .query(async ({ ctx }) => {
        return await db.getUserPracticeSessions(ctx.user.id);
      }),
  }),

  // Performance analytics
  analytics: router({
    getOverallStats: protectedProcedure
      .query(async ({ ctx }) => {
        return await db.getUserPerformanceStats(ctx.user.id);
      }),
    
    getStatsByCategory: protectedProcedure
      .query(async ({ ctx }) => {
        return await db.getUserPerformanceByCategory(ctx.user.id);
      }),
    
    getStatsByDifficulty: protectedProcedure
      .query(async ({ ctx }) => {
        return await db.getUserPerformanceByDifficulty(ctx.user.id);
      }),
  }),
});

export type AppRouter = typeof appRouter;
