import { Suspense } from "react";
import { listLlmCallsForAdmin } from "@/server/llm-calls/llm-call-access";
import { LlmCallList } from "../components/llm-call-list";
import { LoadingText } from "../components/loading-text";

export default function LlmCallsPage() {
  return (
    <>
      <div className="mb-6">
        <h1 className="text-2xl font-semibold">LLM calls</h1>
        <p className="mt-1 text-sm text-zinc-500">
          Every request sent to the LLM, with the prompt and the output it returned. Newest first.
        </p>
      </div>
      <Suspense fallback={<LoadingText>Loading LLM calls…</LoadingText>}>
        <LlmCalls />
      </Suspense>
    </>
  );
}

async function LlmCalls() {
  return <LlmCallList calls={await listLlmCallsForAdmin()} />;
}
