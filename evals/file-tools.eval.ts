import { evaluate } from "@lmnr-ai/lmnr";
<<<<<<< HEAD
import {
  toolsSelected,
  toolsAvoided,
  toolSelectionScore,
} from "./evaluators.ts";
import type { EvalData, EvalTarget } from "./types.ts";
import dataset from "./data/file-tools.json" with { type: "json" };
import { singleTurnWithMocks } from "./executors.ts";

/**
 * File Tools Selection Evaluation
 *
 * Tests whether the LLM correctly selects file-related tools
 * (readFile, writeFile, listFiles, deleteFile) based on user prompts.
 *
 * Categories:
 * - golden: Must select specific expected tools
 * - secondary: Likely selects certain tools, scored on precision/recall
 * - negative: Must NOT select any file tools
 */

// Executor that runs single-turn tool selection with mocked tools
const executor = async (data: EvalData) => {
  return singleTurnWithMocks(data);
};

// Run the evaluation
evaluate({
  data: dataset as Array<{ data: EvalData; target: EvalTarget }>,
  executor,
  evaluators: {
    // For golden prompts: did it select all expected tools?
    toolsSelected: (output, target) => {
      if (target?.category !== "golden") return 1; // Skip for non-golden
      return toolsSelected(output, target);
    },
    // For negative prompts: did it avoid forbidden tools?
    toolsAvoided: (output, target) => {
      if (target?.category !== "negative") return 1; // Skip for non-negative
      return toolsAvoided(output, target);
    },
    // For secondary prompts: precision/recall score
    selectionScore: (output, target) => {
      if (target?.category !== "secondary") return 1; // Skip for non-secondary
      return toolSelectionScore(output, target);
    },
  },
  config: {
    projectApiKey: process.env.LMNR_API_KEY,
  },
  groupName: "file-tools-selection",
});
=======
import { toolSelectionScore } from "./evaluators";

import type { EvalData, EvalTarget, SingleTurnResult } from "./types";

import dataset from "./data/file-tools.json" with { type: "json" };

import { singleTurnExecutorWithMocks } from "./executors";

const executor = async (data: EvalData) => {
    return singleTurnExecutorWithMocks(data);
};

evaluate({
    data: dataset as any,
    executor,
    evaluators: {
        selectionScore: (output: any, target: any) => {
            if (target.category === "secondary") {
                return 1;
            }

            return toolSelectionScore(output, target);
        }
    },
    // name to be given to an experiment
    groupName: "file-tools-selection"
});

>>>>>>> 35a0e53 ([workshop] Implement)
