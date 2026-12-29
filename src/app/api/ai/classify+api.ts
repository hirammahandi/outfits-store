import { classifyResultSchema } from "@/features/garments/schemas/garments.schema";
import { assertAppKey, fail, missingKeyResponse, ok, optionsResponse, readImagePayload } from "@/lib/ai-bff/ai-bff.utils";

export function OPTIONS() {
  return optionsResponse();
}

export async function POST(request: Request) {
  const unauthorized = assertAppKey(request);
  if (unauthorized) {
    return unauthorized;
  }

  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    return missingKeyResponse("OpenAI");
  }

  const payload = await readImagePayload(request);
  if ("error" in payload && payload.error) {
    return payload.error;
  }

  const response = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: "gpt-4o-mini",
      response_format: {
        type: "json_schema",
        json_schema: {
          name: "garment_classification",
          schema: {
            type: "object",
            additionalProperties: false,
            properties: {
              name: { type: "string" },
              category: {
                type: "string",
                enum: ["tops", "bottoms", "outerwear", "one-pieces", "shoes", "accessories", "sportswear"],
              },
              subcategory: { type: "string" },
              colors: {
                type: "array",
                items: {
                  type: "object",
                  additionalProperties: false,
                  properties: { name: { type: "string" }, hex: { type: "string" } },
                  required: ["name", "hex"],
                },
              },
              pattern: { type: ["string", "null"] },
              material: { type: ["string", "null"] },
              styles: { type: "array", items: { type: "string" } },
              seasons: { type: "array", items: { type: "string" } },
              occasions: { type: "array", items: { type: "string" } },
              fit: { type: ["string", "null"] },
              formality: { type: ["number", "null"] },
            },
            required: [
              "name",
              "category",
              "subcategory",
              "colors",
              "pattern",
              "material",
              "styles",
              "seasons",
              "occasions",
              "fit",
              "formality",
            ],
          },
        },
      },
      messages: [
        {
          role: "user",
          content: [
            {
              type: "text",
              text: "Classify the clothing item. Use English enum values for category. If material or brand cannot be determined, use null for material. Return JSON only.",
            },
            {
              type: "image_url",
              image_url: { url: `data:image/jpeg;base64,${payload.imageBase64}` },
            },
          ],
        },
      ],
    }),
  });

  if (!response.ok) {
    return fail(["Could not classify the garment"], 502);
  }

  const data = (await response.json()) as { choices?: { message?: { content?: string } }[] };
  const content = data.choices?.[0]?.message?.content;
  if (!content) {
    return fail(["Classification returned no data"], 502);
  }

  let parsedJson: unknown;
  try {
    parsedJson = JSON.parse(content);
  } catch {
    return fail(["Classification format is invalid"], 502);
  }

  const parsed = classifyResultSchema.safeParse(parsedJson);
  if (!parsed.success) {
    return fail(["Classification format is invalid"], 502);
  }

  return ok(parsed.data);
}
