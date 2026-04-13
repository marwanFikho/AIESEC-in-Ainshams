import { NextResponse } from "next/server"
import { Redis } from "@upstash/redis"

const redis = new Redis({
  url: process.env.KV_REST_API_URL!,
  token: process.env.KV_REST_API_TOKEN!,
})

export async function GET() {
  try {
    // Get opportunities from Redis
    const opportunities = (await redis.get("admin:opportunities")) || []
    return NextResponse.json(opportunities)
  } catch (error) {
    console.error("Error fetching admin opportunities:", error)
    return NextResponse.json({ error: "Failed to fetch opportunities" }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { opportunities } = body

    if (!Array.isArray(opportunities)) {
      return NextResponse.json({ error: "Opportunities must be an array" }, { status: 400 })
    }

    // Process and validate opportunities from AIESEC format
    const processedOpportunities = opportunities.map((opp, index) => ({
      id: opp.id || `admin_${Date.now()}_${index}`,
      opportunity_name: opp.opportunity_name || opp.name || `Opportunity ${index + 1}`,
      product: opp.product || "Global Volunteer",
      host_mc: opp.host_mc || "Egypt",
      host_lc: opp.host_lc || "Ain Shams University",
      remaining_slots: Number.parseInt(opp.remaining_slots?.toString() || "1") || 1,
      link: opp.link || "",
      last_updated: opp.last_updated || new Date().toISOString(),
    }))

    // Clear existing opportunities and set new ones (replace instead of merge)
    await redis.set("admin:opportunities", processedOpportunities)

    return NextResponse.json({
      success: true,
      imported: processedOpportunities.length,
      total: processedOpportunities.length,
    })
  } catch (error) {
    console.error("Error importing opportunities:", error)
    return NextResponse.json({ error: "Failed to import opportunities" }, { status: 500 })
  }
}
