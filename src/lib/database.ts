
import dns from "node:dns";
import { randomUUID } from "node:crypto";
import { MongoClient, type Collection } from "mongodb";
import type { Analysis } from "./types";
import type { Report } from "./feasibility";

// Use Google DNS for MongoDB SRV record resolution.
dns.setServers(["8.8.8.8", "8.8.4.4"]);

type Session = {
  _id: string;
  sources: string[];
  feasibility?: Report;
  feasibilitySourceCount?: number;
  analysis?: Analysis;
  createdAt: Date;
  updatedAt: Date;
};

let connection: Promise<MongoClient> | undefined;

async function sessions(): Promise<Collection<Session> | null> {
  const uri = process.env.MONGODB_URI;

  if (!uri || uri.startsWith("DUMMY_")) {
    console.warn("[MongoDB] Connection URI is missing or invalid.");
    return null;
  }

  if (!connection) {
    const client = new MongoClient(uri, {
      serverSelectionTimeoutMS: 15000,
    });

    connection = client.connect().catch((error) => {
      connection = undefined;
      console.error("[MongoDB] Connection failed:", error);
      throw error;
    });
  }

  const client = await connection;

  return client
    .db(process.env.MONGODB_DB || "briefready")
    .collection<Session>("sessions");
}

export async function saveSession(
  sources: string[],
  sessionId: string = randomUUID(),
  fields: {
    feasibility?: Report;
    feasibilitySourceCount?: number;
    analysis?: Analysis;
  } = {},
) {
  try {
    const collection = await sessions();

    if (!collection) {
      return {
        sessionId,
        storageWarning:
          "MongoDB is not configured. This check was not saved to the database.",
      };
    }

    const now = new Date();

    await collection.updateOne(
      { _id: sessionId },
      {
        $set: {
          sources,
          ...fields,
          updatedAt: now,
        },
        $setOnInsert: {
          createdAt: now,
        },
      },
      { upsert: true },
    );

    console.log(`[MongoDB] Successfully saved session: ${sessionId}`);

    return {
      sessionId,
      storageWarning: undefined,
    };
  } catch (error) {
    console.error("[MongoDB] Save failed:", error);

    return {
      sessionId,
      storageWarning:
        "MongoDB could not save this check. You can continue and try again.",
    };
  }
}

export async function getSessions(sessionIds: string[]) {
  try {
    const collection = await sessions();

    if (!collection || sessionIds.length === 0) {
      return [];
    }

    const results = await collection
      .find({ _id: { $in: sessionIds } })
      .sort({ updatedAt: -1 })
      .project({
        sources: 1,
        analysis: 1,
        feasibility: 1,
        updatedAt: 1,
      })
      .toArray();

    console.log(`[MongoDB] Retrieved ${results.length} session(s).`);

    return results;
  } catch (error) {
    console.error("[MongoDB] Retrieval failed:", error);

    return null;
  }
}
