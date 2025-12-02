import { streamText, tool, type ModelMessage } from "ai";
import { anthropic } from "@ai-sdk/anthropic";
import { getTracer } from "@lmnr-ai/lmnr";
import { tools } from "./tools/index.ts";
import { executeTool } from "./executeTool.ts";
import { SYSTEM_PROMPT } from "./system/prompt.ts";
import { Laminar } from "@lmnr-ai/lmnr";
import type { AgentCallbacks, ToolCallInfo } from "../types.ts";

import { filterCompatibleMessages } from "./system/filterMessages.ts";

const MODEL_NAME = "claude-sonnet-4-5-20250929";

Laminar.initialize({
  projectApiKey: process.env.LMNR_API_KEY,
});

Laminar.initialize({
    projectApiKey: process.env.LMNR_PROJECT_API_KEY
});

export async function runAgent(
  userMessage: string,
  conversationHistory: ModelMessage[],
  callbacks: AgentCallbacks,
): Promise<ModelMessage[]> {
  const workingHistory = filterCompatibleMessages(conversationHistory);

  const messages: ModelMessage[] = [
    { role: "system", content: SYSTEM_PROMPT },
    ...workingHistory,
    { role: "user", content: userMessage },
  ];

  let fullResponse = "";

  while (true) {
    const result = streamText({
      model: anthropic(MODEL_NAME),
      messages,
      tools,
      experimental_telemetry: {
        isEnabled: true,
        tracer: getTracer()
      }
    })

    const toolCalls: ToolCallInfo[] = [];
    let currentText = "";
    let streamError: Error | null = null;

    try {
      for await (const chunk of result.fullStream) {
        if (chunk.type === "text-delta") {
          currentText += chunk.text;
          callbacks.onToken(chunk.text);
        }

        if (chunk.type === "tool-call") {
          const input: any = "input" in chunk ? chunk.input : {};

          toolCalls.push({
            toolCallId: chunk.toolCallId,
            toolName: chunk.toolName,
            args: input as any,
          });

          callbacks.onToolCallEnd(chunk.toolName, input);
        }
      }

    } catch (e) {
      streamError = e as Error;

      if (!currentText && !streamError.message.includes("No output generated")) {
        throw streamError;
      }

      fullResponse += currentText;

      if (streamError && !currentText) {
        fullResponse = "There was an issue."
        callbacks.onToken(fullResponse);
      }

      const finishReason = await result.finishReason;

      if (finishReason !== "tool-calls" || toolCalls.length === 0) {
        const responseMessages = await result.response;
        messages.push(...responseMessages.messages);

        for (const toolCall of toolCalls) {

        }
      }
    }
  }

}
