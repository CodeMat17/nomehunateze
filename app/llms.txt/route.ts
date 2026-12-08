import { buildLlmsTxt, textResponse } from "@/lib/llms"

export const revalidate = false // refreshed only by dashboard saves (see lib/cms.ts)

export async function GET() {
  return textResponse(await buildLlmsTxt(false))
}
