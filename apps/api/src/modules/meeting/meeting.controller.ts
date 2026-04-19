import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import { MeetingService } from './meeting.service';
import { CreateMeetingSchema, JoinMeetingSchema, CreateMeetingInput, JoinMeetingInput } from './meeting.schema';

export async function meetingRoutes(fastify: FastifyInstance) {
  const meetingService = new MeetingService();

  // Create a new meeting
  fastify.post('/meetings', async (request: FastifyRequest<{ Body: CreateMeetingInput }>, reply: FastifyReply) => {
    // Validate body
    const data = CreateMeetingSchema.parse(request.body);
    
    // For now, using a hardcoded hostId until Auth is fully integrated
    const hostId = '00000000-0000-0000-0000-000000000000'; 
    
    try {
      const meeting = await meetingService.createMeeting(data, hostId);
      return reply.code(201).send(meeting);
    } catch (error) {
      fastify.log.error(error);
      return reply.code(500).send({ error: 'Failed to create meeting' });
    }
  });

  // Get meeting details by slug
  fastify.get('/meetings/:slug', async (request: FastifyRequest<{ Params: { slug: string } }>, reply: FastifyReply) => {
    const { slug } = request.params;
    const meeting = await meetingService.getMeetingBySlug(slug);

    if (!meeting) {
      return reply.code(404).send({ error: 'Meeting not found' });
    }

    return meeting;
  });

  // Join a meeting and get LiveKit token
  fastify.post('/meetings/join', async (request: FastifyRequest<{ Body: JoinMeetingInput }>, reply: FastifyReply) => {
    const { meetingId, displayName } = JoinMeetingSchema.parse(request.body);

    try {
      const token = await meetingService.generateJoinToken(meetingId, displayName);
      
      // Optionally record participation
      // await meetingService.recordParticipantJoin(meetingId, null, displayName);

      return { token };
    } catch (error) {
      fastify.log.error(error);
      return reply.code(500).send({ error: 'Failed to generate access token' });
    }
  });
}
