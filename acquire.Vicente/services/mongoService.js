const { MongoClient, ObjectId } = require("mongodb");

const MONGO_URI = process.env.MONGO_URI || "mongodb://mongo:27017";
const DB_NAME = process.env.MONGO_DB || "energy_db";

let client;
let db;

async function connectMongo() {
  if (!client) {
    client = new MongoClient(MONGO_URI);
    await client.connect();
    db = client.db(DB_NAME);
    console.log("✅ MongoDB connected");
  }
  return db;
}

async function savePreparedSample(data) {
  const database = await connectMongo();
  const collection = database.collection("prepared_samples");
  
  const result = await collection.insertOne(data);
  return result.insertedId.toString();
}

module.exports = { savePreparedSample };