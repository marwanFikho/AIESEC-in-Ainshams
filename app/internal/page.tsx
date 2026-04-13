"use client"

import type React from "react"

import { useState } from "react"
import { motion } from "framer-motion"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { Shield, Mail, Lock, User, ArrowLeft, CheckCircle, AlertCircle, LogIn, UserPlus } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"

const FUNCTIONS = [
  { value: "IGV", label: "IGV - Incoming Global Volunteer" },
  { value: "IGT", label: "IGT - Incoming Global Talent" },
  { value: "OGV", label: "OGV - Outgoing Global Volunteer" },
  { value: "OGT", label: "OGT - Outgoing Global Talent" },
  { value: "BXP", label: "BXP - Brand Experience" },
  { value: "B2B", label: "B2B - Business to Business" },
  { value: "TM", label: "TM - Talent Management" },
  { value: "F&L", label: "F&L - Finance & Legal" },
]

const ROLES = [
  { value: "EB", label: "EB - Executive Board" },
  { value: "MM", label: "MM - Middle Manager" },
  { value: "Member", label: "Member" },
]

export default function InternalPage() {
  const [activeTab, setActiveTab] = useState("login")
  const [isLoading, setIsLoading] = useState(false)
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null)
  const router = useRouter()

  // Login form state
  const [loginData, setLoginData] = useState({
    email: "",
    password: "",
  })

  // Signup form state
  const [signupData, setSignupData] = useState({
    fullName: "",
    email: "",
    password: "",
    confirmPassword: "",
    role: "",
    function: "",
  })

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setMessage(null)

    try {
      const response = await fetch("/api/internal/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(loginData),
      })

      const result = await response.json()

      if (response.ok) {
        setMessage({ type: "success", text: "Login successful! Redirecting..." })
        // Store user session
        localStorage.setItem("internal_user", JSON.stringify(result.user))

        // Redirect based on role
        setTimeout(() => {
          switch (result.user.role) {
            case "Admin":
              router.push("/internal/admin")
              break
            case "EB":
              router.push("/internal/eb")
              break
            case "MM":
              router.push("/internal/mm")
              break
            case "Member":
              router.push("/internal/member")
              break
            default:
              router.push("/internal/dashboard")
          }
        }, 1500)
      } else {
        setMessage({ type: "error", text: result.error || "Login failed" })
      }
    } catch (error) {
      setMessage({ type: "error", text: "Network error. Please try again." })
    } finally {
      setIsLoading(false)
    }
  }

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setMessage(null)

    // Validation
    if (signupData.password !== signupData.confirmPassword) {
      setMessage({ type: "error", text: "Passwords do not match" })
      setIsLoading(false)
      return
    }

    if (!signupData.email.includes("@aiesec.net")) {
      setMessage({ type: "error", text: "Please use your AIESEC email (@aiesec.net)" })
      setIsLoading(false)
      return
    }

    try {
      const response = await fetch("/api/internal/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: signupData.fullName,
          email: signupData.email,
          password: signupData.password,
          role: signupData.role,
          function: signupData.function,
        }),
      })

      const result = await response.json()

      if (response.ok) {
        setMessage({
          type: "success",
          text: "Account request submitted! Please wait for admin approval.",
        })
        setSignupData({
          fullName: "",
          email: "",
          password: "",
          confirmPassword: "",
          role: "",
          function: "",
        })
      } else {
        setMessage({ type: "error", text: result.error || "Signup failed" })
      }
    } catch (error) {
      setMessage({ type: "error", text: "Network error. Please try again." })
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 flex items-center justify-center p-4">
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-10">
        <div
          className="absolute inset-0"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fillRule='evenodd'%3E%3Cg fill='%23ffffff' fillOpacity='0.1'%3E%3Ccircle cx='30' cy='30' r='2'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
          }}
        />
      </div>

      <div className="relative z-10 w-full max-w-md">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center mb-8"
        >
          <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-r from-purple-500 to-indigo-500 rounded-full mb-4 shadow-lg">
            <Shield className="h-8 w-8 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-white mb-2">AIESEC Internal Tool</h1>
          <p className="text-purple-200">Ain Shams University</p>

          {/* Back to Home */}
          <Link href="/">
            <Button variant="ghost" size="sm" className="mt-4 text-purple-200 hover:text-white hover:bg-white/10">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Home
            </Button>
          </Link>
        </motion.div>

        {/* Main Card */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
        >
          <Card className="bg-white/10 backdrop-blur-lg border-white/20 shadow-2xl">
            <CardHeader className="text-center pb-4">
              <CardTitle className="text-white text-xl">Access Your Dashboard</CardTitle>
            </CardHeader>
            <CardContent>
              <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
                <TabsList className="grid w-full grid-cols-2 bg-white/10 border-white/20">
                  <TabsTrigger
                    value="login"
                    className="text-white data-[state=active]:bg-white data-[state=active]:text-purple-900"
                  >
                    <LogIn className="mr-2 h-4 w-4" />
                    Login
                  </TabsTrigger>
                  <TabsTrigger
                    value="signup"
                    className="text-white data-[state=active]:bg-white data-[state=active]:text-purple-900"
                  >
                    <UserPlus className="mr-2 h-4 w-4" />
                    Sign Up
                  </TabsTrigger>
                </TabsList>

                {/* Status Message */}
                {message && (
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={`mt-4 p-3 rounded-lg flex items-center ${
                      message.type === "success"
                        ? "bg-green-500/20 border border-green-400/30 text-green-100"
                        : "bg-red-500/20 border border-red-400/30 text-red-100"
                    }`}
                  >
                    {message.type === "success" ? (
                      <CheckCircle className="mr-2 h-4 w-4" />
                    ) : (
                      <AlertCircle className="mr-2 h-4 w-4" />
                    )}
                    {message.text}
                  </motion.div>
                )}

                {/* Login Tab */}
                <TabsContent value="login" className="space-y-4 mt-6">
                  <form onSubmit={handleLogin} className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="login-email" className="text-white">
                        AIESEC Email
                      </Label>
                      <div className="relative">
                        <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-purple-300" />
                        <Input
                          id="login-email"
                          type="email"
                          placeholder="your.name@aiesec.net"
                          value={loginData.email}
                          onChange={(e) => setLoginData({ ...loginData, email: e.target.value })}
                          className="pl-10 bg-white/10 border-white/20 text-white placeholder:text-purple-200"
                          required
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="login-password" className="text-white">
                        Password
                      </Label>
                      <div className="relative">
                        <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-purple-300" />
                        <Input
                          id="login-password"
                          type="password"
                          placeholder="Enter your password"
                          value={loginData.password}
                          onChange={(e) => setLoginData({ ...loginData, password: e.target.value })}
                          className="pl-10 bg-white/10 border-white/20 text-white placeholder:text-purple-200"
                          required
                        />
                      </div>
                    </div>

                    <Button
                      type="submit"
                      disabled={isLoading}
                      className="w-full bg-gradient-to-r from-purple-500 to-indigo-500 hover:from-purple-600 hover:to-indigo-600 text-white py-3 rounded-lg font-semibold shadow-lg"
                    >
                      {isLoading ? "Signing In..." : "Sign In"}
                    </Button>
                  </form>
                </TabsContent>

                {/* Signup Tab */}
                <TabsContent value="signup" className="space-y-4 mt-6">
                  <form onSubmit={handleSignup} className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="signup-name" className="text-white">
                        Full Name
                      </Label>
                      <div className="relative">
                        <User className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-purple-300" />
                        <Input
                          id="signup-name"
                          type="text"
                          placeholder="Your full name"
                          value={signupData.fullName}
                          onChange={(e) => setSignupData({ ...signupData, fullName: e.target.value })}
                          className="pl-10 bg-white/10 border-white/20 text-white placeholder:text-purple-200"
                          required
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="signup-email" className="text-white">
                        AIESEC Email
                      </Label>
                      <div className="relative">
                        <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-purple-300" />
                        <Input
                          id="signup-email"
                          type="email"
                          placeholder="your.name@aiesec.net"
                          value={signupData.email}
                          onChange={(e) => setSignupData({ ...signupData, email: e.target.value })}
                          className="pl-10 bg-white/10 border-white/20 text-white placeholder:text-purple-200"
                          required
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="signup-role" className="text-white">
                          Role
                        </Label>
                        <Select
                          value={signupData.role}
                          onValueChange={(value) => setSignupData({ ...signupData, role: value })}
                        >
                          <SelectTrigger className="bg-white/10 border-white/20 text-white">
                            <SelectValue placeholder="Select role" />
                          </SelectTrigger>
                          <SelectContent>
                            {ROLES.map((role) => (
                              <SelectItem key={role.value} value={role.value}>
                                {role.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="signup-function" className="text-white">
                          Function
                        </Label>
                        <Select
                          value={signupData.function}
                          onValueChange={(value) => setSignupData({ ...signupData, function: value })}
                        >
                          <SelectTrigger className="bg-white/10 border-white/20 text-white">
                            <SelectValue placeholder="Select function" />
                          </SelectTrigger>
                          <SelectContent>
                            {FUNCTIONS.map((func) => (
                              <SelectItem key={func.value} value={func.value}>
                                {func.value}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="signup-password" className="text-white">
                        Password
                      </Label>
                      <div className="relative">
                        <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-purple-300" />
                        <Input
                          id="signup-password"
                          type="password"
                          placeholder="Create a password"
                          value={signupData.password}
                          onChange={(e) => setSignupData({ ...signupData, password: e.target.value })}
                          className="pl-10 bg-white/10 border-white/20 text-white placeholder:text-purple-200"
                          required
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="signup-confirm" className="text-white">
                        Confirm Password
                      </Label>
                      <div className="relative">
                        <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-purple-300" />
                        <Input
                          id="signup-confirm"
                          type="password"
                          placeholder="Confirm your password"
                          value={signupData.confirmPassword}
                          onChange={(e) => setSignupData({ ...signupData, confirmPassword: e.target.value })}
                          className="pl-10 bg-white/10 border-white/20 text-white placeholder:text-purple-200"
                          required
                        />
                      </div>
                    </div>

                    <Button
                      type="submit"
                      disabled={isLoading}
                      className="w-full bg-gradient-to-r from-purple-500 to-indigo-500 hover:from-purple-600 hover:to-indigo-600 text-white py-3 rounded-lg font-semibold shadow-lg"
                    >
                      {isLoading ? "Submitting Request..." : "Request Access"}
                    </Button>

                    <div className="text-center">
                      <Badge variant="outline" className="border-purple-300 text-purple-200">
                        <AlertCircle className="mr-1 h-3 w-3" />
                        Pending admin approval
                      </Badge>
                    </div>
                  </form>
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>
        </motion.div>

        {/* Footer */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.4 }}
          className="text-center mt-8 text-purple-200 text-sm"
        >
          <p>© 2024 AIESEC in Ain Shams University</p>
          <p className="mt-1">Internal Management System</p>
        </motion.div>
      </div>
    </div>
  )
}
