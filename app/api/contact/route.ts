import { NextResponse } from "next/server"
import { Redis } from "@upstash/redis"

const redis = new Redis({
  url: process.env.KV_REST_API_URL!,
  token: process.env.KV_REST_API_TOKEN!,
})

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { name, email, phone, interest, message } = body

    // Create contact entry
    const contactEntry = {
      id: Date.now().toString(),
      name,
      email,
      phone,
      interest,
      message,
      timestamp: new Date().toISOString(),
      status: "new",
    }

    // Store in Redis
    await redis.hset(`contact:${contactEntry.id}`, contactEntry)

    // Add to contacts list
    await redis.lpush("contacts:list", contactEntry.id)

    // Update contact stats
    await redis.hincrby("aiesec:stats", "totalContacts", 1)

    return NextResponse.json({
      success: true,
      message: "Contact form submitted successfully",
      id: contactEntry.id,
    })
  } catch (error) {
    console.error("Error processing contact form:", error)
    return NextResponse.json({ error: "Failed to submit contact form" }, { status: 500 })
  }
}

export async function GET() {
  try {
    // Get all contact IDs
    const contactIds = await redis.lrange("contacts:list", 0, -1)

    // Get all contact details
    const contacts = await Promise.all(
      contactIds.map(async (id) => {
        const contact = await redis.hgetall(`contact:${id}`)
        return { id, ...contact }
      }),
    )

    return NextResponse.json(contacts)
  } catch (error) {
    console.error("Error fetching contacts:", error)
    return NextResponse.json({ error: "Failed to fetch contacts" }, { status: 500 })
  }
}
