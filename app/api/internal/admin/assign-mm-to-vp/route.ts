import { NextResponse } from "next/server"
import { Redis } from "@upstash/redis"

const redis = new Redis({
  url: process.env.KV_REST_API_URL!,
  token: process.env.KV_REST_API_TOKEN!,
})

export async function POST(request: Request) {
  try {
    const { mmId, vpId } = await request.json()

    // Assign MM to VP
    await redis.lpush(`internal:eb:${vpId}:mms`, mmId)
    await redis.hset(mmId, { assignedToVP: vpId, assignedAt: new Date().toISOString() })

    return NextResponse.json({ success: true, message: "MM assigned to VP successfully" })
  } catch (error) {
    console.error("Error assigning MM to VP:", error)
    return NextResponse.json({ error: "Failed to assign MM to VP" }, { status: 500 })
  }
}
