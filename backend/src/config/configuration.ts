export default () => ({
  port: parseInt(process.env.PORT || '3001', 10),
  database: {
    url: process.env.DATABASE_URL,
  },
  jwt: {
    secret: process.env.JWT_SECRET || 'changeme',
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  },
  apiKey: process.env.INTERNAL_API_KEY || 'dev-api-key',
  tecdoc: {
    apiUrl: process.env.TECDOC_API_URL || '',
    apiKey: process.env.TECDOC_API_KEY || '',
  },
  stock: {
    apiUrl: process.env.STOCK_API_URL || '',
    apiKey: process.env.STOCK_API_KEY || '',
    webhookSecret: process.env.STOCK_WEBHOOK_SECRET || '',
  },
  vehicle: {
    apiUsername: process.env.VEHICLE_API_USERNAME || '',
  },
  redis: {
    host: process.env.REDIS_HOST || 'localhost',
    port: parseInt(process.env.REDIS_PORT || '6379', 10),
  },
})
