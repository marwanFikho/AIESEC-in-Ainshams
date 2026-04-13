import { NextResponse } from "next/server"
import { Redis } from "@upstash/redis"

const redis = new Redis({
  url: process.env.KV_REST_API_URL!,
  token: process.env.KV_REST_API_TOKEN!,
})

export async function POST(request: Request) {
  try {
    const { email, role, function: userFunction } = await request.json()

    // Generate invitation token
    const inviteToken = `invite_${Date.now()}_${Math.random().toString(36).substring(2)}`

    // Store invitation
    const invitation = {
      email,
      role,
      function: userFunction,
      token: inviteToken,
      createdAt: new Date().toISOString(),
      status: "pending",
    }

    await redis.hset(`internal:invitations:${inviteToken}`, invitation)
    await redis.expire(`internal:invitations:${inviteToken}`, 7 * 24 * 60 * 60) // 7 days

    // Here you would normally send an email
    // For now, we'll just log the invitation link
    const inviteLink = `${process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000"}/internal/invite/${inviteToken}`

    console.log(`Invitation sent to ${email}`)
    console.log(`Invite link: ${inviteLink}`)

    // In a real implementation, you would use a service like SendGrid, Resend, or Nodemailer
    // to send a professional email with the invitation link

    return NextResponse.json({
      success: true,
      message: "Invitation sent successfully",
      inviteLink, // Remove this in production
    })
  } catch (error) {
    console.error("Error sending invitation:", error)
    return NextResponse.json({ error: "Failed to send invitation" }, { status: 500 })
  }
}
