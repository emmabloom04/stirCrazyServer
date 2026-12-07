import { MongoClient, ServerApiVersion } from 'mongodb';
import { config } from '../config/env.mts';

// Create a MongoClient with a MongoClientOptions object to set the Stable API version
let _db: MongoClient | null = null;

const initDb = async (): Promise<void> => {
  if (_db) {
    console.log('Db is already initialized!');
    return;
  }

  if (!config.mongoUri) {
    throw new Error('MONGO_URI must be set before connecting to MongoDB.');
  }
  if (!config.mongoDatabase) {
    throw new Error('MONGO_DATABASE must be set before connecting to MongoDB.');
  }

  const client = new MongoClient(config.mongoUri, {
    serverApi: {
      version: ServerApiVersion.v1,
      strict: true,
      deprecationErrors: true,
    },
  });

  await client.connect();
  try {
    const db = client.db(config.mongoDatabase);
    const recipesExists = await db
      .listCollections({ name: 'recipes' }, { nameOnly: true })
      .hasNext();
    if (recipesExists) {
      const recipes = db.collection('recipes');
      const renamedRecipes = await recipes.updateMany(
        { visability: { $exists: true }, visibility: { $exists: false } },
        { $rename: { visability: 'visibility' } },
      );
      const cleanedRecipes = await recipes.updateMany(
        { visability: { $exists: true }, visibility: { $exists: true } },
        { $unset: { visability: '' } },
      );
      const migratedRecipeCount =
        renamedRecipes.modifiedCount + cleanedRecipes.modifiedCount;
      if (migratedRecipeCount > 0) {
        console.log(`Migrated visibility field on ${migratedRecipeCount} recipe(s).`);
      }
    }

    await db.collection('users').createIndex({ email: 1 }, { unique: true });
    await db.collection('sessions').createIndex(
      { tokenHash: 1 },
      { unique: true },
    );
    await db.collection('sessions').createIndex(
      { expiresAt: 1 },
      { expireAfterSeconds: 0 },
    );
    _db = client;
  } catch (error) {
    await client.close();
    throw error;
  }
  console.log('Connected to MongoDB!');
};

const getDb = () => {
  if (!_db || !config.mongoDatabase) {
    throw Error('Db not initialized');
  }
  return _db.db(config.mongoDatabase);
};

const closeDb = async () => {
  if (_db) {
    try {
      await _db.close();
    } finally {
      _db = null;
    }
  }
};

export default {
  initDb,
  getDb,
  closeDb,
};