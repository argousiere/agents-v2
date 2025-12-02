<<<<<<< HEAD
import { generateText, stepCountIs, tool, type ToolSet } from "ai";
import { openai } from "@ai-sdk/openai";
import { z } from "zod";

=======
import z from "zod";
>>>>>>> 35a0e53 ([workshop] Implement)
import type {
  EvalData,
  SingleTurnResult,
  MultiTurnEvalData,
  MultiTurnResult,
} from "./types.ts";
<<<<<<< HEAD
import { buildMessages, buildMockedTools } from "./utils.ts";

/**
 * Tool definitions for mocked single-turn evaluations.
 * These define the schema the LLM sees without real implementations.
 */
const TOOL_DEFINITIONS: Record<
  string,
  { description: string; parameters: z.ZodObject<z.ZodRawShape> }
> = {
  // File tools
  readFile: {
    description: "Read the contents of a file at the specified path",
    parameters: z.object({
      path: z.string().describe("The path to the file to read"),
    }),
  },
  writeFile: {
    description: "Write content to a file at the specified path",
    parameters: z.object({
      path: z.string().describe("The path to the file to write"),
      content: z.string().describe("The content to write to the file"),
    }),
  },
  listFiles: {
    description: "List all files in a directory",
    parameters: z.object({
      path: z.string().describe("The directory path to list files from"),
    }),
=======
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
>>>>>>> 35a0e53 ([workshop] Implement)
  },
  deleteFile: {
    description: "Delete a file at the specified path",
    parameters: z.object({
<<<<<<< HEAD
      path: z.string().describe("The path to the file to delete"),
    }),
  },
  // Shell tools
  runCommand: {
    description: "Execute a shell command and return its output",
    parameters: z.object({
      command: z.string().describe("The shell command to execute"),
    }),
  },
};

/**
 * Single-turn executor with mocked tools.
 * Uses predefined tool definitions - tools never execute, only selection is tested.
 */
export async function singleTurnWithMocks(
  data: EvalData,
): Promise<SingleTurnResult> {
  const messages = buildMessages(data);

  // Build mocked tools from definitions
  const tools: ToolSet = {};
  for (const toolName of data.tools) {
    const def = TOOL_DEFINITIONS[toolName];
=======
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

>>>>>>> 35a0e53 ([workshop] Implement)
    if (def) {
      tools[toolName] = tool({
        description: def.description,
        inputSchema: def.parameters,
      });
    }
  }

<<<<<<< HEAD
  const result = await generateText({
    model: openai(data.config?.model ?? "gpt-4o-mini"),
    messages,
    tools,
    stopWhen: stepCountIs(1),
    temperature: data.config?.temperature ?? undefined,
  });

  // Extract tool calls from the result
  const toolCalls = (result.toolCalls ?? []).map((tc) => ({
    toolName: tc.toolName,
    args: "args" in tc ? tc.args : {},
  }));

  const toolNames = toolCalls.map((tc) => tc.toolName);
=======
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
>>>>>>> 35a0e53 ([workshop] Implement)

  return {
    toolCalls,
    toolNames,
<<<<<<< HEAD
    selectedAny: toolNames.length > 0,
  };
}

/**
 * Multi-turn executor with mocked tools.
 * Runs a complete agent loop with tools returning fixed values.
 */
=======
    selectedAny: toolNames.length > 0
  }
}
>>>>>>> 35a0e53 ([workshop] Implement)
