import "server-only";
import { requireAdminPage } from "../auth/current-user";
import { listLlmCalls } from "./llm-call-queries";
import type { LlmCallEntry } from "./types";

export async function listLlmCallsForAdmin(): Promise<LlmCallEntry[]> {
  await requireAdminPage();
  return listLlmCalls();
}
