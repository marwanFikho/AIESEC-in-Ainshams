"use client"

import { useState, useEffect, useRef, useCallback } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Globe, MapPin, Users, Building, Plane, ExternalLink, X, Zap, RotateCcw, Play, Pause } from "lucide-react"

interface Partner {
  id: string
  country: string
  city: string
  code: string
  latitude: number
  longitude: number
  partnerships: number
  opportunities: number
  description: string
  flag: string
  specialties: string[]
  established: string
  color: string
}

const partners: Partner[] = [
  {
    id: "brazil",
    country: "Brazil",
    city: "São Paulo",
    code: "BR",
    latitude: -23.5505,
    longitude: -46.6333,
    partnerships: 12,
    opportunities: 45,
    description: "Leading hub for Global Talent internships in Latin America with strong tech and business sectors.",
    flag: "🇧🇷",
    specialties: ["Technology", "Business", "Marketing"],
    established: "2018",
    color: "#10b981",
  },
  {
    id: "poland",
    country: "Poland",
    city: "Warsaw",
    code: "PL",
    latitude: 52.2297,
    longitude: 21.0122,
    partnerships: 8,
    opportunities: 32,
    description: "Gateway to Europe with excellent volunteer and teaching opportunities.",
    flag: "🇵🇱",
    specialties: ["Education", "Social Impact", "Cultural Exchange"],
    established: "2019",
    color: "#3b82f6",
  },
  {
    id: "turkey",
    country: "Turkey",
    city: "Istanbul",
    code: "TR",
    latitude: 41.0082,
    longitude: 28.9784,
    partnerships: 15,
    opportunities: 58,
    description: "Bridge between Europe and Asia offering diverse cultural and professional experiences.",
    flag: "🇹🇷",
    specialties: ["Cultural Exchange", "Business", "Tourism"],
    established: "2017",
    color: "#8b5cf6",
  },
  {
    id: "tunisia",
    country: "Tunisia",
    city: "Tunis",
    code: "TN",
    latitude: 36.8065,
    longitude: 10.1815,
    partnerships: 6,
    opportunities: 24,
    description: "North African partner focusing on sustainable development and social entrepreneurship.",
    flag: "🇹🇳",
    specialties: ["Sustainability", "Social Enterprise", "Development"],
    established: "2020",
    color: "#f59e0b",
  },
  {
    id: "colombia",
    country: "Colombia",
    city: "Bogotá",
    code: "CO",
    latitude: 4.711,
    longitude: -74.0721,
    partnerships: 10,
    opportunities: 38,
    description: "Vibrant South American hub with focus on social impact and community development.",
    flag: "🇨🇴",
    specialties: ["Social Impact", "Community Development", "Environment"],
    established: "2019",
    color: "#ef4444",
  },
  {
    id: "germany",
    country: "Germany",
    city: "Berlin",
    code: "DE",
    latitude: 52.52,
    longitude: 13.405,
    partnerships: 18,
    opportunities: 67,
    description: "European innovation center with cutting-edge technology and engineering opportunities.",
    flag: "🇩🇪",
    specialties: ["Engineering", "Technology", "Innovation"],
    established: "2016",
    color: "#06b6d4",
  },
  {
    id: "india",
    country: "India",
    city: "Mumbai",
    code: "IN",
    latitude: 19.076,
    longitude: 72.8777,
    partnerships: 22,
    opportunities: 89,
    description: "Largest partner network in Asia with diverse opportunities across all sectors.",
    flag: "🇮🇳",
    specialties: ["Technology", "Healthcare", "Education", "Business"],
    established: "2015",
    color: "#f97316",
  },
  {
    id: "malaysia",
    country: "Malaysia",
    city: "Kuala Lumpur",
    code: "MY",
    latitude: 3.139,
    longitude: 101.6869,
    partnerships: 14,
    opportunities: 52,
    description: "Southeast Asian gateway with multicultural environment and growing tech scene.",
    flag: "🇲🇾",
    specialties: ["Technology", "Multicultural Exchange", "Business"],
    established: "2018",
    color: "#ec4899",
  },
]

// Egypt coordinates
const egyptCoords = { latitude: 30.0444, longitude: 31.2357 }

