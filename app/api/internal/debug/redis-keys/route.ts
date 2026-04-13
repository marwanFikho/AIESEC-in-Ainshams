import { NextResponse } from "next/server"
import { Redis } from "@upstash/redis"

let redis: Redis | null = null

try {
  if (process.env.KV_REST_API_URL && process.env.KV_REST_API_TOKEN) {
    redis = new Redis({
      url: process.env.KV_REST_API_URL,
      token: process.env.KV_REST_API_TOKEN,
    })
  }
} catch (error) {
  console.error("Failed to initialize Redis:", error)
}

export async function GET() {
  try {
    if (!redis) {
      console.error("[v0] Redis not initialized")
      return NextResponse.json(
        {
          status: "error",
          message: "Redis not initialized - check environment variables",
          available: false,
        },
        { status: 503 }
      )
    }

    console.log("[v0] Debugging Redis keys and data...")

    // Get ALL keys in Redis
    let allKeys: string[] = []
    try {
      allKeys = await redis.keys("*")
    } catch (keyError) {
      console.error("[v0] Failed to fetch keys:", keyError)
      return NextResponse.json(
        {
          status: "error",
          message: "Failed to fetch Redis keys",
          error: keyError instanceof Error ? keyError.message : String(keyError),
          available: false,
        },
        { status: 503 }
      )
    }
    console.log("[v0] All Redis keys:", allKeys)

    const debugInfo: any = {
      status: "success",
      available: true,
      allKeys: allKeys,
      keyCount: allKeys.length,
      userRelatedKeys: [],
      submissionKeys: [],
      userData: {},
      hashData: {},
      listData: {},
    }

    // Filter user-related keys
    const userRelatedKeys = allKeys.filter(
      (key) =>
        key.toLowerCase().includes("user") ||
        key.toLowerCase().includes("internal") ||
        key.toLowerCase().includes("member"),
    )
    debugInfo.userRelatedKeys = userRelatedKeys

    // Get submission keys specifically
    const submissionKeys = allKeys.filter((key) =>
      key.toLowerCase().includes("submission")
    )
    debugInfo.submissionKeys = submissionKeys

    // Check each user-related key
    for (const key of userRelatedKeys) {
      try {
        if (!redis) break

        // Try as hash
        const hashData = await redis.hgetall(key)
        if (hashData && Object.keys(hashData).length > 0) {
          debugInfo.hashData[key] = hashData
        }

        // Try as string
        const stringData = await redis.get(key)
        if (stringData) {
          debugInfo.userData[key] = stringData
        }

        // Try as list
        const listData = await redis.lrange(key, 0, -1)
        if (listData && listData.length > 0) {
          debugInfo.listData[key] = listData
        }
      } catch (error) {
        console.error(`[v0] Error checking key ${key}:`, error)
      }
    }

    console.log("[v0] Debug info complete:", debugInfo)
    return NextResponse.json(debugInfo)
  } catch (error) {
    console.error("Error debugging Redis:", error)
    return NextResponse.json({ error: "Failed to debug Redis" }, { status: 500 })
  }
}
