import { NextResponse } from "next/server"
import { Redis } from "@upstash/redis"
import bcrypt from "bcryptjs"

const redis = new Redis({
  url: process.env.KV_REST_API_URL!,
  token: process.env.KV_REST_API_TOKEN!,
})

export async function POST(request: Request) {
  try {
    const { email, password } = await request.json()

    console.log(`🔐 Login attempt for: ${email}`)

    // Check if admin
    if (email === "mohammadwaleednassar@aiesec.net" && password === "welloadmin") {
      console.log("✅ Admin login successful")
      return NextResponse.json({
        success: true,
        user: {
          id: "admin",
          email,
          fullName: "Mohammad Waleed Nassar",
          role: "Admin",
          function: "Admin",
          status: "active",
        },
      })
    }

    // Try multiple methods to find user
    let user = null

    // Method 1: Check main hash
    const userData = await redis.hget("internal_users", email)
    if (userData) {
      user = typeof userData === "string" ? JSON.parse(userData) : userData
      console.log(`📋 Found user in main hash: ${user.fullName}`)
    }

    // Method 2: Check individual user key if not found
    if (!user) {
      const userKey = `internal:users:${email.replace("@", "_").replace(".", "_")}`
      const individualUser = await redis.hgetall(userKey)
      if (individualUser && Object.keys(individualUser).length > 0) {
        user = individualUser
        console.log(`📋 Found user in individual key: ${user.fullName}`)
      }
    }

    if (!user || Object.keys(user).length === 0) {
      console.log(`❌ User not found: ${email}`)
      return NextResponse.json({ error: "Invalid credentials" }, { status: 401 })
    }

    // Check if user is approved/active
    const isApproved = user.approved === true || user.approved === "true" || user.status === "active"
    if (!isApproved) {
      console.log(`⏳ User not approved: ${email} - Status: ${user.status}, Approved: ${user.approved}`)
      return NextResponse.json({ error: "Account pending approval" }, { status: 401 })
    }

    // Handle password verification
    let isValidPassword = false

    if (user.password) {
      // Check if password is hashed (bcrypt hashes start with $2a$, $2b$, etc.)
      if (user.password.startsWith("$2")) {
        // Password is hashed, use bcrypt compare
        isValidPassword = await bcrypt.compare(password, user.password)
        console.log(`🔑 Bcrypt password check: ${isValidPassword}`)
      } else {
        // Password might be plain text (for testing/migration)
        isValidPassword = password === user.password
        console.log(`🔑 Plain text password check: ${isValidPassword}`)

        // If plain text matches, hash it for future use
        if (isValidPassword) {
          const hashedPassword = await bcrypt.hash(password, 10)
          user.password = hashedPassword

          // Update stored user with hashed password
          if (userData) {
            await redis.hset("internal_users", { [email]: JSON.stringify(user) })
          } else {
            const userKey = `internal:users:${email.replace("@", "_").replace(".", "_")}`
            await redis.hset(userKey, { password: hashedPassword })
          }
          console.log(`🔐 Password hashed and updated for: ${email}`)
        }
      }
    } else {
      console.log(`❌ No password found for user: ${email}`)
      return NextResponse.json({ error: "Invalid credentials" }, { status: 401 })
    }

    if (!isValidPassword) {
      console.log(`❌ Invalid password for: ${email}`)
      return NextResponse.json({ error: "Invalid credentials" }, { status: 401 })
    }

    // Return user without password
    const { password: _, ...userWithoutPassword } = user
    console.log(`✅ Login successful for: ${user.fullName} (${email})`)

    return NextResponse.json({
      success: true,
      user: userWithoutPassword,
    })
  } catch (error) {
    console.error("❌ Login error:", error)
    return NextResponse.json({ error: "Login failed" }, { status: 500 })
  }
}
