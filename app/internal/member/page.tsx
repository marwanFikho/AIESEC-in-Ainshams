"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Search, Phone, MapPin, MessageSquare, Calendar, Target, CheckCircle, Send, BarChart3 } from "lucide-react"
import { toast } from "sonner"

interface Submission {
  date: string
  marketResearch: number
  visits: number
  phoneCalls: number
  slots: number
  comments: string
  userId: string
  userName: string
}

export default function MemberDashboard() {
  const [submissions, setSubmissions] = useState<Submission[]>([])
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [formData, setFormData] = useState({
    marketResearch: "",
    visits: "",
    phoneCalls: "",
    slots: "",
    comments: "",
  })

  // Mock user data
  const user = {
    name: "Jana",
    role: "Member",
    function: "IGV",
    avatar: "/placeholder-user.jpg",
    joinDate: "2024-09-01",
    mm: "Sarah",
  }

  const fetchSubmissions = async () => {
    try {
      console.log("🔄 Fetching submissions...")
      const response = await fetch("/api/internal/member/submissions?userId=user_jana")
      const data = await response.json()
      console.log("📊 Fetched submissions:", data)

      if (Array.isArray(data)) {
        setSubmissions(data)
      } else {
        console.warn("⚠️ Invalid submissions data format:", data)
        setSubmissions([])
      }
    } catch (error) {
      console.error("❌ Error fetching submissions:", error)
      setSubmissions([])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchSubmissions()
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitting(true)

    try {
      console.log("📝 Submitting form data:", formData)

      const response = await fetch("/api/internal/member/submit", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          marketResearch: formData.marketResearch,
          visits: formData.visits,
          phoneCalls: formData.phoneCalls,
          slots: formData.slots,
          comments: formData.comments,
          userId: "user_jana",
          userName: "Jana",
        }),
      })

      const result = await response.json()
      console.log("✅ Submit response:", result)

      if (result.success) {
        toast.success("Daily submission saved successfully!")

        // Clear form
        setFormData({
          marketResearch: "",
          visits: "",
          phoneCalls: "",
          slots: "",
          comments: "",
        })

        // Refresh submissions after a delay to ensure data is saved
        setTimeout(() => {
          fetchSubmissions()
        }, 1000)
      } else {
        toast.error("Failed to save submission")
      }
    } catch (error) {
      console.error("❌ Error submitting:", error)
      toast.error("Error submitting data")
    } finally {
      setSubmitting(false)
    }
  }

  // Calculate totals from submissions
  const totals = submissions.reduce(
    (acc, submission) => ({
      marketResearch: acc.marketResearch + (submission.marketResearch || 0),
      visits: acc.visits + (submission.visits || 0),
      phoneCalls: acc.phoneCalls + (submission.phoneCalls || 0),
      slots: acc.slots + (submission.slots || 0),
    }),
    { marketResearch: 0, visits: 0, phoneCalls: 0, slots: 0 },
  )

  console.log("📈 Calculated totals:", totals)

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 p-4">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Avatar className="h-16 w-16 border-4 border-white/20">
              <AvatarImage src={user.avatar || "/placeholder.svg"} alt={user.name} />
              <AvatarFallback className="bg-gradient-to-br from-purple-500 to-blue-500 text-white text-xl">
                {user.name.charAt(0)}
              </AvatarFallback>
            </Avatar>
            <div>
              <h1 className="text-3xl font-bold text-white">Welcome back, {user.name}!</h1>
              <p className="text-purple-200">
                Keep up the great work in the {user.function} function! Track your daily progress and stay connected
                with your team.
              </p>
            </div>
          </div>
          <Badge variant="secondary" className="bg-purple-500/20 text-purple-200 border-purple-400/30">
            {user.role} • {user.function}
          </Badge>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card className="bg-gradient-to-br from-blue-500/20 to-cyan-500/20 border-blue-400/30 backdrop-blur-sm">
            <CardContent className="p-6 text-center">
              <Search className="w-8 h-8 text-blue-400 mx-auto mb-2" />
              <div className="text-3xl font-bold text-white">{totals.marketResearch}</div>
              <div className="text-blue-200 text-sm">Market Research</div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-green-500/20 to-emerald-500/20 border-green-400/30 backdrop-blur-sm">
            <CardContent className="p-6 text-center">
              <MapPin className="w-8 h-8 text-green-400 mx-auto mb-2" />
              <div className="text-3xl font-bold text-white">{totals.visits}</div>
              <div className="text-green-200 text-sm">Visits</div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-purple-500/20 to-pink-500/20 border-purple-400/30 backdrop-blur-sm">
            <CardContent className="p-6 text-center">
              <Phone className="w-8 h-8 text-purple-400 mx-auto mb-2" />
              <div className="text-3xl font-bold text-white">{totals.phoneCalls}</div>
              <div className="text-purple-200 text-sm">Phone Calls</div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-orange-500/20 to-red-500/20 border-orange-400/30 backdrop-blur-sm">
            <CardContent className="p-6 text-center">
              <Target className="w-8 h-8 text-orange-400 mx-auto mb-2" />
              <div className="text-3xl font-bold text-white">{totals.slots}</div>
              <div className="text-orange-200 text-sm">Slots</div>
            </CardContent>
          </Card>
        </div>

        {/* Today's Status */}
        <Card className="bg-white/10 backdrop-blur-sm border-white/20">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <CheckCircle className="w-6 h-6 text-green-400" />
                <span className="text-white font-medium">Today's Status</span>
              </div>
              <Badge variant="secondary" className="bg-green-500/20 text-green-200 border-green-400/30">
                {submissions.some((s) => s.date === new Date().toISOString().split("T")[0]) ? "Complete" : "Pending"}
              </Badge>
            </div>
            {submissions.some((s) => s.date === new Date().toISOString().split("T")[0]) && (
              <p className="text-green-200 mt-2">Daily report submitted</p>
            )}
          </CardContent>
        </Card>

        <div className="grid lg:grid-cols-2 gap-6">
          {/* Daily Submission Form */}
          <Card className="bg-white/10 backdrop-blur-sm border-white/20">
            <CardHeader>
              <CardTitle className="text-white flex items-center space-x-2">
                <Send className="w-5 h-5" />
                <span>Daily Submission - {user.function}</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-blue-200 text-sm font-medium flex items-center space-x-2 mb-2">
                      <Search className="w-4 h-4" />
                      <span>Market Research</span>
                    </label>
                    <Input
                      type="number"
                      min="0"
                      value={formData.marketResearch}
                      onChange={(e) => setFormData({ ...formData, marketResearch: e.target.value })}
                      className="bg-white/10 border-white/20 text-white placeholder-white/50"
                      placeholder="0"
                    />
                  </div>
                  <div>
                    <label className="text-green-200 text-sm font-medium flex items-center space-x-2 mb-2">
                      <MapPin className="w-4 h-4" />
                      <span>Visits</span>
                    </label>
                    <Input
                      type="number"
                      min="0"
                      value={formData.visits}
                      onChange={(e) => setFormData({ ...formData, visits: e.target.value })}
                      className="bg-white/10 border-white/20 text-white placeholder-white/50"
                      placeholder="0"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-purple-200 text-sm font-medium flex items-center space-x-2 mb-2">
                      <Phone className="w-4 h-4" />
                      <span>Phone Calls</span>
                    </label>
                    <Input
                      type="number"
                      min="0"
                      value={formData.phoneCalls}
                      onChange={(e) => setFormData({ ...formData, phoneCalls: e.target.value })}
                      className="bg-white/10 border-white/20 text-white placeholder-white/50"
                      placeholder="0"
                    />
                  </div>
                  <div>
                    <label className="text-orange-200 text-sm font-medium flex items-center space-x-2 mb-2">
                      <Target className="w-4 h-4" />
                      <span>Slots</span>
                    </label>
                    <Input
                      type="number"
                      min="0"
                      value={formData.slots}
                      onChange={(e) => setFormData({ ...formData, slots: e.target.value })}
                      className="bg-white/10 border-white/20 text-white placeholder-white/50"
                      placeholder="0"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-white text-sm font-medium mb-2 block">Comments & Notes</label>
                  <Textarea
                    value={formData.comments}
                    onChange={(e) => setFormData({ ...formData, comments: e.target.value })}
                    className="bg-white/10 border-white/20 text-white placeholder-white/50 min-h-[100px]"
                    placeholder="Add any comments about your day, challenges faced, or achievements..."
                  />
                </div>

                <Button
                  type="submit"
                  disabled={submitting}
                  className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white"
                >
                  {submitting ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                      Submitting...
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4 mr-2" />
                      Submit Daily Report
                    </>
                  )}
                </Button>

                {submissions.some((s) => s.date === new Date().toISOString().split("T")[0]) && (
                  <div className="text-center text-green-200 text-sm flex items-center justify-center space-x-2">
                    <CheckCircle className="w-4 h-4" />
                    <span>Already Submitted Today</span>
                  </div>
                )}
              </form>
            </CardContent>
          </Card>

          {/* Recent Submissions */}
          <Card className="bg-white/10 backdrop-blur-sm border-white/20">
            <CardHeader>
              <CardTitle className="text-white flex items-center space-x-2">
                <BarChart3 className="w-5 h-5" />
                <span>Recent Submissions ({submissions.length})</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="text-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-white mx-auto mb-4"></div>
                  <p className="text-white/70">Loading submissions...</p>
                </div>
              ) : submissions.length === 0 ? (
                <div className="text-center py-8">
                  <Calendar className="w-12 h-12 text-white/30 mx-auto mb-4" />
                  <p className="text-white/70">No submissions yet</p>
                  <p className="text-white/50 text-sm">Submit your first daily report above</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {submissions.slice(0, 5).map((submission, index) => (
                    <div key={index} className="bg-white/5 rounded-lg p-4 border border-white/10">
                      <div className="flex items-center justify-between mb-3">
                        <span className="text-white font-medium">{submission.date}</span>
                        <Badge variant="outline" className="border-white/30 text-white/70">
                          {submission.date === new Date().toISOString().split("T")[0] ? "Today" : "Past"}
                        </Badge>
                      </div>
                      <div className="grid grid-cols-4 gap-4 mb-3">
                        <div className="text-center">
                          <div className="text-lg font-bold text-blue-400">{submission.marketResearch}</div>
                          <div className="text-xs text-blue-200">Research</div>
                        </div>
                        <div className="text-center">
                          <div className="text-lg font-bold text-green-400">{submission.visits}</div>
                          <div className="text-xs text-green-200">Visits</div>
                        </div>
                        <div className="text-center">
                          <div className="text-lg font-bold text-purple-400">{submission.phoneCalls}</div>
                          <div className="text-xs text-purple-200">Calls</div>
                        </div>
                        <div className="text-center">
                          <div className="text-lg font-bold text-orange-400">{submission.slots}</div>
                          <div className="text-xs text-orange-200">Slots</div>
                        </div>
                      </div>
                      {submission.comments && <p className="text-white/70 text-sm italic">"{submission.comments}"</p>}
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions */}
        <Card className="bg-white/10 backdrop-blur-sm border-white/20">
          <CardHeader>
            <CardTitle className="text-white">Quick Actions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Button className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white">
                <MessageSquare className="w-4 h-4 mr-2" />
                Request Feedback
              </Button>
              <Button className="bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 text-white">
                <Calendar className="w-4 h-4 mr-2" />
                View Schedule
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
