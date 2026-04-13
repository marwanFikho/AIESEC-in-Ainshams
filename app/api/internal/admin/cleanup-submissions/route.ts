import { NextResponse } from "next/server"
import { Redis } from "@upstash/redis"

const redis = new Redis({
  url: process.env.KV_REST_API_URL!,
  token: process.env.KV_REST_API_TOKEN!,
})

export async function POST(request: Request) {
  try {
    console.log("Starting submission cleanup...")

    // Find all submission keys
    const submissionKeys = await redis.keys("submissions:*")
    console.log("Found submission keys:", submissionKeys)

    let cleanedCount = 0
    let errorCount = 0

    for (const key of submissionKeys) {
      try {
        const keyType = await redis.type(key)
        console.log(`Key ${key} is type: ${keyType}`)

        if (keyType !== "list" && keyType !== "none") {
          console.log(`Deleting incompatible key: ${key} (type: ${keyType})`)
          await redis.del(key)
          cleanedCount++
        }
      } catch (error) {
        console.error(`Error processing key ${key}:`, error)
        errorCount++
      }
    }

    return NextResponse.json({
      success: true,
      message: `Cleanup completed. Cleaned ${cleanedCount} keys, ${errorCount} errors.`,
      cleanedCount,
      errorCount,
    })
  } catch (error) {
    console.error("Cleanup error:", error)
    return NextResponse.json({ error: "Cleanup failed" }, { status: 500 })
  }
}
