import { NextResponse } from "next/server"
import { Redis } from "@upstash/redis"

const redis = new Redis({
  url: process.env.KV_REST_API_URL!,
  token: process.env.KV_REST_API_TOKEN!,
})

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { opportunities } = body

    // Convert admin opportunities to project format
    const projects = opportunities.map((opp: any) => {
      const projectType = getProjectType(opp.product)
      const duration = extractDuration(opp.opportunity_name) || "6 weeks"

      return {
        id: opp.id, // Use the same ID for syncing
        admin_id: opp.id, // Keep reference to admin opportunity
        title: opp.opportunity_name,
        description: generateDescription(opp),
        location: opp.host_lc,
        country: opp.host_mc,
        duration: duration,
        startDate: getStartDate(),
        endDate: getEndDate(duration),
        type: projectType,
        skills: generateSkills(opp.product, opp.opportunity_name),
        requirements: generateRequirements(opp.product),
        image: getProjectImage(projectType),
        rating: 4.5 + Math.random() * 0.5, // Random rating between 4.5-5.0
        participants: Math.floor(Math.random() * 50) + 10, // Random participants 10-60
        isPopular: opp.remaining_slots > 5,
        deadline: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split("T")[0], // 30 days from now
        remaining_slots: opp.remaining_slots,
        link: opp.link,
        product: opp.product,
        host_mc: opp.host_mc,
        host_lc: opp.host_lc,
        last_updated: opp.last_updated || new Date().toISOString(),
      }
    })

    // Get existing projects
    const existingProjects = (await redis.get("aiesec:projects")) || []

    // Remove old admin-imported projects and add new ones
    const nonAdminProjects = existingProjects.filter((p: any) => !p.admin_id)
    const updatedProjects = [...nonAdminProjects, ...projects]

    // Save to projects database
    await redis.set("aiesec:projects", updatedProjects, { ex: 3600 })

    return NextResponse.json({
      success: true,
      saved: projects.length,
      total: updatedProjects.length,
    })
  } catch (error) {
    console.error("Error saving to projects:", error)
    return NextResponse.json({ error: "Failed to save to projects" }, { status: 500 })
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

function extractDuration(title: string): string {
  const match = title.match(/\[(\d+)\s*weeks?\]/i)
  return match ? `${match[1]} weeks` : "6 weeks"
}

function generateDescription(opp: any): string {
  const descriptions = {
    "Global Volunteer": `Join our ${opp.opportunity_name} program and make a meaningful impact in ${opp.host_lc}. Work with local communities to create positive change while developing your leadership skills.`,
    "Global Talent": `Gain valuable professional experience through our ${opp.opportunity_name} internship in ${opp.host_lc}. Develop your career while contributing to innovative projects.`,
    "Global Teacher": `Share your knowledge and passion for education through our ${opp.opportunity_name} teaching program in ${opp.host_lc}. Inspire students while experiencing local culture.`,
  }
  return descriptions[opp.product as keyof typeof descriptions] || descriptions["Global Volunteer"]
}

function generateSkills(product: string, title: string): string[] {
  const baseSkills = ["Leadership", "Communication", "Cultural Awareness", "Teamwork"]

  const productSkills = {
    "Global Volunteer": ["Community Development", "Project Management", "Social Impact", "Problem Solving"],
    "Global Talent": ["Professional Development", "Business Skills", "Innovation", "Strategic Thinking"],
    "Global Teacher": ["Teaching", "Education", "Patience", "Curriculum Development"],
  }

  const titleSkills: Record<string, string[]> = {
    classroom: ["Education", "Teaching"],
    scale: ["Business Development", "Entrepreneurship"],
    tech: ["Technology", "Digital Skills"],
    design: ["Design", "Creativity"],
    marketing: ["Marketing", "Social Media"],
    sales: ["Sales", "Customer Relations"],
  }

  const skills = [...baseSkills, ...(productSkills[product as keyof typeof productSkills] || [])]

  // Add title-specific skills
  Object.entries(titleSkills).forEach(([keyword, keywordSkills]) => {
    if (title.toLowerCase().includes(keyword)) {
      skills.push(...keywordSkills)
    }
  })

  return [...new Set(skills)].slice(0, 6) // Remove duplicates and limit to 6 skills
}

function generateRequirements(product: string): string[] {
  const baseRequirements = ["English fluency", "Cultural sensitivity", "Passion for learning"]

  const productRequirements = {
    "Global Volunteer": ["Community service experience preferred", "Adaptability", "Team player"],
    "Global Talent": ["Relevant academic background", "Professional mindset", "Innovation skills"],
    "Global Teacher": ["Teaching experience preferred", "Love for education", "Patience with students"],
  }

  return [...baseRequirements, ...(productRequirements[product as keyof typeof productRequirements] || [])]
}

function getProjectImage(type: string): string {
  switch (type) {
    case "volunteer":
      return "/images/volunteer-project.jpg"
    case "internship":
      return "/images/internship-office.jpg"
    case "teaching":
      return "/images/teaching-program.jpg"
    default:
      return "/images/hero-team.jpg"
  }
}

function getStartDate(): string {
  // Start date 2-4 weeks from now
  const start = new Date()
  start.setDate(start.getDate() + 14 + Math.floor(Math.random() * 14))
  return start.toISOString().split("T")[0]
}

function getEndDate(duration: string): string {
  const weeks = Number.parseInt(duration.match(/\d+/)?.[0] || "6")
  const end = new Date()
  end.setDate(end.getDate() + 14 + Math.floor(Math.random() * 14) + weeks * 7)
  return end.toISOString().split("T")[0]
}
