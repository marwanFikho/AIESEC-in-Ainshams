import { NextResponse } from "next/server"
import { Redis } from "@upstash/redis"

const redis = new Redis({
  url: process.env.KV_REST_API_URL!,
  token: process.env.KV_REST_API_TOKEN!,
})

export async function GET(request: Request) {
  try {
    const url = new URL(request.url)
    const userEmail = url.searchParams.get("email")

    console.log("Debug: Checking submissions for email:", userEmail)

    // Get all keys that might contain submissions
    const allKeys = await redis.keys("*")
    const submissionKeys = allKeys.filter((key) => key.includes("submission") || key.includes("member"))

    console.log("All submission-related keys:", submissionKeys)

    const result = {
      userEmail,
      allSubmissionKeys: submissionKeys,
      keyDetails: {},
    }

    // Check each key
    for (const key of submissionKeys) {
      try {
        const keyType = await redis.type(key)
        let data = null
        let count = 0

        if (keyType === "list") {
          const listData = await redis.lrange(key, 0, -1)
          data = listData
          count = listData.length
        } else if (keyType === "string") {
          data = await redis.get(key)
        } else if (keyType === "hash") {
          data = await redis.hgetall(key)
        }

        result.keyDetails[key] = {
          type: keyType,
          count,
          sample: Array.isArray(data) ? data[0] : data,
        }
      } catch (keyError) {
        result.keyDetails[key] = { error: keyError.message }
      }
    }

    // If specific email provided, check possible keys for that email
    if (userEmail) {
      const possibleKeys = [
        `submissions:${userEmail.replace(/[@.]/g, "_")}`,
        `internal:submissions:${userEmail.replace(/[@.]/g, "_")}`,
        `submissions:${userEmail}`,
      ]

      result.possibleKeysForUser = {}

      for (const key of possibleKeys) {
        try {
          const keyType = await redis.type(key)
          if (keyType !== "none") {
            const data = await redis.lrange(key, 0, -1)
            result.possibleKeysForUser[key] = {
              type: keyType,
              count: data.length,
              data: data,
            }
          } else {
            result.possibleKeysForUser[key] = { type: "none", exists: false }
          }
        } catch (error) {
          result.possibleKeysForUser[key] = { error: error.message }
        }
      }
    }

    return NextResponse.json(result)
  } catch (error) {
    console.error("Debug error:", error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
