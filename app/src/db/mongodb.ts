import { MongoClient, Db } from 'mongodb';

let db: Db | null = null;

export const connectToMongoDB = async (): Promise<Db> => {
  if (db) {
    return db;
  }
  console.log('Connecting to MongoDB...');
  const mongoUrl = process.env.MONGODB_URL || 'mongodb://localhost:27017';
  const dbName = process.env.MONGODB_DB_NAME || 'express_app';

  const client = new MongoClient(mongoUrl);
  await client.connect();

  db = client.db(dbName);
  console.log('Connected to MongoDB');

  return db;
};

export const getDatabase = (): Db => {
  if (!db) {
    throw new Error('Database not initialized. Call connectToMongoDB first.');
  }
  return db;
};
