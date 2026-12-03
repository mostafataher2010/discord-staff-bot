require('dotenv').config();

const config = {
  token: process.env.DISCORD_TOKEN,
  clientId: process.env.CLIENT_ID,
  guildId: process.env.GUILD_ID,
  databaseUrl: process.env.DATABASE_URL,
  timezone: process.env.TIMEZONE || 'UTC',
  evaluationDay: parseInt(process.env.EVALUATION_DAY || '1', 10),
  evaluationHour: parseInt(process.env.EVALUATION_HOUR || '9', 10),
  managementLogChannelId: process.env.MANAGEMENT_LOG_CHANNEL_ID || null,
  staffLogChannelId: process.env.STAFF_LOG_CHANNEL_ID || null,
  minMessageLength: parseInt(process.env.MIN_MESSAGE_LENGTH || '8', 10),
  messageCooldownSeconds: parseInt(process.env.MESSAGE_COOLDOWN_SECONDS || '30', 10),
  minVoiceSeconds: parseInt(process.env.MIN_VOICE_SECONDS || '60', 10),
  nodeEnv: process.env.NODE_ENV || 'development',
};

function validateConfig() {
  const required = ['token', 'clientId', 'guildId', 'databaseUrl'];
  const missing = required.filter((key) => !config[key]);
  if (missing.length > 0) {
    throw new Error(`Missing required environment variables: ${missing.join(', ')}`);
  }
}

module.exports = { config, validateConfig };
