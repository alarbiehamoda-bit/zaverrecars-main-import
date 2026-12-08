import { z } from "zod";
import {
  createAdminNotification,
  listAdminNotifications,
  markAdminNotificationRead,
  markAllAdminNotificationsRead,
  recordAdminActivity,
} from "../db";
import { adminProcedure, router } from "../_core/trpc";

const notificationType = z.enum(["lead", "coupon", "system", "custom"]);
const notificationPriority = z.enum(["low", "normal", "high"]);

export const notificationsRouter = router({
  admin: router({
    list: adminProcedure
      .input(
        z
          .object({
            unreadOnly: z.boolean().default(false),
            limit: z.number().int().min(1).max(100).default(50),
          })
          .optional(),
      )
      .query(({ input }) => listAdminNotifications(input ?? {})),
    create: adminProcedure
      .input(
        z.object({
          title: z.string().trim().min(2).max(160),
          content: z.string().trim().min(2).max(10_000),
          type: notificationType.default("custom"),
          priority: notificationPriority.default("normal"),
          actionUrl: z.string().trim().max(512).optional().or(z.literal("")),
        }),
      )
      .mutation(async ({ ctx, input }) => {
        const id = await createAdminNotification({
          ...input,
          actionUrl: input.actionUrl || null,
          createdByUserId: ctx.user.id,
        });
        await recordAdminActivity({
          actorUserId: ctx.user.id,
          action: "notification.created",
          subjectType: "notification",
          subjectKey: String(id),
          detailsJson: JSON.stringify({ type: input.type, priority: input.priority }),
        });
        return { id };
      }),
    markRead: adminProcedure
      .input(z.object({ id: z.number().int().positive() }))
      .mutation(({ input }) => markAdminNotificationRead(input.id)),
    markAllRead: adminProcedure
      .mutation(() => markAllAdminNotificationsRead()),
  }),
});
