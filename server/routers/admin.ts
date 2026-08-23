import { TRPCError } from "@trpc/server";
import { z } from "zod";
import { archiveManagedCourse, createManagedCourse, deleteManagedCourse, getAdminOverview, getOrderLineCount, listAdminOrders, listAdminUsers, listLearningAccess, listManagedCourses, updateManagedCourse } from "../adminDb";
import { adminCredentialProcedure, router } from "../core/trpc";

const managedCourseSchema = z.object({
  title: z.string().trim().min(3).max(220),
  slug: z.string().trim().min(3).max(120).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  category: z.string().trim().min(2).max(80),
  description: z.string().trim().min(12).max(6000),
  duration: z.string().trim().min(2).max(80),
  lessonCount: z.number().int().min(0).max(1000),
  accent: z.enum(["pink", "teal", "yellow", "purple"]),
  price: z.number().int().min(0).max(1_000_000),
  originalPrice: z.number().int().min(0).max(1_000_000).nullable().optional(),
  catalogPriority: z.number().int().min(1).max(9999),
  isActive: z.enum(["yes", "no"]),
});

export const adminRouter = router({
  overview: adminCredentialProcedure.query(async () => {
    const [overview, orderLineCount] = await Promise.all([getAdminOverview(), getOrderLineCount()]);
    return { ...overview, orderLineCount };
  }),
  users: adminCredentialProcedure.query(() => listAdminUsers()),
  orders: adminCredentialProcedure.query(() => listAdminOrders()),
  subscribers: adminCredentialProcedure.query(() => listLearningAccess()),
  courses: router({
    list: adminCredentialProcedure.query(() => listManagedCourses()),
    create: adminCredentialProcedure.input(managedCourseSchema).mutation(({ input }) => createManagedCourse(input)),
    update: adminCredentialProcedure.input(z.object({ id: z.string().min(1), course: managedCourseSchema })).mutation(({ input }) => updateManagedCourse(input.id, input.course)),
    archive: adminCredentialProcedure.input(z.object({ id: z.string().min(1) })).mutation(({ input }) => archiveManagedCourse(input.id)),
    delete: adminCredentialProcedure.input(z.object({ id: z.string().min(1) })).mutation(async ({ input }) => {
      const result = await deleteManagedCourse(input.id);
      if (!result.deleted) throw new TRPCError({ code: "CONFLICT", message: result.reason });
      return result;
    }),
  }),
  security: adminCredentialProcedure.query(({ ctx }) => ({ administrator: ctx.account.email })),
});
