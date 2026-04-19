import Fastify from 'fastify';
import cors from '@fastify/cors';
import jwt from '@fastify/jwt';
import { meetingRoutes } from './modules/meeting/meeting.controller';

const fastify = Fastify({
  logger: true
});

fastify.register(cors, {
  origin: true
});

fastify.register(jwt, {
  secret: process.env.FASTIFY_JWT_SECRET || 'super-secret-key',
});

// Register Routes
fastify.register(meetingRoutes, { prefix: '/api' });

fastify.get('/health', async () => {
  return { status: 'ok', domain: 'CircleCall API', time: new Date() };
});

const start = async () => {
  try {
    const port = parseInt(process.env.PORT || '3001');
    await fastify.listen({ port, host: '0.0.0.0' });
    console.log(`🚀 CircleCall API running on http://localhost:${port}`);
  } catch (err) {
    fastify.log.error(err);
    process.exit(1);
  }
};

start();
