import { z } from 'zod';

export const CreateMeetingSchema = z.object({
  title: z.string().min(3).max(100),
  workspaceId: z.string().optional(),
  waitingRoomEnabled: z.boolean().optional().default(false),
});

export const JoinMeetingSchema = z.object({
  meetingId: z.string(),
  displayName: z.string().min(2).max(50),
});

export type CreateMeetingInput = z.infer<typeof CreateMeetingSchema>;
export type JoinMeetingInput = z.infer<typeof JoinMeetingSchema>;
