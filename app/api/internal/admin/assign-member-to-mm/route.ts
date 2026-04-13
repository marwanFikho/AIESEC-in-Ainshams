import { NextResponse } from "next/server"
import { Redis } from "@upstash/redis"

const redis = new Redis({
  url: process.env.KV_REST_API_URL!,
  token: process.env.KV_REST_API_TOKEN!,
})

export async function POST(request: Request) {
  try {
    const { mmEmail, memberEmail } = await request.json()

    if (!mmEmail || !memberEmail) {
      return NextResponse.json({ error: "MM email and member email are required" }, { status: 400 })
    }

    console.log(`Assigning member ${memberEmail} to MM ${mmEmail}`)

    // Get all users
    const allUsers = await redis.hgetall("internal_users")
    if (!allUsers) {
      return NextResponse.json({ error: "No users found" }, { status: 404 })
    }

    // Find and update the member
    let memberFound = false
    let mmFound = false

    for (const [email, userData] of Object.entries(allUsers)) {
      const user = typeof userData === "string" ? JSON.parse(userData) : userData

      if (email === memberEmail && user.role === "Member") {
        // Update member with MM assignment
        const updatedMember = {
          ...user,
          assignedMM: mmEmail,
          assignedAt: new Date().toISOString(),
        }
        await redis.hset("internal_users", { [email]: JSON.stringify(updatedMember) })
        memberFound = true
        console.log(`Updated member ${memberEmail} with MM assignment`)
      }

      if (email === mmEmail && user.role === "MM") {
        mmFound = true
        console.log(`Confirmed MM ${mmEmail} exists`)
      }
    }

    if (!memberFound) {
      return NextResponse.json({ error: "Member not found" }, { status: 404 })
    }

    if (!mmFound) {
      return NextResponse.json({ error: "MM not found" }, { status: 404 })
    }

    console.log(`Successfully assigned ${memberEmail} to ${mmEmail}`)

    return NextResponse.json({
      success: true,
      message: `Successfully assigned member to MM`,
    })
  } catch (error) {
    console.error("Error assigning member to MM:", error)
    return NextResponse.json(
      {
        error: "Failed to assign member to MM",
        details: error instanceof Error ? error.message : String(error),
      },
      { status: 500 },
    )
  }
}
