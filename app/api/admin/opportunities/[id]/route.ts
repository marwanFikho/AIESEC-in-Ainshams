import { NextResponse } from "next/server"
import { Redis } from "@upstash/redis"

const redis = new Redis({
  url: process.env.KV_REST_API_URL!,
  token: process.env.KV_REST_API_TOKEN!,
})

export async function DELETE(request: Request, { params }: { params: { id: string } }) {
  try {
    const { id } = params

    // Get existing opportunities
    const opportunities = (await redis.get("admin:opportunities")) || []

    // Filter out the opportunity to delete
    const updatedOpportunities = opportunities.filter((opp: any) => opp.id !== id)

    // Save back to Redis
    await redis.set("admin:opportunities", updatedOpportunities)

    // Also remove from projects if it exists there
    const projects = (await redis.get("aiesec:projects")) || []
    const updatedProjects = projects.filter((project: any) => project.id !== id && project.admin_id !== id)
    await redis.set("aiesec:projects", updatedProjects, { ex: 3600 })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Error deleting opportunity:", error)
    return NextResponse.json({ error: "Failed to delete opportunity" }, { status: 500 })
  }
}

export async function PUT(request: Request, { params }: { params: { id: string } }) {
  try {
    const { id } = params
    const body = await request.json()

    // Get existing opportunities
    const opportunities = (await redis.get("admin:opportunities")) || []

    // Update the opportunity
    const updatedOpportunities = opportunities.map((opp: any) =>
      opp.id === id ? { ...opp, ...body, last_updated: new Date().toISOString() } : opp,
    )

    // Save back to Redis
    await redis.set("admin:opportunities", updatedOpportunities)

    // Also update in projects if it exists there
    const projects = (await redis.get("aiesec:projects")) || []
    const updatedProjects = projects.map((project: any) => {
      if (project.id === id || project.admin_id === id) {
        return {
          ...project,
          title: body.opportunity_name,
          location: body.host_lc,
          country: body.host_mc,
          remaining_slots: body.remaining_slots,
          link: body.link,
          product: body.product,
          type: getProjectType(body.product),
          last_updated: new Date().toISOString(),
        }
      }
      return project
    })
    await redis.set("aiesec:projects", updatedProjects, { ex: 3600 })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Error updating opportunity:", error)
    return NextResponse.json({ error: "Failed to update opportunity" }, { status: 500 })
  }
}

function getProjectType(product: string): "volunteer" | "internship" | "teaching" {
  switch (product) {
    case "Global Volunteer":
      return "volunteer"
    case "Global Talent":
      return "internship"
    case "Global Teacher":
      return "teaching"
    default:
      return "volunteer"
  }
}
