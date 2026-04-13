"use client"

import { useState } from "react"
import { Navigation } from "@/components/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Users,
  Globe,
  TrendingUp,
  Award,
  Target,
  Handshake,
  Calendar,
  MapPin,
  Building2,
  Briefcase,
  Heart,
  Trophy,
  Network,
  Rocket,
  Crown,
  Mail,
  Phone,
  ChevronRight,
  GraduationCap,
  BarChart3,
  Zap,
} from "lucide-react"
import Image from "next/image"

export default function PartnershipsPage() {
  const [activeTab, setActiveTab] = useState("overview")

  const partnershipBenefits = [
    {
      icon: <Users className="h-8 w-8 text-blue-600" />,
      title: "Access to Top Talent",
      description:
        "Connect with 500+ motivated students and young professionals from Ain Shams University and across Egypt",
    },
    {
      icon: <Globe className="h-8 w-8 text-green-600" />,
      title: "Global Network",
      description: "Leverage AIESEC's presence in 120+ countries and territories worldwide for international expansion",
    },
    {
      icon: <TrendingUp className="h-8 w-8 text-purple-600" />,
      title: "Brand Visibility",
      description: "Gain exposure to 40,000+ students annually through our events, campaigns, and digital platforms",
    },
    {
      icon: <Award className="h-8 w-8 text-orange-600" />,
      title: "CSR Impact",
      description: "Contribute to youth development and achieve your corporate social responsibility goals",
    },
    {
      icon: <Target className="h-8 w-8 text-red-600" />,
      title: "Targeted Marketing",
      description: "Reach your ideal demographic through our specialized events and targeted campaigns",
    },
    {
      icon: <Handshake className="h-8 w-8 text-indigo-600" />,
      title: "Long-term Partnership",
      description: "Build lasting relationships with Egypt's #1 youth leadership organization",
    },
  ]

  const localEvents = [
    {
      name: "Ain Shams Career Fair",
      description: "Annual career fair connecting 2000+ students with leading employers",
      attendees: "2000+",
      frequency: "Annual",
      type: "Career Development",
      impact: "Direct recruitment & brand exposure",
    },
    {
      name: "Leadership Summit ASU",
      description: "Exclusive leadership development conference for Ain Shams students",
      attendees: "500+",
      frequency: "Bi-annual",
      type: "Leadership",
      impact: "Leadership skill development",
    },
    {
      name: "Innovation Challenge",
      description: "Startup competition fostering entrepreneurship among university students",
      attendees: "300+",
      frequency: "Annual",
      type: "Innovation",
      impact: "Innovation ecosystem building",
    },
    {
      name: "Global Village ASU",
      description: "Cultural exchange event showcasing international opportunities",
      attendees: "800+",
      frequency: "Annual",
      type: "Cultural Exchange",
      impact: "Cultural awareness & diversity",
    },
    {
      name: "Sustainability Week",
      description: "Environmental awareness campaign with workshops and activities",
      attendees: "1000+",
      frequency: "Annual",
      type: "Sustainability",
      impact: "Environmental consciousness",
    },
  ]

  const nationalEvents = [
    {
      name: "National Leadership Conference",
      description: "Egypt's largest youth leadership conference with international speakers",
      attendees: "3000+",
      frequency: "Annual",
      type: "Leadership",
      scope: "National",
      impact: "National leadership development",
    },
    {
      name: "Egypt Youth Summit",
      description: "Premier platform for youth empowerment and policy discussions",
      attendees: "2500+",
      frequency: "Annual",
      type: "Policy & Development",
      scope: "National",
      impact: "Youth policy influence",
    },
    {
      name: "AIESEC Egypt Conference",
      description: "Strategic conference bringing together all Egyptian AIESEC entities",
      attendees: "1500+",
      frequency: "Bi-annual",
      type: "Strategic",
      scope: "National",
      impact: "Network coordination",
    },
    {
      name: "Global Talent Fair Egypt",
      description: "International recruitment fair connecting global opportunities",
      attendees: "5000+",
      frequency: "Annual",
      type: "International Recruitment",
      scope: "National",
      impact: "International talent acquisition",
    },
    {
      name: "Social Impact Festival",
      description: "Nationwide festival promoting social entrepreneurship and impact",
      attendees: "4000+",
      frequency: "Annual",
      type: "Social Impact",
      scope: "National",
      impact: "Social innovation ecosystem",
    },
  ]

  const services = [
    {
      icon: <Building2 className="h-12 w-12 text-blue-600" />,
      title: "University Campus Activation",
      description:
        "Direct access to university campuses with branded booths, presentations, and student engagement activities",
      features: [
        "Campus booths & exhibitions",
        "Student presentations",
        "Brand activation events",
        "Direct recruitment drives",
      ],
      color: "from-blue-500 to-cyan-500",
    },
    {
      icon: <Calendar className="h-12 w-12 text-green-600" />,
      title: "Conferences & Events",
      description: "Large-scale events and conferences with hundreds of participants for maximum brand exposure",
      features: [
        "Event sponsorship opportunities",
        "Speaking slots",
        "Networking sessions",
        "Brand visibility packages",
      ],
      color: "from-green-500 to-emerald-500",
    },
    {
      icon: <Users className="h-12 w-12 text-purple-600" />,
      title: "Foreign Talents Hiring",
      description: "Connect with international talent through our global exchange programs and recruitment services",
      features: [
        "Global talent pool access",
        "International recruitment",
        "Cross-cultural hiring",
        "Visa support assistance",
      ],
      color: "from-purple-500 to-pink-500",
    },
    {
      icon: <Briefcase className="h-12 w-12 text-orange-600" />,
      title: "Employer Branding",
      description: "Comprehensive employer branding solutions including workshops, seminars, and brand positioning",
      features: ["Brand workshops", "Company presentations", "Talent attraction strategies", "Employer positioning"],
      color: "from-orange-500 to-red-500",
    },
    {
      icon: <Heart className="h-12 w-12 text-red-600" />,
      title: "Corporate Social Responsibility",
      description: "Impactful CSR programs that create positive change while enhancing your corporate image",
      features: [
        "Community impact projects",
        "Youth development programs",
        "Sustainability initiatives",
        "Social impact measurement",
      ],
      color: "from-red-500 to-pink-500",
    },
  ]

  const partnershipStats = [
    { number: "500+", label: "Active Members", icon: <Users className="h-6 w-6" /> },
    { number: "40K+", label: "Annual Reach", icon: <Globe className="h-6 w-6" /> },
    { number: "120+", label: "Global Partners", icon: <Handshake className="h-6 w-6" /> },
    { number: "#1", label: "Ranking Globally", icon: <Crown className="h-6 w-6" /> },
  ]

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      <Navigation />

      {/* Hero Section */}
      <section className="relative pt-20 pb-16 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-blue-600 to-purple-600 opacity-10"></div>
        <div className="container mx-auto px-4 relative z-10">
          <div className="text-center max-w-4xl mx-auto">
            <Badge className="mb-4 bg-gradient-to-r from-amber-100 to-orange-100 text-orange-700 hover:from-amber-200 hover:to-orange-200 px-6 py-2 text-lg font-semibold">
              Partnership Opportunities with Egypt's #1 Youth Organization
            </Badge>
            <h1 className="text-5xl md:text-6xl font-bold mb-6 bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              Partner with Egypt's Leading Youth Organization
            </h1>
            <p className="text-xl text-gray-600 mb-8 leading-relaxed">
              Join forces with AIESEC in Ain Shams University, ranked #1 globally, to access top talent, expand your
              reach, and create meaningful impact in the lives of young leaders across Egypt and beyond.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button
                size="lg"
                className="bg-gradient-to-r from-blue-600 to-indigo-700 hover:from-blue-700 hover:to-indigo-800 text-white px-8 py-3 rounded-full shadow-lg hover:shadow-xl transition-all duration-300"
              >
                <Handshake className="mr-2 h-5 w-5" />
                Become a Partner
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="border-2 border-blue-600 text-blue-600 hover:bg-blue-50 px-8 py-3 rounded-full bg-transparent transition-all duration-300"
              >
                <Calendar className="mr-2 h-5 w-5" />
                Schedule a Meeting
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 bg-white">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {partnershipStats.map((stat, index) => (
              <div key={stat.label} className="text-center group hover:scale-105 transition-transform duration-300">
                <div className="flex justify-center mb-3 text-blue-600 group-hover:text-purple-600 transition-colors">
                  {stat.icon}
                </div>
                <div className="text-4xl font-bold text-gray-800 mb-2">{stat.number}</div>
                <div className="text-gray-600">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Main Content Tabs */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsList className="grid w-full grid-cols-4 mb-8 bg-gray-100 p-1 rounded-xl">
              <TabsTrigger
                value="overview"
                className="rounded-lg data-[state=active]:bg-white data-[state=active]:shadow-sm"
              >
                Overview
              </TabsTrigger>
              <TabsTrigger
                value="services"
                className="rounded-lg data-[state=active]:bg-white data-[state=active]:shadow-sm"
              >
                Our Services
              </TabsTrigger>
              <TabsTrigger
                value="events"
                className="rounded-lg data-[state=active]:bg-white data-[state=active]:shadow-sm"
              >
                Events
              </TabsTrigger>
              <TabsTrigger
                value="partners"
                className="rounded-lg data-[state=active]:bg-white data-[state=active]:shadow-sm"
              >
                Our Partners
              </TabsTrigger>
            </TabsList>

            <TabsContent value="overview" className="space-y-16">
              {/* Partnership Benefits */}
              <div>
                <div className="text-center mb-12">
                  <Badge className="bg-blue-100 text-blue-700 px-4 py-2 rounded-full mb-4">PARTNERSHIP BENEFITS</Badge>
                  <h2 className="text-4xl font-bold mb-4">Why Partner with Us?</h2>
                  <p className="text-xl text-gray-600 max-w-3xl mx-auto">
                    Discover the unique advantages of partnering with AIESEC in Ain Shams University, Egypt's #1 youth
                    organization
                  </p>
                </div>
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
                  {partnershipBenefits.map((benefit, index) => (
                    <Card key={index} className="hover:shadow-xl transition-all duration-300 border-0 shadow-lg group">
                      <CardHeader className="text-center">
                        <div className="mb-4 group-hover:scale-110 transition-transform duration-300">
                          {benefit.icon}
                        </div>
                        <CardTitle className="text-xl">{benefit.title}</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <CardDescription className="text-gray-600 text-center">{benefit.description}</CardDescription>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>

              {/* Value Proposition */}
              <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-3xl p-12">
                <div className="text-center mb-8">
                  <Crown className="h-16 w-16 text-amber-500 mx-auto mb-4" />
                  <h3 className="text-3xl font-bold text-gray-800 mb-4">Egypt's #1 Youth Organization</h3>
                  <p className="text-lg text-gray-600 max-w-2xl mx-auto">
                    Recognized globally for our exceptional growth and impact, we offer unparalleled access to Egypt's
                    most talented young professionals.
                  </p>
                </div>
                <div className="grid md:grid-cols-3 gap-8">
                  <div className="text-center">
                    <BarChart3 className="h-12 w-12 text-green-600 mx-auto mb-4" />
                    <h4 className="text-xl font-bold text-gray-800 mb-2">9000% Growth</h4>
                    <p className="text-gray-600">Recognized by AIESEC International for extraordinary growth</p>
                  </div>
                  <div className="text-center">
                    <Trophy className="h-12 w-12 text-amber-600 mx-auto mb-4" />
                    <h4 className="text-xl font-bold text-gray-800 mb-2">Global Recognition</h4>
                    <p className="text-gray-600">Ranked #1 globally among all AIESEC entities worldwide</p>
                  </div>
                  <div className="text-center">
                    <Zap className="h-12 w-12 text-purple-600 mx-auto mb-4" />
                    <h4 className="text-xl font-bold text-gray-800 mb-2">Proven Impact</h4>
                    <p className="text-gray-600">Over 10,000 life-changing exchanges facilitated globally</p>
                  </div>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="services" className="space-y-16">
              <div>
                <div className="text-center mb-12">
                  <Badge className="bg-green-100 text-green-700 px-4 py-2 rounded-full mb-4">OUR SERVICES</Badge>
                  <h2 className="text-4xl font-bold mb-4">What We Offer</h2>
                  <p className="text-xl text-gray-600 max-w-3xl mx-auto">
                    Comprehensive partnership solutions tailored to your business needs and objectives
                  </p>
                </div>
                <div className="grid lg:grid-cols-2 gap-8 mb-12">
                  {services.map((service, index) => (
                    <Card
                      key={index}
                      className="hover:shadow-xl transition-all duration-300 border-0 shadow-lg overflow-hidden group"
                    >
                      <CardHeader className="bg-gradient-to-r from-gray-50 to-gray-100 group-hover:from-blue-50 group-hover:to-indigo-50 transition-all duration-300">
                        <div className="flex items-center space-x-4">
                          <div
                            className={`p-3 rounded-xl bg-gradient-to-r ${service.color} shadow-lg group-hover:scale-110 transition-transform duration-300`}
                          >
                            {service.icon}
                          </div>
                          <div>
                            <CardTitle className="text-2xl">{service.title}</CardTitle>
                          </div>
                        </div>
                        <CardDescription className="text-gray-600 mt-4">{service.description}</CardDescription>
                      </CardHeader>
                      <CardContent className="pt-6">
                        <div className="grid grid-cols-1 gap-3">
                          {service.features.map((feature, idx) => (
                            <div key={idx} className="flex items-center">
                              <ChevronRight className="h-4 w-4 text-blue-600 mr-3 flex-shrink-0" />
                              <span className="text-sm text-gray-700">{feature}</span>
                            </div>
                          ))}
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>

                {/* Services Overview Image */}
                <Card className="overflow-hidden shadow-2xl">
                  <CardHeader className="bg-gradient-to-r from-blue-600 to-indigo-700 text-white text-center">
                    <CardTitle className="text-2xl">Our Complete Service Portfolio</CardTitle>
                    <CardDescription className="text-blue-100">
                      Comprehensive solutions for talent acquisition, branding, and social impact
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="p-0">
                    <Image
                      src="/images/products-services.png"
                      alt="Our Services Overview"
                      width={1200}
                      height={600}
                      className="w-full h-auto"
                    />
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            <TabsContent value="events" className="space-y-16">
              <div>
                <div className="text-center mb-12">
                  <Badge className="bg-purple-100 text-purple-700 px-4 py-2 rounded-full mb-4">OUR EVENTS</Badge>
                  <h2 className="text-4xl font-bold mb-4">Event Portfolio</h2>
                  <p className="text-xl text-gray-600 max-w-3xl mx-auto">
                    Connect with thousands of students and professionals through our signature local and national events
                  </p>
                </div>

                {/* Local Events */}
                <div className="mb-16">
                  <div className="flex items-center justify-center mb-8">
                    <MapPin className="h-6 w-6 text-blue-600 mr-2" />
                    <h3 className="text-3xl font-bold text-center">Local Events - Ain Shams University</h3>
                  </div>
                  <p className="text-center text-gray-600 mb-8 max-w-2xl mx-auto">
                    Campus-focused events targeting Ain Shams University's 200,000+ student body
                  </p>
                  <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {localEvents.map((event, index) => (
                      <Card
                        key={index}
                        className="hover:shadow-xl transition-all duration-300 border-0 shadow-lg group"
                      >
                        <CardHeader>
                          <div className="flex justify-between items-start mb-2">
                            <Badge variant="outline" className="text-blue-600 border-blue-600 group-hover:bg-blue-50">
                              {event.type}
                            </Badge>
                            <Badge variant="secondary" className="bg-gray-100 text-gray-700">
                              {event.frequency}
                            </Badge>
                          </div>
                          <CardTitle className="text-xl group-hover:text-blue-600 transition-colors">
                            {event.name}
                          </CardTitle>
                          <CardDescription className="text-gray-600">{event.description}</CardDescription>
                        </CardHeader>
                        <CardContent>
                          <div className="space-y-2">
                            <div className="flex items-center justify-between">
                              <div className="flex items-center">
                                <Users className="h-4 w-4 text-gray-500 mr-2" />
                                <span className="font-semibold text-green-600">{event.attendees} attendees</span>
                              </div>
                            </div>
                            <div className="flex items-center">
                              <Target className="h-4 w-4 text-gray-500 mr-2" />
                              <span className="text-sm text-gray-600">{event.impact}</span>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </div>

                {/* National Events */}
                <div>
                  <div className="flex items-center justify-center mb-8">
                    <Globe className="h-6 w-6 text-purple-600 mr-2" />
                    <h3 className="text-3xl font-bold text-center">National Events - AIESEC Egypt</h3>
                  </div>
                  <p className="text-center text-gray-600 mb-8 max-w-2xl mx-auto">
                    Egypt-wide events connecting you with the entire AIESEC Egypt network and beyond
                  </p>
                  <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {nationalEvents.map((event, index) => (
                      <Card
                        key={index}
                        className="hover:shadow-xl transition-all duration-300 border-0 shadow-lg border-l-4 border-l-purple-500 group"
                      >
                        <CardHeader>
                          <div className="flex justify-between items-start mb-2">
                            <Badge className="bg-purple-100 text-purple-800 hover:bg-purple-200 group-hover:bg-purple-200">
                              {event.type}
                            </Badge>
                            <Badge variant="secondary" className="bg-gray-100 text-gray-700">
                              {event.frequency}
                            </Badge>
                          </div>
                          <CardTitle className="text-xl group-hover:text-purple-600 transition-colors">
                            {event.name}
                          </CardTitle>
                          <CardDescription className="text-gray-600">{event.description}</CardDescription>
                        </CardHeader>
                        <CardContent>
                          <div className="space-y-2">
                            <div className="flex items-center justify-between">
                              <div className="flex items-center">
                                <Users className="h-4 w-4 text-gray-500 mr-2" />
                                <span className="font-semibold text-purple-600">{event.attendees} attendees</span>
                              </div>
                              <Badge variant="outline" className="text-purple-600 border-purple-600">
                                {event.scope}
                              </Badge>
                            </div>
                            <div className="flex items-center">
                              <Target className="h-4 w-4 text-gray-500 mr-2" />
                              <span className="text-sm text-gray-600">{event.impact}</span>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="partners" className="space-y-16">
              <div>
                <div className="text-center mb-12">
                  <Badge className="bg-amber-100 text-amber-700 px-4 py-2 rounded-full mb-4">OUR PARTNERS</Badge>
                  <h2 className="text-4xl font-bold mb-4">Trusted by Industry Leaders</h2>
                  <p className="text-xl text-gray-600 max-w-3xl mx-auto">
                    Join an elite network of 120+ leading organizations that trust AIESEC for their partnership needs
                  </p>
                </div>

                <div className="space-y-12">
                  <Card className="overflow-hidden shadow-2xl">
                    <CardHeader className="bg-gradient-to-r from-blue-600 to-blue-700 text-white">
                      <CardTitle className="text-2xl flex items-center">
                        <Building2 className="mr-3 h-6 w-6" />
                        Employer Branding Partners
                      </CardTitle>
                      <CardDescription className="text-blue-100">
                        Leading companies that trust us for talent acquisition and employer branding
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="p-8">
                      <Image
                        src="/images/employer-branding-partners.png"
                        alt="Employer Branding Partners"
                        width={1200}
                        height={400}
                        className="w-full h-auto rounded-lg shadow-lg"
                      />
                    </CardContent>
                  </Card>

                  <Card className="overflow-hidden shadow-2xl">
                    <CardHeader className="bg-gradient-to-r from-green-600 to-green-700 text-white">
                      <CardTitle className="text-2xl flex items-center">
                        <TrendingUp className="mr-3 h-6 w-6" />
                        FinTech Partners
                      </CardTitle>
                      <CardDescription className="text-green-100">
                        Financial technology leaders driving innovation in Egypt
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="p-8">
                      <Image
                        src="/images/fintech-partners.png"
                        alt="FinTech Partners"
                        width={1200}
                        height={400}
                        className="w-full h-auto rounded-lg shadow-lg"
                      />
                    </CardContent>
                  </Card>

                  <Card className="overflow-hidden shadow-2xl">
                    <CardHeader className="bg-gradient-to-r from-purple-600 to-purple-700 text-white">
                      <CardTitle className="text-2xl flex items-center">
                        <GraduationCap className="mr-3 h-6 w-6" />
                        Education & Technology Partners
                      </CardTitle>
                      <CardDescription className="text-purple-100">
                        Educational institutions and tech companies shaping the future
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="p-8">
                      <Image
                        src="/images/education-telecom-partners.png"
                        alt="Education and Technology Partners"
                        width={1200}
                        height={400}
                        className="w-full h-auto rounded-lg shadow-lg"
                      />
                    </CardContent>
                  </Card>
                </div>

                {/* Partnership Success Stories */}
                <div className="bg-gradient-to-r from-gray-50 to-gray-100 rounded-3xl p-12">
                  <div className="text-center mb-8">
                    <Trophy className="h-16 w-16 text-amber-500 mx-auto mb-4" />
                    <h3 className="text-3xl font-bold text-gray-800 mb-4">Partnership Success Stories</h3>
                    <p className="text-lg text-gray-600 max-w-2xl mx-auto">
                      Our partners have achieved remarkable results through strategic collaboration with AIESEC in Ain
                      Shams University
                    </p>
                  </div>
                  <div className="grid md:grid-cols-3 gap-8">
                    <div className="text-center">
                      <div className="text-4xl font-bold text-blue-600 mb-2">85%</div>
                      <div className="text-gray-600">Partner Retention Rate</div>
                    </div>
                    <div className="text-center">
                      <div className="text-4xl font-bold text-green-600 mb-2">40K+</div>
                      <div className="text-gray-600">Annual Brand Impressions</div>
                    </div>
                    <div className="text-center">
                      <div className="text-4xl font-bold text-purple-600 mb-2">95%</div>
                      <div className="text-gray-600">Partner Satisfaction Score</div>
                    </div>
                  </div>
                </div>
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 bg-gradient-to-r from-blue-600 to-purple-600 text-white">
        <div className="container mx-auto px-4 text-center">
          <div className="max-w-3xl mx-auto">
            <Rocket className="h-16 w-16 mx-auto mb-6 text-white" />
            <h2 className="text-4xl font-bold mb-6">Ready to Partner with Us?</h2>
            <p className="text-xl mb-8 text-blue-100">
              Join Egypt's most impactful youth organization and unlock unprecedented opportunities for growth, talent
              acquisition, and meaningful social impact.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button
                size="lg"
                className="bg-white text-blue-600 hover:bg-gray-100 px-8 py-3 rounded-full shadow-lg hover:shadow-xl transition-all duration-300"
              >
                <Handshake className="mr-2 h-5 w-5" />
                Start Partnership
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="border-2 border-white text-white hover:bg-white hover:text-blue-600 px-8 py-3 rounded-full bg-transparent transition-all duration-300"
              >
                <Calendar className="mr-2 h-5 w-5" />
                Book Consultation
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section className="py-16 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold mb-6">Get in Touch</h2>
              <p className="text-gray-600 mb-8">
                Ready to explore partnership opportunities? Our team is here to help you find the perfect collaboration
                model.
              </p>
            </div>
            <div className="grid md:grid-cols-2 gap-8">
              <Card className="hover:shadow-lg transition-shadow duration-300">
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <Network className="h-5 w-5 mr-2 text-blue-600" />
                    Partnership Inquiries
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-600 mb-4">For general partnership questions and opportunities</p>
                  <div className="space-y-2 mb-4">
                    <div className="flex items-center text-sm text-gray-600">
                      <Mail className="h-4 w-4 mr-2" />
                      partnerships@aiesecasu.org
                    </div>
                    <div className="flex items-center text-sm text-gray-600">
                      <Phone className="h-4 w-4 mr-2" />
                      +20 100 123 4567
                    </div>
                  </div>
                  <Button className="w-full bg-blue-600 hover:bg-blue-700">Contact Partnership Team</Button>
                </CardContent>
              </Card>
              <Card className="hover:shadow-lg transition-shadow duration-300">
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <Trophy className="h-5 w-5 mr-2 text-green-600" />
                    Event Sponsorship
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-600 mb-4">For event sponsorship and brand activation opportunities</p>
                  <div className="space-y-2 mb-4">
                    <div className="flex items-center text-sm text-gray-600">
                      <Mail className="h-4 w-4 mr-2" />
                      events@aiesecasu.org
                    </div>
                    <div className="flex items-center text-sm text-gray-600">
                      <Phone className="h-4 w-4 mr-2" />
                      +20 100 987 6543
                    </div>
                  </div>
                  <Button
                    className="w-full bg-transparent"
                    variant="outline"
                    className="border-green-600 text-green-600 hover:bg-green-50"
                  >
                    Contact Events Team
                  </Button>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
