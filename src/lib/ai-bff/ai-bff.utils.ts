import { createApiError, createApiSuccess, type ApiResponse } from "@/lib/query/api-response";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, x-app-key",
};

export const jsonResponse = <TData,>(payload: ApiResponse<TData>, status = payload.statusCode) =>
  Response.json(payload, { status, headers: corsHeaders });

export const optionsResponse = () => new Response(null, { headers: corsHeaders });

export const assertAppKey = (request: Request) => {
  const expected = process.env.AI_APP_KEY ?? "dev-app-key";
  const received = request.headers.get("x-app-key");
  if (received !== expected) {
    return jsonResponse(createApiError(["Unauthorized"], 401, "Unauthorized"), 401);
  }
  return null;
};

export const missingKeyResponse = (provider: string) =>
  jsonResponse(createApiError([`Missing ${provider} key on the server`], 503, "Service unavailable"), 503);

export const ok = <TData,>(data: TData) => jsonResponse(createApiSuccess(data));

export const fail = (errors: string[], status = 400) => jsonResponse(createApiError(errors, status), status);

const MAX_BASE64_LENGTH = 8_000_000;

export const readImagePayload = async (request: Request) => {
  const body = (await request.json()) as { imageBase64?: string };
  if (!body.imageBase64) {
    return { error: fail(["Attach an image"]) };
  }
  if (body.imageBase64.length > MAX_BASE64_LENGTH) {
    return { error: fail(["The image is too large"], 413) };
  }
  return { imageBase64: body.imageBase64 };
};

export const arrayBufferToBase64 = (buffer: ArrayBuffer) => {
  const bytes = new Uint8Array(buffer);
  let binary = "";
  for (const byte of bytes) {
    binary += String.fromCharCode(byte);
  }
  return btoa(binary);
};

export const stripDataUri = (value: string) => {
  const commaIndex = value.indexOf(",");
  return value.startsWith("data:") && commaIndex >= 0 ? value.slice(commaIndex + 1) : value;
};
