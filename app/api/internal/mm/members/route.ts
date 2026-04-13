import { NextResponse } from "next/server"
import { Redis } from "@upstash/redis"

const redis = new Redis({
  url: process.env.KV_REST_API_URL!,
  token: process.env.KV_REST_API_TOKEN!,
})

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const mmEmail = searchParams.get("mmEmail")

    if (!mmEmail) {
      return NextResponse.json({ error: "MM email is required" }, { status: 400 })
    }

    console.log(`Fetching members for MM: ${mmEmail}`)

    // Get all users
    const allUsers = await redis.hgetall("internal_users")
    console.log(`Found ${Object.keys(allUsers || {}).length} total users`)

    if (!allUsers) {
      return NextResponse.json({ members: [] })
    }

    // Find the MM's user ID
    let mmUserId = null
    for (const [email, userData] of Object.entries(allUsers)) {
      const user = typeof userData === "string" ? JSON.parse(userData) : userData
      if (email === mmEmail && user.role === "MM") {
        mmUserId = `internal:users:${email.replace("@", "_").replace(".", "_")}`
        break
      }
    }

    if (!mmUserId) {
      console.log(`MM not found: ${mmEmail}`)
      return NextResponse.json({ members: [], error: "MM not found" })
    }

    console.log(`MM User ID: ${mmUserId}`)

    // Find members assigned to this MM using multiple assignment methods
    const assignedMembers = []

    for (const [email, userData] of Object.entries(allUsers)) {
      try {
        const user = typeof userData === "string" ? JSON.parse(userData) : userData

        // Check multiple assignment patterns
        const isAssignedToMM =
          user.assignedToMM === mmUserId || // New method
          user.assignedMM === mmEmail || // Email-based method
          user.assignedToMM === mmEmail // Direct email assignment

        if (user.role === "Member" && isAssignedToMM) {
          console.log(`Found assigned member: ${user.fullName} (${email})`)

          // Get member's submissions
          const submissionKey = `submissions:${email.replace(/[@.]/g, "_")}`
          const submissions = await redis.lrange(submissionKey, 0, -1)

          console.log(`Member ${email} has ${submissions.length} submissions`)

          // Parse submissions and calculate totals
          const dailySubmissions = []
          const totalStats = {
            marketResearch: 0,
            visits: 0,
            phoneCalls: 0,
            slots: 0,
          }

          for (const submission of submissions) {
            try {
              const parsedSubmission = typeof submission === "string" ? JSON.parse(submission) : submission
              dailySubmissions.push(parsedSubmission)

              // Add to totals
              totalStats.marketResearch += Number.parseInt(parsedSubmission.marketResearch) || 0
              totalStats.visits += Number.parseInt(parsedSubmission.visits) || 0
              totalStats.phoneCalls += Number.parseInt(parsedSubmission.phoneCalls) || 0
              totalStats.slots += Number.parseInt(parsedSubmission.slots) || 0
            } catch (parseError) {
              console.error(`Error parsing submission for ${email}:`, parseError)
            }
          }

          // Sort submissions by date (newest first)
          dailySubmissions.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())

          assignedMembers.push({
            id: `internal:users:${email.replace("@", "_").replace(".", "_")}`,
            email: email,
            fullName: user.fullName,
            function: user.function,
            role: user.role,
            assignedMM: user.assignedMM || mmEmail,
            assignedToMM: user.assignedToMM || mmUserId,
            assignedAt: user.assignedAt,
            notes: user.notes || "",
            dailySubmissions: dailySubmissions,
            submissionCount: dailySubmissions.length,
            totalStats: totalStats,
          })
        }
      } catch (parseError) {
        console.error(`Error parsing user data for ${email}:`, parseError)
      }
    }

    console.log(`Returning ${assignedMembers.length} assigned members for MM ${mmEmail}`)

    return NextResponse.json({
      members: assignedMembers,
      count: assignedMembers.length,
      mmEmail: mmEmail,
      mmUserId: mmUserId,
      debug: {
        totalUsers: Object.keys(allUsers).length,
        foundMembers: assignedMembers.length,
        mmUserId: mmUserId,
      },
    })
  } catch (error) {
    console.error("Error fetching MM members:", error)
    return NextResponse.json(
      {
        error: "Failed to fetch members",
        details: error instanceof Error ? error.message : String(error),
        members: [],
      },
      { status: 500 },
    )
  }
}
