require('dotenv').config();

// Function to parse DATABASE_URL and extract connection parameters
function parseDatabaseUrl(databaseUrl) {
  if (!databaseUrl) return null;

  try {
    const url = new URL(databaseUrl);
    return {
      username: url.username,
      password: url.password,
      host: url.hostname,
      port: url.port || 5432,
      database: url.pathname.substring(1), // Remove leading slash
      dialect: url.protocol.replace(':', '') // Remove colon from protocol
    };
  } catch (error) {
    console.warn('Invalid DATABASE_URL format:', error.message);
    return null;
  }
}

// Parse DATABASE_URL if available
const dbUrlConfig = parseDatabaseUrl(process.env.DATABASE_URL);

module.exports = {
  development: {
    username: dbUrlConfig?.username || process.env.DB_USERNAME || 'postgres',
    password: dbUrlConfig?.password || process.env.DB_PASSWORD || 'Crab1202!',
    database: dbUrlConfig?.database || process.env.DB_NAME || 'interactive',
    host: dbUrlConfig?.host || process.env.DB_HOST || 'localhost',
    port: dbUrlConfig?.port || process.env.DB_PORT || 5432,
    dialect: dbUrlConfig?.dialect || 'postgres',
    logging: process.env.DB_LOGGING === 'true' ? console.log : false,
    pool: {
      max: 5,
      min: 0,
      acquire: 30000,
      idle: 10000
    },
    define: {
      timestamps: true,
      underscored: false,
      freezeTableName: true
    }
  },

  test: {
    username: dbUrlConfig?.username || process.env.DB_USERNAME || 'postgres',
    password: dbUrlConfig?.password || process.env.DB_PASSWORD || 'Crab1202!',
    database: dbUrlConfig?.database || process.env.DB_NAME_TEST || 'interactivecompanies_test',
    host: dbUrlConfig?.host || process.env.DB_HOST || 'localhost',
    port: dbUrlConfig?.port || process.env.DB_PORT || 5432,
    dialect: dbUrlConfig?.dialect || 'postgres',
    logging: false,
    pool: {
      max: 5,
      min: 0,
      acquire: 30000,
      idle: 10000
    }
  },

  production: {
    username: dbUrlConfig?.username || process.env.DB_USERNAME,
    password: dbUrlConfig?.password || process.env.DB_PASSWORD,
    database: dbUrlConfig?.database || process.env.DB_NAME,
    host: dbUrlConfig?.host || process.env.DB_HOST,
    port: dbUrlConfig?.port || process.env.DB_PORT || 5432,
    dialect: dbUrlConfig?.dialect || 'postgres',
    logging: false,
    pool: {
      max: 20,
      min: 0,
      acquire: 30000,
      idle: 10000
    },
    dialectOptions: {
      ssl: process.env.DB_SSL === 'true' ? {
        require: true,
        rejectUnauthorized: false
      } : false
    }
  }
}; 