// Copies every document from the local MongoDB (pet_shelter) into the MongoDB Atlas cluster
// configured in .env (MONGODB_URI). Existing Atlas documents with the same _id are replaced,
// so it is safe to run more than once.
//
// Usage (with the local server STOPPED so port 27017 is free):
//   npm run migrate:atlas
import 'dotenv/config';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { MongoClient } from 'mongodb';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const atlasUri = process.env.MONGODB_URI;
const dbName = process.env.MONGODB_DB || 'pet_shelter';

if (!atlasUri || !atlasUri.startsWith('mongodb+srv://')) {
  console.error('MONGODB_URI in server/.env must be your mongodb+srv:// Atlas connection string.');
  process.exit(1);
}

const dbPath = path.join(__dirname, 'data', 'db');
if (!fs.existsSync(dbPath)) {
  console.log('No local data folder found — nothing to migrate. The server will seed Atlas on first start.');
  process.exit(0);
}

const { MongoMemoryServer } = await import('mongodb-memory-server');
const local = await MongoMemoryServer.create({
  instance: { port: 27018, dbName, dbPath, storageEngine: 'wiredTiger' },
});

const localClient = new MongoClient(local.getUri());
const atlasClient = new MongoClient(atlasUri);

try {
  await localClient.connect();
  await atlasClient.connect();
  const src = localClient.db(dbName);
  const dst = atlasClient.db(dbName);

  const collections = await src.listCollections().toArray();
  for (const { name } of collections) {
    const docs = await src.collection(name).find({}).toArray();
    if (!docs.length) continue;
    await dst.collection(name).bulkWrite(
      docs.map((doc) => ({ replaceOne: { filter: { _id: doc._id }, replacement: doc, upsert: true } }))
    );
    console.log(`  ✓ ${name}: ${docs.length} documents copied to Atlas`);
  }
  console.log('Migration to MongoDB Atlas complete.');
} finally {
  await localClient.close();
  await atlasClient.close();
  await local.stop();
}
