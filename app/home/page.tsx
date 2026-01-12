"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/auth-context";
import { Button } from "@/components/ui/button";
import dynamic from "next/dynamic";
import { Navigation, MapPin, RefreshCw } from "lucide-react";
import { fetchWishlist, type WishlistPlace } from "@/lib/api";
import toast, { Toaster } from "react-hot-toast";
import { FloatingActionButton } from "@/components/floating-action-button";
import { AddWishlistDialog } from "@/components/add-wishlist-dialog";

// Dynamically import MapView to avoid SSR issues with Leaflet
const MapView = dynamic(() => import("@/components/map-view"), {
  ssr: false,
  loading: () => (
    <div className="flex items-center justify-center h-full bg-[#F6F0D7]">
      <p className="text-[#89986D]">Loading map...</p>
    </div>
  ),
});

export default function HomePage() {
  const router = useRouter();
  const { isAuthenticated, logout, checkAuth, token } = useAuth();
  const [userLocation, setUserLocation] = useState<[number, number] | null>(
    null
  );
  const [centerTrigger, setCenterTrigger] = useState(0);
  const [fitBoundsTrigger, setFitBoundsTrigger] = useState(0);
  const [wishlistPlaces, setWishlistPlaces] = useState<WishlistPlace[]>([]);
  const [isLoadingWishlist, setIsLoadingWishlist] = useState(false);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);

  useEffect(() => {
    // Redirect to login if not authenticated
    if (!checkAuth()) {
      router.push("/login");
    }
  }, [router, checkAuth]);

  useEffect(() => {
    // Fetch wishlist when component mounts
    if (token) {
      loadWishlist();
    }
  }, [token]);

  const loadWishlist = async () => {
    if (!token) return;

    setIsLoadingWishlist(true);
    try {
      const places = await fetchWishlist(token);
      setWishlistPlaces(places);
      return places;
    } catch (error) {
      console.error("Failed to load wishlist:", error);
      throw error;
    } finally {
      setIsLoadingWishlist(false);
    }
  };

  const refreshWishlist = async () => {
    const loadingToast = toast.loading("Refreshing wishlist...");
    try {
      const places = await loadWishlist();
      toast.success(
        `Loaded ${places?.length || 0} place${places?.length !== 1 ? "s" : ""}`,
        { id: loadingToast }
      );
    } catch (error) {
      toast.error("Failed to load wishlist places", { id: loadingToast });
    }
  };

  const centerToUserLocation = () => {
    setCenterTrigger((prev) => prev + 1);
  };

  const fitBoundsToWishlist = () => {
    if (wishlistPlaces.length === 0) {
      toast.error("No wishlist places to display");
      return;
    }
    setFitBoundsTrigger((prev) => prev + 1);
  };

  const handleAddSuccess = async () => {
    // Refresh wishlist after successful addition
    await refreshWishlist();
  };

  // Don't render home page if not authenticated
  if (!isAuthenticated) {
    return null;
  }

  return (
    <div className="h-screen flex flex-col bg-[#F6F0D7]">
      <Toaster position="top-center" />

      {/* Header */}
      <header className="bg-white shadow-sm border-b border-[#C5D89D] z-10">
        <div className="flex justify-between items-center px-6 py-4">
          <div>
            <h1 className="text-2xl font-bold text-[#89986D]">Travel App</h1>
            <p className="text-sm text-[#9CAB84]">
              {wishlistPlaces.length} place
              {wishlistPlaces.length !== 1 ? "s" : ""} in wishlist
            </p>
          </div>
          <div className="flex gap-4 items-center">
            <Button
              onClick={logout}
              variant="outline"
              className="border-[#9CAB84] text-[#89986D] hover:bg-[#C5D89D]"
            >
              Logout
            </Button>
          </div>
        </div>
      </header>

      {/* Map Container */}
      <main className="flex-1 relative">
        <MapView
          onLocationChange={setUserLocation}
          centerTrigger={centerTrigger}
          wishlistPlaces={wishlistPlaces}
          fitBoundsTrigger={fitBoundsTrigger}
          onRefreshNeeded={loadWishlist}
        />

        {/* Map Control Buttons */}
        <div className="absolute top-8 right-8 z-[1000] flex flex-col gap-3">
          {/* Refresh Wishlist Button */}
          <button
            onClick={refreshWishlist}
            disabled={isLoadingWishlist}
            className="bg-white hover:bg-[#C5D89D] text-[#89986D] p-3 rounded-full shadow-lg transition-colors border-2 border-[#9CAB84] disabled:opacity-50 disabled:cursor-not-allowed"
            title="Refresh wishlist data"
          >
            <RefreshCw
              className={`h-6 w-6 ${isLoadingWishlist ? "animate-spin" : ""}`}
            />
          </button>

          {/* Fit Bounds to Wishlist Button */}
          {wishlistPlaces.length > 0 && (
            <button
              onClick={fitBoundsToWishlist}
              className="bg-white hover:bg-[#C5D89D] text-[#89986D] p-3 rounded-full shadow-lg transition-colors border-2 border-[#9CAB84]"
              title="Show all wishlist places"
            >
              <MapPin className="h-6 w-6" />
            </button>
          )}

          {/* Center to User Location Button */}
          <button
            onClick={centerToUserLocation}
            className="bg-white hover:bg-[#C5D89D] text-[#89986D] p-3 rounded-full shadow-lg transition-colors border-2 border-[#9CAB84]"
            title="Center to my location"
          >
            <Navigation className="h-6 w-6" />
          </button>
        </div>

        {/* Floating Action Button */}
        <FloatingActionButton onAddPlace={() => setIsAddDialogOpen(true)} />

        {/* Add Wishlist Dialog */}
        <AddWishlistDialog
          open={isAddDialogOpen}
          onOpenChange={setIsAddDialogOpen}
          token={token || ""}
          onSuccess={handleAddSuccess}
        />
      </main>
    </div>
  );
}
