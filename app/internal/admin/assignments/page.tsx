"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { ArrowLeft, Users, UserCheck, RefreshCw } from "lucide-react"
import { useRouter } from "next/navigation"

interface User {
  id: string
  email: string
  fullName: string
  role: string
  function: string
  status: string
  assignedToVP?: string
}

export default function AdminAssignments() {
  const [users, setUsers] = useState<User[]>([])
  const [loading, setLoading] = useState(true)
  const router = useRouter()

  useEffect(() => {
    fetchUsers()
  }, [])

  const fetchUsers = async () => {
    try {
      const response = await fetch("/api/internal/admin/users")
      if (response.ok) {
        const data = await response.json()
        // Combine active and pending users
        const allUsers = [...(data.active || []), ...(data.pending || [])]
        setUsers(allUsers)
        console.log("Fetched users:", allUsers)
      }
    } catch (error) {
      console.error("Failed to fetch users:", error)
    } finally {
      setLoading(false)
    }
  }

  const assignMMToVP = async (mmId: string, vpId: string) => {
    try {
      const response = await fetch("/api/internal/admin/assign-mm-to-vp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mmId, vpId }),
      })

      if (response.ok) {
        alert("MM assigned to VP successfully!")
        fetchUsers()
      } else {
        const errorData = await response.json()
        alert(`Failed to assign MM to VP: ${errorData.error}`)
      }
    } catch (error) {
      console.error("Error assigning MM to VP:", error)
      alert("Error assigning MM to VP")
    }
  }

  const runAutoFix = async () => {
    try {
      const response = await fetch("/api/internal/admin/fix-assignments", {
        method: "POST",
      })

      if (response.ok) {
        const result = await response.json()
        alert(`Auto-fix completed! ${result.assignedCount} MMs were assigned.`)
        fetchUsers()
      } else {
        alert("Auto-fix failed")
      }
    } catch (error) {
      console.error("Error running auto-fix:", error)
      alert("Error running auto-fix")
    }
  }

  // Filter users by status = active
  const activeUsers = users.filter((user) => user.status === "active")
  const ebMembers = activeUsers.filter((user) => user.role === "EB")
  const mmMembers = activeUsers.filter((user) => user.role === "MM")

  // Group by function
  const functions = ["IGV", "IGT", "OGV", "OGT", "BXP", "B2B", "TM", "F&L"]

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-900 via-purple-900 to-indigo-900 flex items-center justify-center">
        <div className="text-white text-center">
          <RefreshCw className="h-8 w-8 animate-spin mx-auto mb-4" />
          <p>Loading assignments...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-900 via-purple-900 to-indigo-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center space-x-4">
            <Button variant="ghost" onClick={() => router.back()} className="text-white hover:bg-white/10">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back
            </Button>
            <div>
              <h1 className="text-3xl font-bold text-white">Manual Assignments</h1>
              <p className="text-blue-200">Assign MMs to their VPs manually</p>
            </div>
          </div>
          <div className="flex space-x-4">
            <Button onClick={runAutoFix} className="bg-green-600 hover:bg-green-700 text-white">
              <RefreshCw className="h-4 w-4 mr-2" />
              Auto-Fix Assignments
            </Button>
            <Button onClick={fetchUsers} variant="outline" className="border-white/20 text-white hover:bg-white/10">
              <RefreshCw className="h-4 w-4 mr-2" />
              Refresh
            </Button>
          </div>
        </div>

        {/* Debug Info */}
        <Card className="bg-white/10 backdrop-blur-sm border-white/20 mb-6">
          <CardHeader>
            <CardTitle className="text-white">System Overview</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
              <div>
                <p className="text-2xl font-bold text-white">{activeUsers.length}</p>
                <p className="text-blue-200 text-sm">Total Active Users</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-green-400">{ebMembers.length}</p>
                <p className="text-blue-200 text-sm">EB Members (VPs)</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-purple-400">{mmMembers.length}</p>
                <p className="text-blue-200 text-sm">Middle Managers</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-yellow-400">{mmMembers.filter((mm) => mm.assignedToVP).length}</p>
                <p className="text-blue-200 text-sm">Assigned MMs</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="grid gap-6">
          {functions.map((func) => {
            const vp = ebMembers.find((eb) => eb.function === func)
            const mms = mmMembers.filter((mm) => mm.function === func)

            return (
              <Card key={func} className="bg-white/10 backdrop-blur-sm border-white/20">
                <CardHeader>
                  <CardTitle className="text-white flex items-center">
                    <Users className="mr-2 h-6 w-6" />
                    {func} Function
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid lg:grid-cols-2 gap-6">
                    {/* VP Section */}
                    <div>
                      <h3 className="text-white font-semibold mb-3">Vice President</h3>
                      {vp ? (
                        <div className="p-3 bg-green-500/20 border border-green-400/30 rounded-lg">
                          <div className="flex items-center space-x-3">
                            <div className="w-10 h-10 bg-gradient-to-r from-green-500 to-blue-500 rounded-full flex items-center justify-center text-white font-bold">
                              {vp.fullName
                                .split(" ")
                                .map((n: string) => n[0])
                                .join("")}
                            </div>
                            <div>
                              <p className="text-white font-medium">{vp.fullName}</p>
                              <p className="text-green-200 text-sm">{vp.email}</p>
                              <p className="text-green-300 text-xs">ID: {vp.id}</p>
                            </div>
                          </div>
                        </div>
                      ) : (
                        <div className="p-3 bg-red-500/20 border border-red-400/30 rounded-lg text-center">
                          <p className="text-red-200">No VP assigned to {func}</p>
                        </div>
                      )}
                    </div>

                    {/* MMs Section */}
                    <div>
                      <h3 className="text-white font-semibold mb-3">Middle Managers ({mms.length})</h3>
                      <div className="space-y-2 max-h-48 overflow-y-auto">
                        {mms.map((mm) => (
                          <div key={mm.id} className="p-3 bg-white/5 border border-white/20 rounded-lg">
                            <div className="flex items-center justify-between">
                              <div className="flex items-center space-x-3">
                                <div className="w-8 h-8 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center text-white text-sm font-bold">
                                  {mm.fullName
                                    .split(" ")
                                    .map((n: string) => n[0])
                                    .join("")}
                                </div>
                                <div>
                                  <p className="text-white font-medium">{mm.fullName}</p>
                                  <p className="text-blue-200 text-xs">{mm.email}</p>
                                  <p className="text-blue-300 text-xs">ID: {mm.id}</p>
                                </div>
                              </div>
                              <div className="flex items-center space-x-2">
                                {mm.assignedToVP ? (
                                  <Badge className="bg-green-500/20 text-green-300 border-green-400/30">
                                    <UserCheck className="h-3 w-3 mr-1" />
                                    Assigned
                                  </Badge>
                                ) : (
                                  <>
                                    <Badge className="bg-orange-500/20 text-orange-300 border-orange-400/30">
                                      Unassigned
                                    </Badge>
                                    {vp && (
                                      <Button
                                        size="sm"
                                        onClick={() => assignMMToVP(mm.id, vp.id)}
                                        className="bg-blue-600 hover:bg-blue-700 text-white"
                                      >
                                        Assign to VP
                                      </Button>
                                    )}
                                  </>
                                )}
                              </div>
                            </div>
                          </div>
                        ))}
                        {mms.length === 0 && (
                          <div className="text-center py-4 text-blue-200">
                            <p>No MMs in {func} function</p>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>
      </div>
    </div>
  )
}
