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
    occasion?: string;
    season?: string;
    style?: string;
    anchorGarmentId?: string;
    inventory?: InventoryItem[];
  };

  const inventory = body.inventory ?? [];
  if (inventory.length === 0) {
    return fail(["Add garments to your wardrobe before requesting an outfit"]);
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
          name: "stylist_outfits",
          schema: {
            type: "object",
            additionalProperties: false,
            properties: {
              outfits: {
                type: "array",
                items: {
                  type: "object",
                  additionalProperties: false,
                  properties: {
                    name: { type: "string" },
                    garmentIds: { type: "array", items: { type: "string" } },
                  },
                  required: ["name", "garmentIds"],
                },
              },
            },
            required: ["outfits"],
          },
        },
      },
      messages: [
        {
          role: "user",
          content: `Create up to 3 outfits using ONLY garment ids from this inventory. Occasion: ${body.occasion ?? "casual"}. Season: ${body.season ?? "any"}. Style: ${body.style ?? "casual"}. Anchor garment id: ${body.anchorGarmentId ?? "none"}. Prefer a top and a bottom, or a one-piece, plus shoes when available. Inventory: ${JSON.stringify(inventory)}`,
        },
      ],
    }),
  });

  if (!response.ok) {
    return fail(["Could not generate outfits"], 502);
  }

  const data = (await response.json()) as { choices?: { message?: { content?: string } }[] };
  const content = data.choices?.[0]?.message?.content;
  if (!content) {
    return fail(["The stylist returned no proposals"], 502);
  }

  const parsed = JSON.parse(content) as { outfits?: { name: string; garmentIds: string[] }[] };
  const outfits = (parsed.outfits ?? [])
    .map((outfit) => ({
      name: outfit.name,
      garmentIds: outfit.garmentIds.filter((id) => inventoryIds.has(id)),
    }))
    .filter((outfit) => outfit.garmentIds.length > 0);

  return ok({ outfits });
}
