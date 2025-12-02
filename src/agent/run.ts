import "dotenv/config";

import { generateText, stepCountIs, type ModelMessage } from "ai";
import { anthropic } from "@ai-sdk/anthropic";
import { SYSTEM_PROMPT } from "./system/prompt";
import type { AgentCallbacks } from "../types";
import { tools } from "./tools";
import { executeTools } from "./executeTools";

const MODEL_NAME = "claude-sonnet-4-5-20250929";

export const runAgent = async (userMessage: string, conversationHistory: ModelMessage[] = [], callbacks?: AgentCallbacks) => {
    const { text, toolCalls, toolResults } = await generateText({
        model: anthropic(MODEL_NAME),
        prompt: userMessage,
        system: SYSTEM_PROMPT,
        tools,
        stopWhen: stepCountIs(2)
    });

    toolCalls.forEach(async (toolCall) => {
        const result = await executeTools(toolCall.toolName, toolCall.input);

        console.log(result);
    });

    console.log("Text:", text);
    console.log("Tool calls:", toolCalls);
    console.log("Tool results:", toolResults);
};

await runAgent("Hi, my name is argousiere. What is the current time?");
