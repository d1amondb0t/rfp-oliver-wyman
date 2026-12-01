import "server-only";
import { desc, eq } from "drizzle-orm";
import { getDb } from "../db/client";
import { customers, llmCalls, rfps } from "../db/schema";
import type { LlmCallEntry, NewLlmCall } from "./types";

export function insertLlmCall(call: NewLlmCall) {
  getDb().insert(llmCalls).values(call).run();
}

export function listLlmCalls(): LlmCallEntry[] {
  return getDb()
    .select({
      id: llmCalls.id,
      createdAt: llmCalls.createdAt,
      callType: llmCalls.callType,
      rfpId: llmCalls.rfpId,
      systemPrompt: llmCalls.systemPrompt,
      userPrompt: llmCalls.userPrompt,
      output: llmCalls.output,
      error: llmCalls.error,
      customer: { id: customers.id, name: customers.name },
    })
    .from(llmCalls)
    .innerJoin(rfps, eq(rfps.id, llmCalls.rfpId))
    .innerJoin(customers, eq(customers.id, rfps.customerId))
    .orderBy(desc(llmCalls.id))
    .all();
}
