import z from "zod";
import type {
  EvalData,
  SingleTurnResult,
  MultiTurnEvalData,
  MultiTurnResult,
} from "./types.ts";
import { buildMessages } from "./utils.ts";
import { generateText, stepCountIs, tool, type ToolSet } from "ai";
import { anthropic } from "@ai-sdk/anthropic";

const MODEL_NAME = "claude-sonnet-4-5-20250929";

interface ToolDefinition {
  [toolName: string]: {
    description: string;
    parameters: z.ZodObject,
  }
}

const TOOL_DEFINITIONS: ToolDefinition = {
  readFile: {
    description: "Read the contents of a file at the specified path",
    parameters: z.object({
      path: z.string().describe("the path to the file that you want to read"),
    }),
  },
  writeFile: {
    description: "Write content to the file at a specified path",
    parameters: z.object({
      path: z.string().describe("the path to the file you want to write to"),
    }),
  },
  listFiles: {
    description: "List all the files in a directory",
    parameters: z.object({
      path: z.string().describe("the path to the directory you want to list files of"),
    })
  },
  deleteFile: {
    description: "Delete a file at the specified path",
    parameters: z.object({
      path: z.string().describe("the path to the file you want to delete"),
    })
  },
  runCommand: {
    description: "Execute a shell command and return its output",
    parameters: z.object({
      command: z.string().describe("the shell command to execute")
    })
  }
};

export const singleTurnExecutorWithMocks = async (data: EvalData) => {
  const messages = buildMessages(data);

  const tools: ToolSet = {};

  for (const toolName of data.tools) {
    const def = TOOL_DEFINITIONS[toolName];

    if (def) {
      tools[toolName] = tool({
        description: def.description,
        inputSchema: def.parameters,
      });
    }
  }

  const { toolCalls } = await generateText({
    model: anthropic(data.config?.model ?? MODEL_NAME),
    messages,
    tools,
    stopWhen: stepCountIs(1),
    temperature: data?.config?.temperature ?? undefined
  });

  const calls = toolCalls.map(toolCall => ({
    toolName: toolCall.toolName,
    args: "args" in toolCall ? toolCall.args : {},
  }));

  const toolNames = toolCalls.map(toolCall => toolCall.toolName);

  return {
    toolCalls,
    toolNames,
    selectedAny: toolNames.length > 0
  }
}