export function GlobalPartnershipMap() {
  const [selectedPartner, setSelectedPartner] = useState<Partner | null>(null)
  const [globeReady, setGlobeReady] = useState(false)
  const [autoRotate, setAutoRotate] = useState(true)
  const [containerWidth, setContainerWidth] = useState(0)
  const globeEl = useRef<any>()
  const containerRef = useRef<HTMLDivElement>(null)

  const totalPartnerships = partners.reduce((sum, partner) => sum + partner.partnerships, 0)
  const totalOpportunities = partners.reduce((sum, partner) => sum + partner.opportunities, 0)

  // Create arcs data for connections
  const arcsData = partners.map((partner) => ({
    startLat: egyptCoords.latitude,
    startLng: egyptCoords.longitude,
    endLat: partner.latitude,
    endLng: partner.longitude,
    color: partner.color,
    partner: partner,
  }))

  // Create points data for markers
  const pointsData = [
    {
      lat: egyptCoords.latitude,
      lng: egyptCoords.longitude,
      size: 1.5,
      color: "#fbbf24",
      country: "Egypt",
      isHome: true,
    },
    ...partners.map((partner) => ({
      lat: partner.latitude,
      lng: partner.longitude,
      size: 0.8,
      color: partner.color,
      country: partner.country,
      partner: partner,
      isHome: false,
    })),
  ]

  // Update container width on resize
  useEffect(() => {
    const updateWidth = () => {
      if (containerRef.current) {
        setContainerWidth(containerRef.current.offsetWidth)
      }
    }

    updateWidth()
    window.addEventListener("resize", updateWidth)
    return () => window.removeEventListener("resize", updateWidth)
  }, [])

  useEffect(() => {
    // Load Globe component dynamically
    const loadGlobe = async () => {
      if (typeof window !== "undefined") {
        try {
          const Globe = (await import("react-globe.gl")).default
          setGlobeReady(true)
        } catch (error) {
          console.error("Failed to load Globe:", error)
        }
      }
    }
    loadGlobe()
  }, [])

  const handleCountryClick = useCallback((partner: Partner) => {
    setSelectedPartner(partner)
    if (globeEl.current) {
      // Smooth transition to country
      globeEl.current.pointOfView(
        {
          lat: partner.latitude,
          lng: partner.longitude,
          altitude: 2,
        },
        2000,
      )
    }
  }, [])

  const resetView = useCallback(() => {
    setSelectedPartner(null)
    if (globeEl.current) {
      globeEl.current.pointOfView(
        {
          lat: 20,
          lng: 0,
          altitude: 2.5,
        },
        2000,
      )
    }
  }, [])

  const toggleAutoRotate = useCallback(() => {
    setAutoRotate(!autoRotate)
    if (globeEl.current) {
      globeEl.current.controls().autoRotate = !autoRotate
    }
  }, [autoRotate])

  // Dynamic import for Globe component
  const [GlobeComponent, setGlobeComponent] = useState<any>(null)

  useEffect(() => {
    const loadGlobeComponent = async () => {
      if (typeof window !== "undefined") {
        try {
          const { default: Globe } = await import("react-globe.gl")
          setGlobeComponent(() => Globe)
        } catch (error) {
          console.error("Failed to load Globe component:", error)
        }
      }
    }
    loadGlobeComponent()
  }, [])

  return (
    <>
      <section className="py-20 bg-gradient-to-br from-slate-900 via-blue-900 to-indigo-900 relative overflow-hidden">
        {/* Animated Background Stars */}
        <div className="absolute inset-0">
          {[...Array(100)].map((_, i) => (
            <motion.div
              key={i}
              className="absolute w-1 h-1 bg-white rounded-full opacity-60"
              style={{
                left: `${Math.random() * 100}%`,
                top: `${Math.random() * 100}%`,
              }}
              animate={{
                opacity: [0.3, 1, 0.3],
                scale: [0.5, 1, 0.5],
              }}
              transition={{
                duration: 2 + Math.random() * 3,
                repeat: Number.POSITIVE_INFINITY,
                delay: Math.random() * 2,
              }}
            />
          ))}
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <Badge className="bg-blue-500/20 text-blue-300 border-blue-400/30 px-6 py-3 rounded-full mb-6 text-lg backdrop-blur-sm">
              <Globe className="mr-2 h-5 w-5" />
              GLOBAL NETWORK
            </Badge>
            <h2 className="text-4xl lg:text-6xl font-bold text-white mb-6">
              Our Global Partnership
              <br />
              <span className="bg-gradient-to-r from-cyan-400 via-blue-400 to-purple-400 bg-clip-text text-transparent">
                Universe
              </span>
            </h2>
            <p className="text-xl text-blue-200 max-w-4xl mx-auto leading-relaxed">
              Explore our worldwide network in stunning 3D. Click on any country to journey across the globe and
              discover amazing partnership opportunities.
            </p>

            {/* Statistics */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.3 }}
              viewport={{ once: true }}
              className="grid grid-cols-2 md:grid-cols-4 gap-6 mt-12 max-w-4xl mx-auto"
            >
              <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-6 shadow-lg border border-white/20">
                <div className="text-3xl font-bold text-cyan-400 mb-2">{partners.length}</div>
                <div className="text-blue-200 font-medium">Partner Countries</div>
              </div>
              <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-6 shadow-lg border border-white/20">
                <div className="text-3xl font-bold text-blue-400 mb-2">{totalPartnerships}</div>
                <div className="text-blue-200 font-medium">Active Partnerships</div>
              </div>
              <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-6 shadow-lg border border-white/20">
                <div className="text-3xl font-bold text-purple-400 mb-2">{totalOpportunities}</div>
                <div className="text-blue-200 font-medium">Opportunities</div>
              </div>
              <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-6 shadow-lg border border-white/20">
                <div className="text-3xl font-bold text-pink-400 mb-2">50+</div>
                <div className="text-blue-200 font-medium">Cities</div>
              </div>
            </motion.div>
          </motion.div>

          {/* Globe Container */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            viewport={{ once: true }}
            className="grid lg:grid-cols-5 gap-6"
          >
            {/* 3D Globe */}
            <div className="lg:col-span-4">
              <Card className="w-full overflow-hidden shadow-2xl border-0 bg-black backdrop-blur-sm border border-white/20">
                <div ref={containerRef} className="relative h-[600px] w-full bg-black">
                  {GlobeComponent ? (
                    <div className="w-full h-full bg-black">
                      <GlobeComponent
                        ref={globeEl}
                        globeImageUrl="//unpkg.com/three-globe/example/img/earth-blue-marble.jpg"
                        bumpImageUrl="//unpkg.com/three-globe/example/img/earth-topology.png"
                        backgroundImageUrl="//unpkg.com/three-globe/example/img/night-sky.png"
                        // Points (markers)
                        pointsData={pointsData}
                        pointAltitude={0.01}
                        pointColor="color"
                        pointRadius={(d: any) => d.size}
                        pointLabel={(d: any) => {
                          const cityHtml = d.partner ? `<div class="text-xs text-gray-300">${d.partner.city}</div>` : ""
                          return `<div class="bg-black/80 text-white p-2 rounded-lg text-sm"><div class="font-bold">${d.country}</div>${cityHtml}</div>`
                        }}
                        onPointClick={(point: any) => {
                          if (point.partner) {
                            handleCountryClick(point.partner)
                          }
                        }}
                        // Arcs (connections)
                        arcsData={arcsData}
                        arcColor="color"
                        arcDashLength={0.4}
                        arcDashGap={0.2}
                        arcDashAnimateTime={2000}
                        arcStroke={0.5}
                        arcAltitude={0.3}
                        arcLabel={(d: any) => {
                          return `<div class="bg-black/80 text-white p-2 rounded-lg text-sm"><div class="font-bold">Egypt ↔ ${d.partner.country}</div><div class="text-xs text-gray-300">${d.partner.partnerships} partnerships</div></div>`
                        }}
                        onArcClick={(arc: any) => {
                          handleCountryClick(arc.partner)
                        }}
                        // Globe settings - Full width
                        width={containerWidth || 800}
                        height={600}
                        backgroundColor="rgba(0,0,0,1)"
                        showAtmosphere={true}
                        atmosphereColor="#4f46e5"
                        atmosphereAltitude={0.15}
                        // Controls
                        enablePointerInteraction={true}
                        onGlobeReady={() => {
                          if (globeEl.current) {
                            globeEl.current.controls().autoRotate = autoRotate
                            globeEl.current.controls().autoRotateSpeed = 0.5
                            globeEl.current.pointOfView({ lat: 20, lng: 0, altitude: 2.5 })
                          }
                        }}
                      />
                    </div>
                  ) : (
                    <div className="flex items-center justify-center h-full bg-black">
                      <div className="text-center text-white">
                        <motion.div
                          animate={{ rotate: 360 }}
                          transition={{ duration: 2, repeat: Number.POSITIVE_INFINITY, ease: "linear" }}
                          className="w-16 h-16 border-4 border-blue-400 border-t-transparent rounded-full mx-auto mb-4"
                        />
                        <p className="text-lg">Loading 3D Earth...</p>
                        <p className="text-sm text-blue-300 mt-2">Preparing your global adventure</p>
                      </div>
                    </div>
                  )}

                  {/* Globe Controls */}
                  <div className="absolute top-4 right-4 space-y-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={toggleAutoRotate}
                      className="bg-black/40 backdrop-blur-sm border-white/20 text-white hover:bg-white/20"
                    >
                      {autoRotate ? <Pause className="h-4 w-4 mr-2" /> : <Play className="h-4 w-4 mr-2" />}
                      {autoRotate ? "Pause" : "Rotate"}
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={resetView}
                      className="bg-black/40 backdrop-blur-sm border-white/20 text-white hover:bg-white/20"
                    >
                      <RotateCcw className="h-4 w-4 mr-2" />
                      Reset
                    </Button>
                  </div>

                  {/* Instructions */}
                  <div className="absolute bottom-4 left-4 bg-black/60 backdrop-blur-sm rounded-lg p-3 border border-white/20">
                    <p className="text-sm text-white font-medium flex items-center">
                      <MapPin className="inline h-4 w-4 mr-2 text-cyan-400" />
                      Click any point or arc to explore partnerships
                    </p>
                  </div>
                </div>
              </Card>
            </div>

            {/* Partner List Sidebar */}
            <div className="lg:col-span-1">
              <Card className="h-[600px] overflow-hidden shadow-xl border-0 bg-black/40 backdrop-blur-sm border border-white/20">
                <CardContent className="p-6 h-full">
                  <h3 className="text-xl font-bold text-white mb-6 flex items-center">
                    <Building className="mr-2 h-5 w-5 text-cyan-400" />
                    Partner Countries
                  </h3>
                  <div className="space-y-3 overflow-y-auto h-[500px] pr-2">
                    {partners
                      .sort((a, b) => b.partnerships - a.partnerships)
                      .map((partner, index) => (
                        <motion.div
                          key={partner.id}
                          initial={{ opacity: 0, x: 20 }}
                          whileInView={{ opacity: 1, x: 0 }}
                          transition={{ duration: 0.5, delay: index * 0.1 }}
                          viewport={{ once: true }}
                          className={`p-4 rounded-xl cursor-pointer transition-all duration-300 border ${
                            selectedPartner?.id === partner.id
                              ? "bg-gradient-to-r from-blue-500/20 to-purple-500/20 border-blue-400/50 shadow-lg scale-105"
                              : "bg-white/10 hover:bg-white/20 border-white/20 hover:shadow-md hover:scale-102"
                          }`}
                          onClick={() => handleCountryClick(partner)}
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                        >
                          <div className="flex items-center justify-between mb-2">
                            <div className="flex items-center space-x-2">
                              <span className="text-lg">{partner.flag}</span>
                              <div>
                                <div className="font-bold text-white text-sm">{partner.country}</div>
                                <div className="text-xs text-blue-300">{partner.city}</div>
                              </div>
                            </div>
                            <Badge
                              className="text-xs border-0"
                              style={{ backgroundColor: partner.color + "40", color: partner.color }}
                            >
                              {partner.code}
                            </Badge>
                          </div>
                          <div className="grid grid-cols-2 gap-2 text-xs">
                            <div className="text-center">
                              <div className="font-bold text-cyan-400">{partner.partnerships}</div>
                              <div className="text-blue-300">Partnerships</div>
                            </div>
                            <div className="text-center">
                              <div className="font-bold text-purple-400">{partner.opportunities}</div>
                              <div className="text-blue-300">Opportunities</div>
                            </div>
                          </div>
                          <div className="mt-2 text-xs text-blue-200">
                            Est. {partner.established} • {partner.specialties.slice(0, 2).join(", ")}
                          </div>
                        </motion.div>
                      ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </motion.div>

          {/* Selected Partner Details Modal */}
          <AnimatePresence>
            {selectedPartner && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
                onClick={() => setSelectedPartner(null)}
              >
                <motion.div
                  initial={{ scale: 0.8, opacity: 0, y: 50 }}
                  animate={{ scale: 1, opacity: 1, y: 0 }}
                  exit={{ scale: 0.8, opacity: 0, y: 50 }}
                  transition={{ type: "spring", damping: 25, stiffness: 300 }}
                  className="bg-gradient-to-br from-slate-900 to-blue-900 rounded-2xl p-8 max-w-md w-full shadow-2xl border border-white/20"
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center space-x-3">
                      <span className="text-3xl">{selectedPartner.flag}</span>
                      <div>
                        <h3 className="text-2xl font-bold text-white">{selectedPartner.country}</h3>
                        <p className="text-blue-300">{selectedPartner.city}</p>
                      </div>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setSelectedPartner(null)}
                      className="h-8 w-8 p-0 text-white hover:bg-white/20"
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>

                  <p className="text-blue-100 mb-6">{selectedPartner.description}</p>

                  <div className="grid grid-cols-2 gap-4 mb-6">
                    <div className="text-center p-4 bg-cyan-500/20 rounded-xl border border-cyan-400/30">
                      <div className="text-2xl font-bold text-cyan-400">{selectedPartner.partnerships}</div>
                      <div className="text-sm text-blue-300">Active Partnerships</div>
                    </div>
                    <div className="text-center p-4 bg-purple-500/20 rounded-xl border border-purple-400/30">
                      <div className="text-2xl font-bold text-purple-400">{selectedPartner.opportunities}</div>
                      <div className="text-sm text-blue-300">Opportunities</div>
                    </div>
                  </div>

                  <div className="mb-6">
                    <h4 className="font-semibold text-white mb-3 flex items-center">
                      <Zap className="mr-2 h-4 w-4 text-yellow-400" />
                      Specialties
                    </h4>
                    <div className="flex flex-wrap gap-2">
                      {selectedPartner.specialties.map((specialty) => (
                        <Badge key={specialty} className="text-xs border-0 bg-white/20 text-white">
                          {specialty}
                        </Badge>
                      ))}
                    </div>
                  </div>

                  <div className="flex space-x-3">
                    <Button className="flex-1 bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600 text-white">
                      <ExternalLink className="mr-2 h-4 w-4" />
                      View Opportunities
                    </Button>
                    <Button
                      variant="outline"
                      className="flex-1 border-white/30 text-white hover:bg-white/20 bg-transparent"
                    >
                      <Users className="mr-2 h-4 w-4" />
                      Learn More
                    </Button>
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Call to Action */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.6 }}
            viewport={{ once: true }}
            className="text-center mt-16"
          >
            <div className="bg-gradient-to-r from-cyan-600 via-blue-600 to-purple-600 rounded-2xl p-8 text-white shadow-2xl">
              <h3 className="text-2xl lg:text-3xl font-bold mb-4">Ready to Explore the Universe?</h3>
              <p className="text-cyan-100 mb-6 max-w-2xl mx-auto">
                Join thousands of young leaders who have expanded their horizons through our global partnership network.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Button size="lg" className="bg-white text-blue-600 hover:bg-gray-100">
                  <Plane className="mr-2 h-5 w-5" />
                  Explore Opportunities
                </Button>
                <Button
                  size="lg"
                  variant="outline"
                  className="border-white text-white hover:bg-white hover:text-blue-600 bg-transparent"
                >
                  <Users className="mr-2 h-5 w-5" />
                  Become a Partner
                </Button>
              </div>
            </div>
          </motion.div>
        </div>
      </section>
    </>
  )
}
