export class Translator {
  private url = "http://192.168.0.106:1234";
  private model = "saiga_yandexgpt_8b_gguf";

  constructor() {}

  async translate(text: string): Promise<string> {
    try {
      const body = { model: this.model, temperature: 0.7, messages: [{ role: "user", content: text }] };
      const response = await fetch(`${this.url}/v1/chat/completions`, {
        method: "POST",
        headers: {
          "User-Agent": "MCP is/translator ",
          "Content-Type": "application/json",
        },
        body: JSON.stringify(body),
      });
      const data = await response.json();

      if (data?.choices[0]) {
        return data.choices[0].message.content;
      }

      console.error(data);
      throw new Error(`failed to parse model response`);
    } catch (err) {
      console.error(`failed to fetch: ${err}`);
      throw new Error(`failed to fetch model response`);
    }
  }
}
