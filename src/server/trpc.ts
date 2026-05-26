import { initTRPC } from '@trpc/server';
import { transformer } from '../shared/transformer';
import { Context } from './context';
import { pullShopifyComments } from './core/comments';
import { z } from 'zod';

/**
 * Initialization of tRPC backend
 * Should be done only once per backend!
 */
const t = initTRPC.context<Context>().create({
  transformer,
});

/**
 * Export reusable router and procedure helpers
 * that can be used throughout the router
 */
export const router = t.router;
export const publicProcedure = t.procedure;

export const appRouter = t.router({
  comments: t.router({
    pullShopify: publicProcedure
      .input(
        z
          .object({
            keywords: z.array(z.string()).max(20).optional(),
          })
          .optional()
      )
      .mutation(async ({ input }) => {
        return await pullShopifyComments({
          keywords: input?.keywords ?? [],
        });
      }),
  }),
});

export type AppRouter = typeof appRouter;
