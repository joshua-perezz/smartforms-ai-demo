import {
  CopilotRuntime,
  OpenAIAdapter,
  copilotRuntimeNextJSAppRouterEndpoint,
} from "@copilotkit/runtime";
import { NextRequest } from "next/server";

const serviceAdapter = new OpenAIAdapter({
  model: "gpt-4",
  apiKey: process.env.OPENAI_API_KEY,
});
const runtime = new CopilotRuntime();

// Create endpoint handler once
const { handleRequest } = copilotRuntimeNextJSAppRouterEndpoint({
  runtime,
  serviceAdapter,
  endpoint: "/api/copilotkit",
});

export const POST = async (req: NextRequest) => {
  try {
    return await handleRequest(req);
  } catch (error) {
    // Log error for debugging but don't expose internal details
    if (error instanceof Error && !error.message.includes("forwardedProps")) {
      console.error("CopilotKit error:", error.message);
    }
    
    // Return a proper error response
    return new Response(
      JSON.stringify({ error: "Internal server error" }),
      {
        status: 500,
        headers: { "Content-Type": "application/json" },
      }
    );
  }
};
