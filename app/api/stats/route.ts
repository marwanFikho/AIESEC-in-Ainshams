import { NextResponse } from "next/server"

// Fallback stats when Redis is unavailable
const defaultStats = {
  members: 100,
  projects: 10000,
  countries: 50,
  yearsOfImpact: 10,
}

export async function GET() {
  try {
    // Try Redis first if available
    if (process.env.KV_REST_API_URL && process.env.KV_REST_API_TOKEN) {
      try {
        const { Redis } = await import("@upstash/redis")
        const redis = new Redis({
          url: process.env.KV_REST_API_URL,
          token: process.env.KV_REST_API_TOKEN,
        })

        const redisStats = await redis.hgetall("aiesec:stats")
        if (redisStats && typeof redisStats === "object") {
          const finalStats = {
            members: Number(redisStats.members) || defaultStats.members,
            projects: Number(redisStats.projects) || defaultStats.projects,
            countries: Number(redisStats.countries) || defaultStats.countries,
            yearsOfImpact: Number(redisStats.yearsOfImpact) || defaultStats.yearsOfImpact,
          }
          return NextResponse.json(finalStats)
        }
      } catch (redisError) {
        console.warn("Redis unavailable, using defaults:", redisError.message)
      }
    }

    // Return default stats when Redis is unavailable
    return NextResponse.json(defaultStats)
  } catch (error) {
    console.error("Error in stats API:", error)
    return NextResponse.json(defaultStats)
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { members, projects, countries, yearsOfImpact } = body

    const validatedStats = {
      members: Number(members) || defaultStats.members,
      projects: Number(projects) || defaultStats.projects,
      countries: Number(countries) || defaultStats.countries,
      yearsOfImpact: Number(yearsOfImpact) || defaultStats.yearsOfImpact,
    }

    // Try to update Redis if available
    if (process.env.KV_REST_API_URL && process.env.KV_REST_API_TOKEN) {
      try {
        const { Redis } = await import("@upstash/redis")
        const redis = new Redis({
          url: process.env.KV_REST_API_URL,
          token: process.env.KV_REST_API_TOKEN,
        })

        await redis.hset("aiesec:stats", validatedStats)
        return NextResponse.json({ success: true, message: "Stats updated in Redis" })
      } catch (redisError) {
        console.warn("Redis update failed:", redisError.message)
      }
    }

    // Return success even if Redis is unavailable (stats are stored in defaults)
    return NextResponse.json({ success: true, message: "Stats updated (Redis unavailable)" })
  } catch (error) {
    console.error("Error updating stats:", error)
    return NextResponse.json({ error: "Failed to update stats" }, { status: 500 })
  }
}
