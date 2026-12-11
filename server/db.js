import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import mongoose from 'mongoose';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

let embeddedMongo = null;

function maskUri(uri) {
  return uri.replace(/\/\/([^:]+):([^@]+)@/, '//$1:****@');
}

export async function connectDB() {
  const configuredUri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/pet_shelter';
  const isAtlas = configuredUri.startsWith('mongodb+srv://');

  if (isAtlas) {
    // Cloud mode: connect to MongoDB Atlas only. Never silently fall back to a local DB,
    // otherwise data would be written somewhere other than the cloud cluster.
    await mongoose.connect(configuredUri, {
      dbName: process.env.MONGODB_DB || 'pet_shelter',
      serverSelectionTimeoutMS: 15000,
    });
    console.log(`[MongoDB] Connected to MongoDB Atlas cloud cluster: ${maskUri(configuredUri)}`);
    console.log(`[MongoDB] Database: ${mongoose.connection.name}`);
    return configuredUri;
  }

  try {
    await mongoose.connect(configuredUri, { serverSelectionTimeoutMS: 2500 });
    console.log(`[MongoDB] Connected to MongoDB: ${maskUri(configuredUri)}`);
    return configuredUri;
  } catch {
    console.log('[MongoDB] No running MongoDB found at MONGODB_URI — launching persistent local WiredTiger MongoDB...');
  }

  const { MongoMemoryServer } = await import('mongodb-memory-server');
  const dbPath = path.join(__dirname, 'data', 'db');
  fs.mkdirSync(dbPath, { recursive: true });

  embeddedMongo = await MongoMemoryServer.create({
    instance: { port: 27017, dbName: 'pet_shelter', dbPath, storageEngine: 'wiredTiger' },
  });

  const fullUri = `${embeddedMongo.getUri()}pet_shelter`;
  await mongoose.connect(fullUri);
  console.log(`[MongoDB] Local MongoDB running at ${fullUri} (data at ${dbPath})`);
  return fullUri;
}

export function getDbInfo() {
  const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/pet_shelter';
  return {
    mode: uri.startsWith('mongodb+srv://') ? 'atlas' : 'local',
    uri: maskUri(uri),
    database: mongoose.connection.name,
    host: mongoose.connection.host,
  };
}

export async function stopDB() {
  await mongoose.disconnect().catch(() => {});
  if (embeddedMongo) await embeddedMongo.stop().catch(() => {});
}
