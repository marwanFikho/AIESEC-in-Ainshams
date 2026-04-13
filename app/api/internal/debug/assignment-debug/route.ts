import { NextResponse } from "next/server"
import { Redis } from "@upstash/redis"

const redis = new Redis({
  url: process.env.KV_REST_API_URL!,
  token: process.env.KV_REST_API_TOKEN!,
})

export async function GET(request: Request) {
  try {
    const url = new URL(request.url)
    const functionName = url.searchParams.get("function")

    console.log(`🔍 DEBUG: Assignment data for function: ${functionName}`)

    const allUsers = []

    // Method 1: Check main internal_users hash
    try {
      const hashUsers = await redis.hgetall("internal_users")
      if (hashUsers) {
        for (const [email, userData] of Object.entries(hashUsers)) {
          try {
            const user = typeof userData === "string" ? JSON.parse(userData) : userData
            if (user && (!functionName || user.function === functionName)) {
              allUsers.push({
                source: "hash",
                email,
                id: `internal:users:${email.replace(/[@.]/g, "_")}`,
                ...user,
              })
            }
          } catch (error) {
            console.log(`Error parsing user ${email}:`, error)
          }
        }
      }
    } catch (error) {
      console.log("Error accessing hash:", error)
    }

    // Method 2: Check individual keys
    try {
      const allKeys = await redis.keys("internal:users:*")
      for (const key of allKeys) {
        try {
          const userData = await redis.hgetall(key)
          if (userData && userData.email && (!functionName || userData.function === functionName)) {
            allUsers.push({
              source: "key",
              id: key,
              ...userData,
            })
          }
        } catch (error) {
          console.log(`Error fetching ${key}:`, error)
        }
      }
    } catch (error) {
      console.log("Error accessing keys:", error)
    }

    const members = allUsers.filter((u) => u.role === "Member")
    const mms = allUsers.filter((u) => u.role === "MM")
    const ebs = allUsers.filter((u) => u.role === "EB")

    return NextResponse.json({
      function: functionName || "ALL",
      summary: {
        totalUsers: allUsers.length,
        members: members.length,
        mms: mms.length,
        ebs: ebs.length,
      },
      members: members.map((m) => ({
        name: m.fullName,
        email: m.email,
        id: m.id,
        source: m.source,
        assignedToMM: m.assignedToMM,
        assignedMM: m.assignedMM,
        assignedMMEmail: m.assignedMMEmail,
      })),
      mms: mms.map((mm) => ({
        name: mm.fullName,
        email: mm.email,
        id: mm.id,
        source: mm.source,
        memberCount: mm.memberCount || 0,
        isAssignedToVP: mm.isAssignedToVP,
      })),
      ebs: ebs.map((eb) => ({
        name: eb.fullName,
        email: eb.email,
        id: eb.id,
        source: eb.source,
        function: eb.function,
      })),
    })
  } catch (error) {
    console.error("Debug error:", error)
    return NextResponse.json({ error: "Debug failed" }, { status: 500 })
  }
}
