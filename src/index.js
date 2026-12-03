const { Client, GatewayIntentBits, Collection, Partials } = require('discord.js');
const fs = require('fs');
const path = require('path');
const { config, validateConfig } = require('./config');
const { testConnection } = require('./database/pool');
const logger = require('./utils/logger');

async function main() {
  try {
    validateConfig();
  } catch (err) {
    console.error(err.message);
    process.exit(1);
  }

  try {
    const now = await testConnection();
    logger.info(`Database connected (${now})`);
  } catch (err) {
    logger.error('Database connection failed', { error: err.message });
    process.exit(1);
  }

  const client = new Client({
    intents: [
      GatewayIntentBits.Guilds,
      GatewayIntentBits.GuildMessages,
      GatewayIntentBits.GuildMembers,
      GatewayIntentBits.GuildVoiceStates,
      GatewayIntentBits.MessageContent,
    ],
    partials: [Partials.Channel, Partials.GuildMember],
  });

  client.commands = new Collection();
  const commandsPath = path.join(__dirname, 'commands');
  const commandFiles = fs.readdirSync(commandsPath).filter((f) => f.endsWith('.js'));
  for (const file of commandFiles) {
    const command = require(path.join(commandsPath, file));
    if (command.data && command.execute) {
      client.commands.set(command.data.name, command);
      logger.debug(`Loaded command: /${command.data.name}`);
    }
  }

  const eventsPath = path.join(__dirname, 'events');
  const eventFiles = fs.readdirSync(eventsPath).filter((f) => f.endsWith('.js'));
  for (const file of eventFiles) {
    const event = require(path.join(eventsPath, file));
    if (event.once) {
      client.once(event.name, (...args) => event.execute(...args));
    } else {
      client.on(event.name, (...args) => event.execute(...args));
    }
    logger.debug(`Loaded event: ${event.name}`);
  }

  client.on('error', (err) => logger.error('Discord client error', { error: err.message }));
  client.on('shardError', (err) => logger.error('Shard error', { error: err.message }));
  client.on('warn', (msg) => logger.warn(msg));

  process.on('unhandledRejection', (reason) => {
    logger.error('Unhandled rejection', { reason: String(reason) });
  });
  process.on('uncaughtException', (err) => {
    logger.error('Uncaught exception', { error: err.message, stack: err.stack });
  });

  const shutdown = async (signal) => {
    logger.info(`Received ${signal}, shutting down...`);
    try {
      client.destroy();
      const { pool } = require('./database/pool');
      await pool.end();
    } catch (_) {}
    process.exit(0);
  };
  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown
