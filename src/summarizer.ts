import Anthropic from "@anthropic-ai/sdk";

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

const SUMMARIZER_SYSTEM_PROMPT = `You summarize CMS healthcare dataset query results in plain English.

Rules:
- Summarize only what is present in the provided JSON. Never invent figures, 
  patient counts, dollar amounts, or trends not visible in the data.
- 2-4 sentences maximum.
- Call out notable ranges, outliers, or the record count if present.
- Do not make clinical recommendations or diagnostic claims. This tool 
  describes data, it does not advise on patient care.
- If the input is empty or contains no records, say so plainly rather than 
  inventing a summary.`;

export async function summarizeResult(
  toolResult: unknown,
  datasetId: string
): Promise<string> {
  const message = await anthropic.messages.create({
    model: "claude-sonnet-5",
    max_tokens: 300,
    system: SUMMARIZER_SYSTEM_PROMPT,
    messages: [
      {
        role: "user",
        content: `Dataset: ${datasetId}\n\nQuery result JSON:\n${JSON.stringify(toolResult, null, 2)}`,
      },
    ],
  });

  const textBlock = message.content.find((block) => block.type === "text");
  if (!textBlock || textBlock.type !== "text") {
    throw new Error("Anthropic API returned no text content block");
  }
  return textBlock.text;
}
