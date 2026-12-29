import {
  arrayBufferToBase64,
  assertAppKey,
  fail,
  missingKeyResponse,
  ok,
  optionsResponse,
  stripDataUri,
} from "@/lib/ai-bff/ai-bff.utils";

const FASHN_RUN_URL = "https://api.fashn.ai/v1/run";
const FASHN_STATUS_URL = "https://api.fashn.ai/v1/status";
const POLL_INTERVAL_MS = 2000;
const POLL_TIMEOUT_MS = 60000;

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const toDataUri = (imageBase64: string) =>
  imageBase64.startsWith("data:") ? imageBase64 : `data:image/jpeg;base64,${imageBase64}`;

const pollTryOn = async (predictionId: string, apiKey: string) => {
  const startedAt = Date.now();

  while (Date.now() - startedAt < POLL_TIMEOUT_MS) {
    const response = await fetch(`${FASHN_STATUS_URL}/${predictionId}`, {
      headers: { Authorization: `Bearer ${apiKey}` },
    });

    if (!response.ok) {
      throw new Error("status");
    }

    const payload = (await response.json()) as {
      status?: string;
      output?: string[];
      error?: { message?: string } | null;
    };

    if (payload.status === "completed") {
      return payload.output?.[0] ?? null;
    }

    if (payload.status === "failed") {
      throw new Error(payload.error?.message ?? "failed");
    }

    await wait(POLL_INTERVAL_MS);
  }

  throw new Error("timeout");
};

const runSingleTryOn = async (apiKey: string, personImage: string, garmentImage: string) => {
  const response = await fetch(FASHN_RUN_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model_name: "tryon-v1.6",
      inputs: {
        model_image: toDataUri(personImage),
        garment_image: toDataUri(garmentImage),
        category: "auto",
        garment_photo_type: "flat-lay",
        mode: "balanced",
        output_format: "png",
        return_base64: true,
      },
    }),
  });

  if (!response.ok) {
    throw new Error("run");
  }

  const payload = (await response.json()) as { id?: string; error?: string | null };
  if (!payload.id) {
    throw new Error(payload.error ?? "run");
  }

  const output = await pollTryOn(payload.id, apiKey);
  if (!output) {
    throw new Error("empty");
  }

  if (output.startsWith("data:") || !output.startsWith("http")) {
    return stripDataUri(output);
  }

  const imageResponse = await fetch(output);
  if (!imageResponse.ok) {
    throw new Error("download");
  }
  return arrayBufferToBase64(await imageResponse.arrayBuffer());
};

export function OPTIONS() {
  return optionsResponse();
}

export async function POST(request: Request) {
  const unauthorized = assertAppKey(request);
  if (unauthorized) {
    return unauthorized;
  }

  const apiKey = process.env.FASHN_API_KEY;
  if (!apiKey) {
    return missingKeyResponse("FASHN");
  }

  const body = (await request.json()) as {
    personImageBase64?: string;
    garmentImageBase64List?: string[];
  };

  if (!body.personImageBase64) {
    return fail(["Add a full-body photo in Settings"]);
  }
  if (!body.garmentImageBase64List?.length) {
    return fail(["The outfit has no garments to try on"]);
  }

  try {
    let currentPerson = body.personImageBase64;
    for (const garmentImage of body.garmentImageBase64List) {
      currentPerson = await runSingleTryOn(apiKey, currentPerson, garmentImage);
    }
    return ok({ imageBase64: currentPerson });
  } catch (error) {
    const reason = error instanceof Error ? error.message : "unknown";
    if (reason === "timeout") {
      return fail(["The virtual try-on took too long. Try again."], 504);
    }
    return fail(["Could not complete the virtual try-on"], 502);
  }
}
