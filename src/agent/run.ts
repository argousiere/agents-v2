import "dotenv/config";

import { generateText, type ModelMessage } from "ai";
import { anthropic } from "@ai-sdk/anthropic";
import { SYSTEM_PROMPT } from "./system/prompt";
import type { AgentCallbacks } from "../types";

const MODEL_NAME = "claude-sonnet-4-5-20250929";

export const run = async (userMessage: string, conversationHistory: ModelMessage[] = [], callbacks?: AgentCallbacks) => {
    const { text } = await generateText({
        model: anthropic(MODEL_NAME),
        prompt: userMessage,
        system: SYSTEM_PROMPT,
    });

    console.log(text);
};

run("Hi, my name is argousiere");
