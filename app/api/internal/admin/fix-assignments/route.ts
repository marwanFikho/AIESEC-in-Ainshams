import { NextResponse } from "next/server"
import { Redis } from "@upstash/redis"

const redis = new Redis({
  url: process.env.KV_REST_API_URL!,
  token: process.env.KV_REST_API_TOKEN!,
})

export async function POST() {
  try {
    const allKeys = await redis.keys("internal:users:*")
    const fixes = []

    // Find all active MMs without VP assignment
    for (const key of allKeys) {
      const user = await redis.hgetall(key)
      if (user && user.role === "MM" && user.status === "active" && !user.assignedToVP) {
        // Find VP for this MM's function
        for (const vpKey of allKeys) {
          const potentialVP = await redis.hgetall(vpKey)
          if (
            potentialVP &&
            potentialVP.role === "EB" &&
            potentialVP.function === user.function &&
            potentialVP.status === "active"
          ) {
            // Assign this MM to the VP
            await redis.lpush(`internal:eb:${vpKey}:mms`, key)
            await redis.hset(key, { assignedToVP: vpKey, assignedAt: new Date().toISOString() })

            fixes.push({
              mm: user.fullName,
              vp: potentialVP.fullName,
              function: user.function,
            })
            break
          }
        }
      }
    }

    return NextResponse.json({
      success: true,
      message: `Fixed ${fixes.length} assignments`,
      fixes,
    })
  } catch (error) {
    console.error("Error fixing assignments:", error)
    return NextResponse.json({ error: "Failed to fix assignments" }, { status: 500 })
  }
}
