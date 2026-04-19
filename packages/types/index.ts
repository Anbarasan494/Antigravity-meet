export type UserRole = "HOST" | "CO_HOST" | "PARTICIPANT" | "VIEWER";

export interface MeetingSession {
  id: string;
  hostId: string;
  status: "SCHEDULED" | "LIVE" | "ENDED";
  activeParticipants: number;
}
