import "dotenv/config";

import { generateText, stepCountIs, type ModelMessage } from "ai";
import { anthropic } from "@ai-sdk/anthropic";
import { SYSTEM_PROMPT } from "./system/prompt";
import type { AgentCallbacks } from "../types";
import { getTracer, Laminar } from "@lmnr-ai/lmnr";
import { tools } from "./tools";

const MODEL_NAME = "claude-sonnet-4-5-20250929";

Laminar.initialize({
    projectApiKey: process.env.LMNR_PROJECT_API_KEY
});

export const runAgent = async (
    userMessage: string, 
    conversationHistory: ModelMessage[] = [], 
    callbacks?: AgentCallbacks): Promise<any> => {
    const { text } = await generateText({
        model: anthropic(MODEL_NAME),
        prompt: userMessage,
        system: SYSTEM_PROMPT,
        tools,
        experimental_telemetry: {
            isEnabled: true,
            tracer: getTracer(),
        },
        stopWhen: stepCountIs(2)
    });

    await Laminar.flush();

    console.log(text);
};

runAgent("Hi, my name is argousiere. What is the current date and time?");
