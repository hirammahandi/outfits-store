import {
  arrayBufferToBase64,
  assertAppKey,
  fail,
  missingKeyResponse,
  ok,
  optionsResponse,
  readImagePayload,
} from "@/lib/ai-bff/ai-bff.utils";

export function OPTIONS() {
  return optionsResponse();
}

export async function POST(request: Request) {
  const unauthorized = assertAppKey(request);
  if (unauthorized) {
    return unauthorized;
  }

  const apiKey = process.env.PHOTOROOM_API_KEY;
  if (!apiKey) {
    return missingKeyResponse("Photoroom");
  }

  const payload = await readImagePayload(request);
  if ("error" in payload && payload.error) {
    return payload.error;
  }

  const bytes = Uint8Array.from(atob(payload.imageBase64!), (char) => char.charCodeAt(0));
  const form = new FormData();
  form.append("image_file", new Blob([bytes], { type: "image/png" }), "garment.png");
  form.append("background.color", "FFFFFF");
  form.append("padding", "0.12");

  const response = await fetch("https://sdk.photoroom.com/v1/segment", {
    method: "POST",
    headers: { "x-api-key": apiKey },
    body: form,
  });

  if (!response.ok) {
    return fail(["Could not enhance the image"], 502);
  }

  const buffer = await response.arrayBuffer();
  return ok({ imageBase64: arrayBufferToBase64(buffer) });
}
