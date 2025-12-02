import { tools } from "./tools";

export type ToolName = keyof typeof tools;

export const executeTools = async (name: string, args: any) => {
    const tool = tools[name as ToolName];

    if (!tool) {
        return "Sorry, this tool is not ready yet. Suggest available tools and let the user choose.";
    }

    const execute = tool.execute!;

    const result = await execute(args as any, {
        toolCallId: "",
        messages: [],
    });

    return String(result);

};
