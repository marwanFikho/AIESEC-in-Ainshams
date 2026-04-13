"use client"

import { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Navigation } from "@/components/navigation"
import {
  Search,
  MapPin,
  Globe,
  ExternalLink,
  Plane,
  Heart,
  Briefcase,
  GraduationCap,
  Shield,
  Filter,
} from "lucide-react"
import Image from "next/image"
import Link from "next/link"

interface Project {
  id: string
  title: string
  description: string
  location: string
  country: string
  duration: string
  startDate: string
  endDate: string
  type: "volunteer" | "internship" | "teaching"
  skills: string[]
  requirements: string[]
  image: string
  rating: number
  participants: number
  isPopular: boolean
  deadline: string
  link?: string
  remaining_slots?: number
  product?: string
  host_mc?: string
  host_lc?: string
}

export default function ProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([])
  const [filteredProjects, setFilteredProjects] = useState<Project[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedType, setSelectedType] = useState<string>("all")
  const [activeTab, setActiveTab] = useState<"egypt" | "world">("egypt")

  useEffect(() => {
    fetchProjects()
    // Refresh projects every 30 seconds to sync with admin changes
    const interval = setInterval(fetchProjects, 30000)
    return () => clearInterval(interval)
  }, [])

  useEffect(() => {
    filterProjects()
  }, [projects, searchTerm, selectedType, activeTab])

  const fetchProjects = async () => {
    try {
      const response = await fetch("/api/projects")
      if (response.ok) {
        const data = await response.json()
        setProjects(data)
      }
    } catch (error) {
      console.error("Failed to fetch projects:", error)
    } finally {
      setLoading(false)
    }
  }

  const filterProjects = () => {
    let filtered = projects

    // Filter by category (Egypt vs World)
    if (activeTab === "egypt") {
      // ICX - Incoming to Egypt (opportunities in Egypt for foreigners)
      filtered = filtered.filter((project) => project.country === "Egypt" || project.host_mc === "Egypt")
    } else {
      // OGX - Outgoing from Egypt (opportunities abroad for Egyptians)
      filtered = filtered.filter((project) => project.country !== "Egypt" && project.host_mc !== "Egypt")
    }

    if (searchTerm) {
      filtered = filtered.filter(
        (project) =>
          project.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
          project.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
          project.location.toLowerCase().includes(searchTerm.toLowerCase()),
      )
    }

    if (selectedType !== "all") {
      filtered = filtered.filter((project) => project.type === selectedType)
    }

    setFilteredProjects(filtered)
  }

  // Get category counts
  const getCategoryCounts = () => {
    const egyptProjects = projects.filter((project) => project.country === "Egypt" || project.host_mc === "Egypt")
    const worldProjects = projects.filter((project) => project.country !== "Egypt" && project.host_mc !== "Egypt")

    const currentProjects = activeTab === "egypt" ? egyptProjects : worldProjects

    return {
      total: currentProjects.length,
      volunteer: currentProjects.filter((p) => p.type === "volunteer").length,
      internship: currentProjects.filter((p) => p.type === "internship").length,
      teaching: currentProjects.filter((p) => p.type === "teaching").length,
      egypt: egyptProjects.length,
      world: worldProjects.length,
    }
  }

  const counts = getCategoryCounts()

  const getTypeIcon = (type: string) => {
    switch (type) {
      case "volunteer":
        return Heart
      case "internship":
        return Briefcase
      case "teaching":
        return GraduationCap
      default:
        return Heart
    }
  }

  const getTypeColor = (type: string) => {
    switch (type) {
      case "volunteer":
        return "from-green-500 to-emerald-600"
      case "internship":
        return "from-blue-500 to-cyan-600"
      case "teaching":
        return "from-purple-500 to-violet-600"
      default:
        return "from-gray-500 to-slate-600"
    }
  }

  const getProductBadgeColor = (product: string) => {
    switch (product) {
      case "Global Volunteer":
        return "bg-green-100 text-green-700 border-green-200"
      case "Global Talent":
        return "bg-blue-100 text-blue-700 border-blue-200"
      case "Global Teacher":
        return "bg-purple-100 text-purple-700 border-purple-200"
      default:
        return "bg-gray-100 text-gray-700 border-gray-200"
    }
  }

  const getSlotsColor = (slots: number) => {
    if (slots >= 10) return "bg-green-500"
    if (slots >= 5) return "bg-yellow-500"
    if (slots >= 1) return "bg-orange-500"
    return "bg-red-500"
  }

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
      },
    },
  }

  const cardVariants = {
    hidden: {
      opacity: 0,
      y: 50,
      scale: 0.9,
    },
    visible: {
      opacity: 1,
      y: 0,
      scale: 1,
      transition: {
        duration: 0.5,
        ease: "easeOut",
      },
    },
  }

  const tabVariants = {
    hidden: { opacity: 0, x: -20 },
    visible: { opacity: 1, x: 0 },
    exit: { opacity: 0, x: 20 },
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100">
      <Navigation />

      {/* Hero Section */}
      <section className="pt-24 pb-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-center mb-12"
          >
            <Badge className="bg-blue-100 text-blue-700 px-4 py-2 rounded-full mb-4">GLOBAL OPPORTUNITIES</Badge>
            <h1 className="text-4xl lg:text-6xl font-bold text-gray-800 mb-6">
              Discover Your Next
              <br />
              <span className="bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                Global Adventure
              </span>
            </h1>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Explore life-changing opportunities around the world. From volunteer projects to professional internships,
              find the perfect experience to develop your leadership skills.
            </p>
          </motion.div>

          {/* Admin Access Button */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="flex justify-end mb-8"
          >
            <Link href="/admin">
              <Button variant="outline" size="sm" className="border-blue-200 text-blue-600 hover:bg-blue-50">
                <Shield className="mr-2 h-4 w-4" />
                Admin Access
              </Button>
            </Link>
          </motion.div>

          {/* Category Tabs */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="flex justify-center mb-8"
          >
            <div className="bg-white/80 backdrop-blur-lg rounded-2xl p-2 shadow-lg">
              <div className="flex space-x-2">
                <button
                  onClick={() => setActiveTab("egypt")}
                  className={`px-8 py-4 rounded-xl font-semibold transition-all duration-300 flex items-center space-x-2 ${
                    activeTab === "egypt"
                      ? "bg-gradient-to-r from-orange-500 to-red-500 text-white shadow-lg"
                      : "text-gray-600 hover:text-orange-600"
                  }`}
                >
                  <MapPin className="h-5 w-5" />
                  <span>Explore Egypt</span>
                  <Badge className="bg-white/20 text-current">ICX</Badge>
                  <Badge className="bg-white/30 text-current font-bold">{counts.egypt}</Badge>
                </button>
                <button
                  onClick={() => setActiveTab("world")}
                  className={`px-8 py-4 rounded-xl font-semibold transition-all duration-300 flex items-center space-x-2 ${
                    activeTab === "world"
                      ? "bg-gradient-to-r from-blue-500 to-indigo-500 text-white shadow-lg"
                      : "text-gray-600 hover:text-blue-600"
                  }`}
                >
                  <Plane className="h-5 w-5" />
                  <span>Explore the World</span>
                  <Badge className="bg-white/20 text-current">OGX</Badge>
                  <Badge className="bg-white/30 text-current font-bold">{counts.world}</Badge>
                </button>
              </div>
            </div>
          </motion.div>

          {/* Search Bar */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.6 }}
            className="max-w-2xl mx-auto mb-12"
          >
            <div className="relative">
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
              <Input
                placeholder="Search opportunities by name, location, or description..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-12 pr-4 py-4 text-lg bg-white/80 backdrop-blur-lg border-0 shadow-lg rounded-2xl"
              />
            </div>
          </motion.div>
        </div>
      </section>

      {/* Projects Section */}
      <section className="pb-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              variants={tabVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
              transition={{ duration: 0.5 }}
            >
              {/* Category Header */}
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
                className="text-center mb-12"
              >
                {activeTab === "egypt" ? (
                  <div>
                    <h2 className="text-3xl lg:text-4xl font-bold text-gray-800 mb-4">
                      🇪🇬 Explore Egypt
                      <span className="bg-gradient-to-r from-orange-600 to-red-600 bg-clip-text text-transparent">
                        {" "}
                        ICX Opportunities
                      </span>
                    </h2>
                    <p className="text-lg text-gray-600 max-w-2xl mx-auto mb-8">
                      Discover amazing opportunities to experience Egypt's rich culture, history, and hospitality.
                      Perfect for international students and young professionals.
                    </p>
                  </div>
                ) : (
                  <div>
                    <h2 className="text-3xl lg:text-4xl font-bold text-gray-800 mb-4">
                      🌍 Explore the World
                      <span className="bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                        {" "}
                        OGX Opportunities
                      </span>
                    </h2>
                    <p className="text-lg text-gray-600 max-w-2xl mx-auto mb-8">
                      Take your skills global! Opportunities around the world for Egyptian youth to gain international
                      experience and make a global impact.
                    </p>
                  </div>
                )}

                {/* Category Filter Cards */}
                <div className="grid md:grid-cols-4 gap-4 max-w-4xl mx-auto">
                  <motion.button
                    onClick={() => setSelectedType("all")}
                    className={`p-4 rounded-xl transition-all duration-300 ${
                      selectedType === "all"
                        ? "bg-gradient-to-r from-gray-600 to-gray-700 text-white shadow-lg"
                        : "bg-white/60 hover:bg-white/80 text-gray-700"
                    }`}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    <Filter className="h-6 w-6 mx-auto mb-2" />
                    <div className="font-semibold">All Types</div>
                    <div className="text-sm opacity-80">{counts.total} opportunities</div>
                  </motion.button>

                  <motion.button
                    onClick={() => setSelectedType("volunteer")}
                    className={`p-4 rounded-xl transition-all duration-300 ${
                      selectedType === "volunteer"
                        ? "bg-gradient-to-r from-green-500 to-emerald-600 text-white shadow-lg"
                        : "bg-white/60 hover:bg-white/80 text-gray-700"
                    }`}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    <Heart className="h-6 w-6 mx-auto mb-2" />
                    <div className="font-semibold">Volunteer</div>
                    <div className="text-sm opacity-80">{counts.volunteer} opportunities</div>
                  </motion.button>

                  <motion.button
                    onClick={() => setSelectedType("internship")}
                    className={`p-4 rounded-xl transition-all duration-300 ${
                      selectedType === "internship"
                        ? "bg-gradient-to-r from-blue-500 to-cyan-600 text-white shadow-lg"
                        : "bg-white/60 hover:bg-white/80 text-gray-700"
                    }`}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    <Briefcase className="h-6 w-6 mx-auto mb-2" />
                    <div className="font-semibold">Internship</div>
                    <div className="text-sm opacity-80">{counts.internship} opportunities</div>
                  </motion.button>

                  <motion.button
                    onClick={() => setSelectedType("teaching")}
                    className={`p-4 rounded-xl transition-all duration-300 ${
                      selectedType === "teaching"
                        ? "bg-gradient-to-r from-purple-500 to-violet-600 text-white shadow-lg"
                        : "bg-white/60 hover:bg-white/80 text-gray-700"
                    }`}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    <GraduationCap className="h-6 w-6 mx-auto mb-2" />
                    <div className="font-semibold">Teaching</div>
                    <div className="text-sm opacity-80">{counts.teaching} opportunities</div>
                  </motion.button>
                </div>
              </motion.div>

              {loading ? (
                <motion.div
                  variants={containerVariants}
                  initial="hidden"
                  animate="visible"
                  className="grid md:grid-cols-2 lg:grid-cols-3 gap-8"
                >
                  {[...Array(6)].map((_, i) => (
                    <motion.div
                      key={i}
                      variants={cardVariants}
                      className="bg-white rounded-2xl p-6 shadow-lg animate-pulse h-96"
                    >
                      <div className="h-48 bg-gray-200 rounded-lg mb-4"></div>
                      <div className="h-4 bg-gray-200 rounded mb-2"></div>
                      <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                    </motion.div>
                  ))}
                </motion.div>
              ) : (
                <motion.div
                  variants={containerVariants}
                  initial="hidden"
                  animate="visible"
                  className="grid md:grid-cols-2 lg:grid-cols-3 gap-8"
                >
                  {filteredProjects.map((project, index) => {
                    const TypeIcon = getTypeIcon(project.type)
                    return (
                      <motion.div
                        key={project.id}
                        variants={cardVariants}
                        whileHover={{
                          scale: 1.05,
                          transition: { duration: 0.3 },
                        }}
                        className="group"
                      >
                        <Card className="h-96 hover:shadow-2xl transition-all duration-500 border-0 bg-white/90 backdrop-blur-sm overflow-hidden flex flex-col">
                          <div className="relative h-48 flex-shrink-0">
                            <Image
                              src={project.image || "/placeholder.svg?height=200&width=400"}
                              alt={project.title}
                              fill
                              className="object-cover group-hover:scale-110 transition-transform duration-500"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />

                            {/* Type Icon */}
                            <div
                              className={`absolute top-3 left-3 w-10 h-10 rounded-full bg-gradient-to-r ${getTypeColor(project.type)} flex items-center justify-center shadow-lg`}
                            >
                              <TypeIcon className="h-5 w-5 text-white" />
                            </div>
                          </div>

                          <CardContent className="p-4 flex-1 flex flex-col justify-between">
                            <div className="space-y-3">
                              {/* Product Badge */}
                              {project.product && (
                                <Badge className={`${getProductBadgeColor(project.product)} border text-xs`}>
                                  {project.product}
                                </Badge>
                              )}

                              {/* Title */}
                              <h3 className="text-lg font-bold text-gray-800 group-hover:text-blue-600 transition-colors line-clamp-2 leading-tight">
                                {project.title}
                              </h3>

                              {/* Location - Always Cairo, Egypt */}
                              <div className="flex items-center text-gray-600">
                                <MapPin className="mr-2 h-4 w-4 flex-shrink-0" />
                                <span className="font-medium text-sm">Cairo, Egypt</span>
                              </div>

                              {/* Remaining Slots */}
                              {project.remaining_slots && (
                                <div className="flex items-center justify-between">
                                  <span className="text-sm text-gray-600">Remaining Slots:</span>
                                  <Badge
                                    className={`${getSlotsColor(project.remaining_slots)} text-white font-bold px-2 py-1 text-xs`}
                                  >
                                    {project.remaining_slots} left
                                  </Badge>
                                </div>
                              )}
                            </div>

                            {/* Apply Button */}
                            <div className="pt-3">
                              {project.link ? (
                                <Button
                                  asChild
                                  className="w-full bg-gradient-to-r from-blue-600 to-blue-700 text-white group-hover:from-blue-700 group-hover:to-blue-800 transition-all duration-300"
                                  size="sm"
                                >
                                  <a href={project.link} target="_blank" rel="noopener noreferrer">
                                    Apply Now
                                    <ExternalLink className="ml-2 h-4 w-4" />
                                  </a>
                                </Button>
                              ) : (
                                <Button
                                  className="w-full bg-gradient-to-r from-blue-600 to-blue-700 text-white"
                                  size="sm"
                                  disabled
                                >
                                  Apply Now
                                </Button>
                              )}
                            </div>
                          </CardContent>
                        </Card>
                      </motion.div>
                    )
                  })}
                </motion.div>
              )}

              {filteredProjects.length === 0 && !loading && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="text-center py-16"
                >
                  <Globe className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-2xl font-bold text-gray-800 mb-2">No opportunities found</h3>
                  <p className="text-gray-600 mb-6">
                    {activeTab === "egypt"
                      ? "No opportunities in Egypt match your criteria."
                      : "No international opportunities match your criteria."}
                  </p>
                  <Button
                    onClick={() => {
                      setSearchTerm("")
                      setSelectedType("all")
                    }}
                  >
                    Clear Filters
                  </Button>
                </motion.div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </section>
    </div>
  )
}
