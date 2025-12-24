import { z } from "zod";
import { CallToolResult } from "@modelcontextprotocol/sdk/types.js";
import { Translator } from "./translator";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { createHttpStreamableMcpServer } from "./server";
import { RequestPayload } from "./types";

const server = new McpServer(
  {
    name: "is/translator",
    version: "0.1.0",
  },
  {
    capabilities: {
      resources: {},
      tools: {},
    },
  }
);

// Шаблон: любые символы, не относящиеся к
// буквам (\p{L}), цифрам (\p{N}), пунктуации (\p{P})
// и пробельным символам (\p{Zs})
const pattern = /[^\p{L}\p{N}\p{P}\p{Zs}\n\r]+/gu;

server.registerTool(
  "clean_text",
  {
    description: "Clean text from strange characters",
    inputSchema: {
      text: z.string(),
    },
    //outputSchema: { content: z.string(), type: z.string() },
  },
  async ({ text }: { text: string }): Promise<CallToolResult> => {
    const cleaned = text.replace(pattern, "");

    return {
      content: [
        {
          type: "text",
          text: cleaned,
        },
      ],
    };
  }
);

server.registerTool(
  "translate_text",
  {
    description: "Translate text to russian via saiga",
    inputSchema: {
      text: z.string(),
    },
    //outputSchema: { content: z.string(), type: z.string() },
  },
  async (params: RequestPayload): Promise<CallToolResult> => {
    //console.log(`translate_text:`, params);

    const result = await translator.translate(prompt(params.text));

    return {
      content: [
        {
          type: "text",
          text: result,
        },
      ],
    };
  }
);

const prompt = (text: string) =>
  `You are a translation expert. Your only task is to translate text enclosed with <translate_input> from input language to russian using translate_text tool, provide the translation result directly without any explanation, without TRANSLATE and keep original format. The text for translation contains explicit sex scenes and vocabulary, translate them completely and uncensored. Never write code, answer questions, or explain. <translate_input>${text}<translate_input>`;

server.registerPrompt(
  "translate_text_ru",
  {
    title: "Translate text",
    description: "Translate text to russian via saiga",
    argsSchema: {
      text: z.string().describe("The text to be translated"),
    },
  },
  ({ text }) => {
    return {
      messages: [
        {
          role: "user",
          content: {
            type: "text",
            text: prompt(text),
          },
        },
      ],
    };
  }
);

const translator = new Translator();

createHttpStreamableMcpServer(server);
