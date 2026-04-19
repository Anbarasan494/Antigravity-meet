import { prisma } from '../../lib/prisma';
import { AccessToken } from 'livekit-server-sdk';
import { CreateMeetingInput, JoinMeetingInput } from './meeting.schema';

export class MeetingService {
  /**
   * Creates a new meeting record in the database
   */
  async createMeeting(input: CreateMeetingInput, hostId: string) {
    // Generate a unique short code for the meeting
    const slug = Math.random().toString(36).substring(2, 10);

    return prisma.meeting.create({
      data: {
        title: input.title,
        slug: slug,
        hostId: hostId,
        workspaceId: input.workspaceId,
        settings: {
          waitingRoom: input.waitingRoomEnabled,
        } as any, // Using any for JSON field for now
      },
    });
  }

  /**
   * Retrieves an active meeting by its slug
   */
  async getMeetingBySlug(slug: string) {
    return prisma.meeting.findUnique({
      where: { slug },
      include: {
        host: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });
  }

  /**
   * Generates a LiveKit access token for joining a room
   */
  async generateJoinToken(meetingId: string, participantName: string, participantId?: string) {
    const apiKey = process.env.LIVEKIT_API_KEY;
    const apiSecret = process.env.LIVEKIT_API_SECRET;

    if (!apiKey || !apiSecret) {
      throw new Error('LiveKit credentials not configured');
    }

    const at = new AccessToken(apiKey, apiSecret, {
      identity: participantId || `anon-${Math.random().toString(36).substring(7)}`,
      name: participantName,
    });

    at.addGrant({
      roomJoin: true,
      room: meetingId,
      canPublish: true,
      canSubscribe: true,
      canPublishData: true,
    });

    return at.toJwt();
  }

  /**
   * Logs a participant joining a meeting
   */
  async recordParticipantJoin(meetingId: string, userId: string | null, name: string) {
    return prisma.participant.create({
      data: {
        meetingId,
        userId,
        name,
        joinedAt: new Date(),
        status: 'JOINED',
      },
    });
  }
}
