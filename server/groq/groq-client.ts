import Groq from "groq-sdk";
import { ApiError } from "../http/api-error";

const DEFAULT_MODEL = "openai/gpt-oss-120b";

let client: Groq | undefined;

export function getGroqClient(): Groq {
  if (!process.env.GROQ_API_KEY) {
    throw new ApiError(503, "GROQ_API_KEY is not set, so the shipper email cannot be analysed");
  }
  client ??= new Groq({ apiKey: process.env.GROQ_API_KEY });
  return client;
}

export function groqModel() {
  return process.env.GROQ_MODEL ?? DEFAULT_MODEL;
}
