import { z } from "zod";

export const explanationSchema = z.object({
    overview: z.string().describe("A brief, concise overview of what the code does"),
    lineByLine: z.array(z.object({
        line: z.union([z.number(), z.string()]).describe("Line number or range"),
        code: z.string().describe("The snippet of code"),
        explanation: z.string().describe("Concise explanation of this line")
    })).describe("Line by line breakdown of the code"),
    algorithm: z.string().describe("Explanation of the underlying algorithm"),
    executionSteps: z.array(z.string()).describe("Step by step execution flow"),
    complexity: z.object({
        time: z.string().describe("Big O time complexity notation like O(N)"),
        timeExplanation: z.string().describe("Why the time complexity is what it is"),
        space: z.string().describe("Big O space complexity notation like O(1)"),
        spaceExplanation: z.string().describe("Why the space complexity is what it is")
    }),
    bugs: z.array(z.string()).describe("List of potential bugs or edge cases not handled. Empty array if none."),
    optimization: z.string().describe("How the code could be optimized further"),
    pseudocode: z.string().describe("A pseudocode representation of the logic")
});

export type ExplanationData = z.infer<typeof explanationSchema>;
