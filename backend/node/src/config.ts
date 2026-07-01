import 'dotenv/config'

export const config = {
  port: parseInt(process.env.NODE_PORT || '3001', 10),
  redisUrl: process.env.NODE_REDIS_URL || 'redis://redis:6379/1',
  djangoApiUrl: process.env.NODE_DJANGO_API_URL || 'http://django:8000/api/v1',
  jwtSecret: process.env.NODE_JWT_SECRET || 'dev-secret-change-me',
  corsOrigin: (process.env.NODE_CORS_ORIGIN || 'http://localhost:8088,http://localhost:3000').split(','),
  chatRatePerSecond: parseInt(process.env.NODE_CHAT_RATE_LIMIT_PER_SECOND || '5', 10),
  chatBurst: parseInt(process.env.NODE_CHAT_RATE_LIMIT_BURST || '10', 10),
  databaseUrl: process.env.DATABASE_URL || 'postgres://streamuser:streampass@postgres:5432/streamdb',
  nodeEnv: process.env.NODE_ENV || 'development',
  publishSecret: process.env.NODE_PUBLISH_SECRET || 'internal-publish-secret-change-me',
}
