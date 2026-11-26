import { z } from "zod";

export const messageSchema = z.object({
  username: z.string().trim().toLowerCase().regex(/^[a-z0-9_]{3,30}$/),
  content: z.string().trim().min(1, "Écris un message.").max(300, "300 caractères maximum."),
  promptText: z.string().trim().min(3).max(160).nullable().optional(),
});

export const inboxCursorSchema = z.object({
  cursor: z.string().uuid().optional(),
  limit: z.coerce.number().int().min(1).max(50).default(20),
});
