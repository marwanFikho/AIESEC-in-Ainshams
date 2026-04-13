import { NextResponse } from "next/server"
import { Redis } from "@upstash/redis"
import bcrypt from "bcryptjs"

let redis: Redis | null = null

try {
  if (process.env.KV_REST_API_URL && process.env.KV_REST_API_TOKEN) {
    redis = new Redis({
      url: process.env.KV_REST_API_URL,
      token: process.env.KV_REST_API_TOKEN,
    })
  }
} catch (error) {
  console.error("[v0] Failed to initialize Redis:", error)
}

export async function POST(request: Request) {
  try {
    if (!redis) {
      console.error("[v0] Redis not initialized")
      return NextResponse.json(
        { error: "Database connection failed" },
        { status: 503 }
      )
    }

    const { fullName, email, role, function: userFunction, password } = await request.json()

    if (!fullName || !email || !role || !password) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    console.log(`[v0] New signup: ${fullName} (${email}) - Role: ${role} - Function: ${userFunction}`)

    // Check if user already exists
    let existingUser: any = null
    try {
      existingUser = await redis.hget("internal_users", email)
    } catch (error) {
      console.error("[v0] Error checking existing user:", error)
      return NextResponse.json(
        { error: "Database connection failed" },
        { status: 503 }
      )
    }

    if (existingUser) {
      return NextResponse.json({ error: "User already exists" }, { status: 400 })
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10)
    console.log(`[v0] Password hashed for: ${email}`)

    const userId = `internal:users:${email.replace("@", "_").replace(".", "_")}`

    // Create user object
    const newUser = {
      fullName,
      email,
      role,
      function: userFunction,
      password: hashedPassword,
      approved: false,
      status: "pending",
      createdAt: new Date().toISOString(),
      id: userId,
    }

    // Note: Auto-assignment is handled by admin approval process
    // No need to fetch all users during signup (expensive operation)

    // Save user to main hash
    try {
      await redis.hset("internal_users", { [email]: JSON.stringify(newUser) })
      console.log(`[v0] User saved to Redis`)
    } catch (error) {
      console.error("[v0] Error saving user:", error)
      return NextResponse.json(
        { error: "Failed to save user" },
        { status: 503 }
      )
    }

    // Add to pending approvals list
    try {
      await redis.lpush("internal:pending_approvals", userId)
      console.log(`[v0] User added to pending approvals`)
    } catch (error) {
      console.error("[v0] Error adding to pending approvals:", error)
      // Don't fail - user is already saved
    }

    console.log(`[v0] User created: ${fullName} (${email})`)

    return NextResponse.json({
      success: true,
      message: "User registered successfully. Awaiting approval.",
      autoAssigned: false,
      assignedTo: null,
    })
  } catch (error) {
    console.error("[v0] Error creating user:", error)
    return NextResponse.json(
      { error: "Failed to create user", details: error instanceof Error ? error.message : String(error) },
      { status: 500 }
    )
  }
}
