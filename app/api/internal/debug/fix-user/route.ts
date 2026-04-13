import { NextResponse } from "next/server"
import { Redis } from "@upstash/redis"
import bcrypt from "bcryptjs"

const redis = new Redis({
  url: process.env.KV_REST_API_URL!,
  token: process.env.KV_REST_API_TOKEN!,
})

export async function POST(request: Request) {
  try {
    const { email, password, fullName, role, function: userFunction } = await request.json()

    console.log(`🔧 Creating/Fixing user: ${email}`)

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10)

    // Create complete user object
    const user = {
      id: `internal:users:${email.replace("@", "_").replace(".", "_")}`,
      email,
      fullName: fullName || "Test User",
      role: role || "Member",
      function: userFunction || "IGV",
      password: hashedPassword,
      approved: true,
      status: "active",
      createdAt: new Date().toISOString(),
    }

    // Save to main hash
    await redis.hset("internal_users", { [email]: JSON.stringify(user) })

    console.log(`✅ User created/fixed: ${email}`)

    return NextResponse.json({
      success: true,
      message: `User ${email} created/fixed successfully`,
      user: { ...user, password: "[HIDDEN]" },
    })
  } catch (error) {
    console.error("❌ Fix user error:", error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
