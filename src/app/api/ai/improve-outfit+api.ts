import { assertAppKey, fail, missingKeyResponse, ok, optionsResponse } from "@/lib/ai-bff/ai-bff.utils";

type InventoryItem = {
  id: string;
  name: string;
  category: string;
  subcategory: string;
  colors: { name: string; hex: string }[];
  styles: string[];
  seasons: string[];
};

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

  const body = (await request.json()) as {
    garmentIds?: string[];
    inventory?: InventoryItem[];
  };

  const inventory = body.inventory ?? [];
  const garmentIds = body.garmentIds ?? [];
  if (inventory.length === 0 || garmentIds.length === 0) {
    return fail(["Select an outfit with garments from your wardrobe"]);
  }

  const inventoryIds = new Set(inventory.map((item) => item.id));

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
          name: "outfit_improvements",
          schema: {
            type: "object",
            additionalProperties: false,
            properties: {
              suggestions: {
                type: "array",
                items: {
                  type: "object",
                  additionalProperties: false,
                  properties: {
                    action: { type: "string", enum: ["replace", "add", "remove"] },
                    garmentId: { type: "string" },
                    replacementId: { type: ["string", "null"] },
                    reason: { type: "string" },
                  },
                  required: ["action", "garmentId", "replacementId", "reason"],
                },
              },
            },
            required: ["suggestions"],
          },
        },
      },
      messages: [
        {
          role: "user",
          content: `Suggest up to 3 improvements for this outfit using ONLY ids from the inventory. Current garment ids: ${JSON.stringify(garmentIds)}. Inventory: ${JSON.stringify(inventory)}. For add, garmentId is the garment to add. For replace, garmentId is the current garment and replacementId is the new one. For remove, garmentId is the garment to remove.`,
        },
      ],
    }),
  });

  if (!response.ok) {
    return fail(["Could not get improvements"], 502);
  }

  const data = (await response.json()) as { choices?: { message?: { content?: string } }[] };
  const content = data.choices?.[0]?.message?.content;
  if (!content) {
    return fail(["No suggestions were returned"], 502);
  }

  const parsed = JSON.parse(content) as {
    suggestions?: { action: "replace" | "add" | "remove"; garmentId: string; replacementId?: string | null; reason: string }[];
  };

  const suggestions = (parsed.suggestions ?? []).filter((suggestion) => {
    if (!inventoryIds.has(suggestion.garmentId) && suggestion.action !== "remove") {
      return suggestion.action === "add" ? inventoryIds.has(suggestion.garmentId) : garmentIds.includes(suggestion.garmentId);
    }
    if (suggestion.action === "replace") {
      return Boolean(suggestion.replacementId && inventoryIds.has(suggestion.replacementId));
    }
    if (suggestion.action === "remove") {
      return garmentIds.includes(suggestion.garmentId);
    }
    return inventoryIds.has(suggestion.garmentId);
  });

  return ok({
    suggestions: suggestions.map((suggestion) => ({
      action: suggestion.action,
      garmentId: suggestion.garmentId,
      replacementId: suggestion.replacementId ?? undefined,
      reason: suggestion.reason,
    })),
  });
}
