"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/auth-context";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default function Home() {
  const router = useRouter();
  const { isAuthenticated, logout, checkAuth, token } = useAuth();

  useEffect(() => {
    // Redirect to login if not authenticated
    if (!checkAuth()) {
      router.push("/login");
    } else {
      // Redirect to home if authenticated
      router.push("/home");
    }
  }, [router, checkAuth]);

  // Don't render home page if not authenticated
  if (!isAuthenticated) {
    return null;
  }

  return (
    <div className="min-h-screen bg-[#F6F0D7] p-8">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex justify-between items-center">
          <h1 className="text-3xl font-bold text-[#89986D]">Travel App</h1>
          <Button
            onClick={logout}
            variant="outline"
            className="border-[#9CAB84] text-[#89986D] hover:bg-[#C5D89D]"
          >
            Logout
          </Button>
        </div>

        {/* Welcome Card */}
        <Card className="shadow-lg border-[#C5D89D]">
          <CardHeader>
            <CardTitle className="text-2xl text-[#89986D]">Welcome!</CardTitle>
            <CardDescription className="text-[#9CAB84]">
              You are successfully logged in to your travel dashboard.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <p className="text-sm text-[#89986D]">
                Your authentication token is active and secure.
              </p>
              <div className="bg-[#F6F0D7] p-4 rounded-md border border-[#C5D89D]">
                <p className="text-xs text-[#9CAB84] font-mono break-all">
                  {token?.substring(0, 50)}...
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Features Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Card className="border-[#C5D89D] hover:shadow-md transition-shadow">
            <CardHeader>
              <CardTitle className="text-lg text-[#89986D]">My Trips</CardTitle>
              <CardDescription className="text-[#9CAB84]">
                View and manage your travel bookings
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className="border-[#C5D89D] hover:shadow-md transition-shadow">
            <CardHeader>
              <CardTitle className="text-lg text-[#89986D]">
                Destinations
              </CardTitle>
              <CardDescription className="text-[#9CAB84]">
                Explore amazing travel destinations
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className="border-[#C5D89D] hover:shadow-md transition-shadow">
            <CardHeader>
              <CardTitle className="text-lg text-[#89986D]">Profile</CardTitle>
              <CardDescription className="text-[#9CAB84]">
                Update your account information
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className="border-[#C5D89D] hover:shadow-md transition-shadow">
            <CardHeader>
              <CardTitle className="text-lg text-[#89986D]">Settings</CardTitle>
              <CardDescription className="text-[#9CAB84]">
                Manage your preferences
              </CardDescription>
            </CardHeader>
          </Card>
        </div>
      </div>
    </div>
  );
}
