"use client"

import { useState } from "react"
import { Navigation } from "@/components/navigation"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { MapPin, Calendar, Users, Thermometer, Droplets, Sun, Wind } from "lucide-react"

export default function EgyptPage() {
  const [activeTab, setActiveTab] = useState("attractions")

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-orange-50 to-red-50">
      <Navigation />

      {/* Hero Section with Video Background */}
      <div className="relative h-screen overflow-hidden">
        {/* YouTube Video Background */}
        <div className="absolute inset-0 w-full h-full">
          <iframe
            src="https://www.youtube.com/embed/dQw4w9WgXcQ?autoplay=1&mute=1&loop=1&playlist=dQw4w9WgXcQ&controls=0&showinfo=0&rel=0&iv_load_policy=3&modestbranding=1"
            className="w-full h-full object-cover scale-150"
            allow="autoplay; encrypted-media"
            allowFullScreen
            style={{ pointerEvents: "none" }}
          />
        </div>

        {/* Gradient Overlays */}
        <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/50 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/30" />

        {/* Hero Content */}
        <div className="relative z-10 flex items-center justify-center h-full px-4">
          <div className="text-center text-white max-w-4xl mx-auto">
            <div className="mb-6">
              <Badge variant="secondary" className="bg-amber-500/20 text-amber-200 border-amber-400/30 mb-4">
                🇪🇬 Discover Egypt
              </Badge>
            </div>

            <h1 className="text-5xl md:text-7xl font-bold mb-6 bg-gradient-to-r from-amber-200 via-orange-200 to-red-200 bg-clip-text text-transparent">
              Experience Egypt
            </h1>

            <p className="text-xl md:text-2xl mb-8 text-gray-200 max-w-3xl mx-auto leading-relaxed">
              Embark on a transformative journey through the land of pharaohs, where ancient wonders meet modern
              opportunities
            </p>

            {/* Stats Cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8 max-w-2xl mx-auto">
              <Card className="bg-white/10 backdrop-blur-sm border-white/20">
                <CardContent className="p-4 text-center">
                  <div className="text-2xl font-bold text-amber-200">5000+</div>
                  <div className="text-sm text-gray-300">Years of History</div>
                </CardContent>
              </Card>
              <Card className="bg-white/10 backdrop-blur-sm border-white/20">
                <CardContent className="p-4 text-center">
                  <div className="text-2xl font-bold text-orange-200">100+</div>
                  <div className="text-sm text-gray-300">Ancient Sites</div>
                </CardContent>
              </Card>
              <Card className="bg-white/10 backdrop-blur-sm border-white/20">
                <CardContent className="p-4 text-center">
                  <div className="text-2xl font-bold text-red-200">365</div>
                  <div className="text-sm text-gray-300">Days of Sun</div>
                </CardContent>
              </Card>
              <Card className="bg-white/10 backdrop-blur-sm border-white/20">
                <CardContent className="p-4 text-center">
                  <div className="text-2xl font-bold text-yellow-200">7</div>
                  <div className="text-sm text-gray-300">UNESCO Sites</div>
                </CardContent>
              </Card>
            </div>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button
                size="lg"
                className="bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-700 hover:to-orange-700 text-white px-8 py-3"
              >
                Explore Opportunities
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="border-white/30 text-white hover:bg-white/10 px-8 py-3 bg-transparent"
              >
                Watch Virtual Tour
              </Button>
            </div>
          </div>
        </div>

        {/* Floating Elements */}
        <div className="absolute bottom-10 left-10 animate-bounce">
          <div className="w-4 h-4 bg-amber-400 rounded-full opacity-70"></div>
        </div>
        <div className="absolute top-1/3 right-20 animate-pulse">
          <div className="w-3 h-3 bg-orange-400 rounded-full opacity-60"></div>
        </div>
        <div className="absolute bottom-1/4 right-1/4 animate-bounce delay-1000">
          <div className="w-2 h-2 bg-red-400 rounded-full opacity-50"></div>
        </div>

        {/* Scroll Indicator */}
        <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 animate-bounce">
          <div className="w-6 h-10 border-2 border-white/50 rounded-full flex justify-center">
            <div className="w-1 h-3 bg-white/70 rounded-full mt-2 animate-pulse"></div>
          </div>
        </div>
      </div>

      {/* Why Egypt Section */}
      <section className="py-20 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold mb-6 bg-gradient-to-r from-amber-600 via-orange-600 to-red-600 bg-clip-text text-transparent">
              Why Choose Egypt?
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Egypt offers a unique blend of ancient heritage and modern innovation, making it the perfect destination
              for your AIESEC experience
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <Card className="group hover:shadow-xl transition-all duration-300 border-0 bg-gradient-to-br from-amber-50 to-orange-50">
              <CardContent className="p-8">
                <div className="w-16 h-16 bg-gradient-to-br from-amber-500 to-orange-500 rounded-full flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                  <MapPin className="w-8 h-8 text-white" />
                </div>
                <h3 className="text-2xl font-bold mb-4 text-gray-800">Strategic Location</h3>
                <p className="text-gray-600 leading-relaxed">
                  At the crossroads of Africa, Asia, and Europe, Egypt serves as a gateway to three continents with rich
                  cultural exchange opportunities.
                </p>
              </CardContent>
            </Card>

            <Card className="group hover:shadow-xl transition-all duration-300 border-0 bg-gradient-to-br from-orange-50 to-red-50">
              <CardContent className="p-8">
                <div className="w-16 h-16 bg-gradient-to-br from-orange-500 to-red-500 rounded-full flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                  <Users className="w-8 h-8 text-white" />
                </div>
                <h3 className="text-2xl font-bold mb-4 text-gray-800">Warm Hospitality</h3>
                <p className="text-gray-600 leading-relaxed">
                  Experience the legendary Egyptian hospitality and warmth that has welcomed travelers for millennia,
                  creating lifelong friendships.
                </p>
              </CardContent>
            </Card>

            <Card className="group hover:shadow-xl transition-all duration-300 border-0 bg-gradient-to-br from-red-50 to-amber-50">
              <CardContent className="p-8">
                <div className="w-16 h-16 bg-gradient-to-br from-red-500 to-amber-500 rounded-full flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                  <Calendar className="w-8 h-8 text-white" />
                </div>
                <h3 className="text-2xl font-bold mb-4 text-gray-800">Rich Heritage</h3>
                <p className="text-gray-600 leading-relaxed">
                  Immerse yourself in 5000 years of continuous civilization while contributing to Egypt's bright future
                  through meaningful projects.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Tabbed Content Section */}
      <section className="py-20 px-4 bg-gradient-to-br from-gray-50 to-amber-50">
        <div className="max-w-6xl mx-auto">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsList className="grid w-full grid-cols-3 mb-12 bg-white/50 backdrop-blur-sm">
              <TabsTrigger value="attractions" className="text-lg py-3">
                🏛️ Attractions
              </TabsTrigger>
              <TabsTrigger value="experiences" className="text-lg py-3">
                🎭 Experiences
              </TabsTrigger>
              <TabsTrigger value="cuisine" className="text-lg py-3">
                🍽️ Cuisine
              </TabsTrigger>
            </TabsList>

            <TabsContent value="attractions" className="space-y-8">
              <div className="grid md:grid-cols-2 gap-8">
                <Card className="overflow-hidden group hover:shadow-xl transition-all duration-300">
                  <div className="h-64 bg-gradient-to-br from-amber-400 to-orange-500 relative overflow-hidden">
                    <div className="absolute inset-0 bg-black/20"></div>
                    <div className="absolute bottom-4 left-4 text-white">
                      <h3 className="text-2xl font-bold">Pyramids of Giza</h3>
                      <p className="text-amber-100">The last wonder of the ancient world</p>
                    </div>
                  </div>
                  <CardContent className="p-6">
                    <p className="text-gray-600">
                      Stand before the magnificent pyramids and the Great Sphinx, marveling at the engineering prowess
                      of ancient Egypt.
                    </p>
                  </CardContent>
                </Card>

                <Card className="overflow-hidden group hover:shadow-xl transition-all duration-300">
                  <div className="h-64 bg-gradient-to-br from-blue-400 to-teal-500 relative overflow-hidden">
                    <div className="absolute inset-0 bg-black/20"></div>
                    <div className="absolute bottom-4 left-4 text-white">
                      <h3 className="text-2xl font-bold">Red Sea Riviera</h3>
                      <p className="text-blue-100">World-class diving and beaches</p>
                    </div>
                  </div>
                  <CardContent className="p-6">
                    <p className="text-gray-600">
                      Explore vibrant coral reefs and pristine beaches along the Red Sea coast, perfect for diving and
                      relaxation.
                    </p>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            <TabsContent value="experiences" className="space-y-8">
              <div className="grid md:grid-cols-3 gap-6">
                <Card className="text-center p-6 hover:shadow-lg transition-all duration-300">
                  <div className="w-20 h-20 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full flex items-center justify-center mx-auto mb-4">
                    <span className="text-3xl">🏺</span>
                  </div>
                  <h3 className="text-xl font-bold mb-2">Museum Tours</h3>
                  <p className="text-gray-600">Discover treasures of pharaohs in world-renowned museums</p>
                </Card>

                <Card className="text-center p-6 hover:shadow-lg transition-all duration-300">
                  <div className="w-20 h-20 bg-gradient-to-br from-green-500 to-teal-500 rounded-full flex items-center justify-center mx-auto mb-4">
                    <span className="text-3xl">🐪</span>
                  </div>
                  <h3 className="text-xl font-bold mb-2">Desert Safari</h3>
                  <p className="text-gray-600">Adventure through the Sahara with Bedouin guides</p>
                </Card>

                <Card className="text-center p-6 hover:shadow-lg transition-all duration-300">
                  <div className="w-20 h-20 bg-gradient-to-br from-blue-500 to-indigo-500 rounded-full flex items-center justify-center mx-auto mb-4">
                    <span className="text-3xl">⛵</span>
                  </div>
                  <h3 className="text-xl font-bold mb-2">Nile Cruise</h3>
                  <p className="text-gray-600">Sail the legendary river that gave birth to civilization</p>
                </Card>
              </div>
            </TabsContent>

            <TabsContent value="cuisine" className="space-y-8">
              <div className="grid md:grid-cols-2 gap-8">
                <div className="space-y-6">
                  <h3 className="text-3xl font-bold text-gray-800">Taste of Egypt</h3>
                  <p className="text-lg text-gray-600">
                    Egyptian cuisine is a delightful fusion of Mediterranean, Middle Eastern, and African flavors,
                    offering a culinary journey through history.
                  </p>
                  <div className="space-y-4">
                    <div className="flex items-center space-x-3">
                      <span className="text-2xl">🥙</span>
                      <div>
                        <h4 className="font-semibold">Koshari</h4>
                        <p className="text-gray-600">Egypt's national dish with rice, lentils, and pasta</p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-3">
                      <span className="text-2xl">🧆</span>
                      <div>
                        <h4 className="font-semibold">Falafel (Ta'meya)</h4>
                        <p className="text-gray-600">Crispy fava bean fritters, a breakfast favorite</p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-3">
                      <span className="text-2xl">🍯</span>
                      <div>
                        <h4 className="font-semibold">Baklava</h4>
                        <p className="text-gray-600">Sweet pastry with nuts and honey</p>
                      </div>
                    </div>
                  </div>
                </div>
                <Card className="overflow-hidden">
                  <div className="h-80 bg-gradient-to-br from-yellow-400 via-orange-400 to-red-400 relative">
                    <div className="absolute inset-0 bg-black/10"></div>
                    <div className="absolute bottom-4 left-4 text-white">
                      <h4 className="text-xl font-bold">Traditional Egyptian Feast</h4>
                      <p className="text-yellow-100">A culinary adventure awaits</p>
                    </div>
                  </div>
                </Card>
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </section>

      {/* Climate Section */}
      <section className="py-20 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold mb-6 text-gray-800">Perfect Climate Year-Round</h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Egypt enjoys a desert climate with plenty of sunshine, making it an ideal destination any time of year
            </p>
          </div>

          <div className="grid md:grid-cols-4 gap-6">
            <Card className="text-center p-6 bg-gradient-to-br from-yellow-50 to-amber-50">
              <Sun className="w-12 h-12 text-yellow-500 mx-auto mb-4" />
              <h3 className="text-xl font-bold mb-2">Sunshine</h3>
              <p className="text-3xl font-bold text-yellow-600 mb-2">300+</p>
              <p className="text-gray-600">Days per year</p>
            </Card>

            <Card className="text-center p-6 bg-gradient-to-br from-blue-50 to-cyan-50">
              <Thermometer className="w-12 h-12 text-blue-500 mx-auto mb-4" />
              <h3 className="text-xl font-bold mb-2">Temperature</h3>
              <p className="text-3xl font-bold text-blue-600 mb-2">25°C</p>
              <p className="text-gray-600">Average</p>
            </Card>

            <Card className="text-center p-6 bg-gradient-to-br from-cyan-50 to-teal-50">
              <Droplets className="w-12 h-12 text-cyan-500 mx-auto mb-4" />
              <h3 className="text-xl font-bold mb-2">Humidity</h3>
              <p className="text-3xl font-bold text-cyan-600 mb-2">Low</p>
              <p className="text-gray-600">Comfortable</p>
            </Card>

            <Card className="text-center p-6 bg-gradient-to-br from-gray-50 to-slate-50">
              <Wind className="w-12 h-12 text-gray-500 mx-auto mb-4" />
              <h3 className="text-xl font-bold mb-2">Breeze</h3>
              <p className="text-3xl font-bold text-gray-600 mb-2">Gentle</p>
              <p className="text-gray-600">Mediterranean</p>
            </Card>
          </div>
        </div>
      </section>

      {/* Call to Action */}
      <section className="py-20 px-4 bg-gradient-to-r from-amber-600 via-orange-600 to-red-600">
        <div className="max-w-4xl mx-auto text-center text-white">
          <h2 className="text-4xl md:text-5xl font-bold mb-6">Ready for Your Egyptian Adventure?</h2>
          <p className="text-xl mb-8 opacity-90">
            Join AIESEC and discover the magic of Egypt while making a meaningful impact
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button size="lg" className="bg-white text-orange-600 hover:bg-gray-100 px-8 py-3">
              Apply Now
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="border-white text-white hover:bg-white/10 px-8 py-3 bg-transparent"
            >
              Learn More
            </Button>
          </div>
        </div>
      </section>
    </div>
  )
}
