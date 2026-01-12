"use client";

import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { createWishlist, type CreateWishlistPayload } from "@/lib/api";
import toast from "react-hot-toast";

interface AddWishlistDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  token: string;
  onSuccess: () => void;
}

export function AddWishlistDialog({
  open,
  onOpenChange,
  token,
  onSuccess,
}: AddWishlistDialogProps) {
  const [mode, setMode] = useState<"auto" | "manual">("auto");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Auto mode fields
  const [autoName, setAutoName] = useState("");
  const [autoDescription, setAutoDescription] = useState("");
  const [googleMapsUrl, setGoogleMapsUrl] = useState("");

  // Manual mode fields
  const [manualName, setManualName] = useState("");
  const [manualDescription, setManualDescription] = useState("");
  const [latitude, setLatitude] = useState("");
  const [longitude, setLongitude] = useState("");

  const resetForm = () => {
    setAutoName("");
    setAutoDescription("");
    setGoogleMapsUrl("");
    setManualName("");
    setManualDescription("");
    setLatitude("");
    setLongitude("");
    setMode("auto");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    const loadingToast = toast.loading("Adding place to wishlist...");

    try {
      let payload: CreateWishlistPayload;

      if (mode === "auto") {
        if (!autoName || !autoDescription || !googleMapsUrl) {
          toast.error("Please fill in all fields", { id: loadingToast });
          setIsSubmitting(false);
          return;
        }

        payload = {
          name: autoName,
          description: autoDescription,
          status: "Wishlist",
          google_maps_url: googleMapsUrl,
        };
      } else {
        if (!manualName || !manualDescription || !latitude || !longitude) {
          toast.error("Please fill in all fields", { id: loadingToast });
          setIsSubmitting(false);
          return;
        }

        const lat = parseFloat(latitude);
        const lng = parseFloat(longitude);

        if (isNaN(lat) || isNaN(lng)) {
          toast.error("Invalid latitude or longitude", { id: loadingToast });
          setIsSubmitting(false);
          return;
        }

        if (lat < -90 || lat > 90 || lng < -180 || lng > 180) {
          toast.error(
            "Latitude must be between -90 and 90, longitude between -180 and 180",
            {
              id: loadingToast,
            }
          );
          setIsSubmitting(false);
          return;
        }

        payload = {
          name: manualName,
          description: manualDescription,
          status: "Wishlist",
          latitude: lat,
          longitude: lng,
        };
      }

      await createWishlist(token, payload);
      toast.success("Place added to wishlist!", { id: loadingToast });
      resetForm();
      onOpenChange(false);
      onSuccess();
    } catch (error) {
      console.error("Error adding place:", error);
      toast.error(
        error instanceof Error ? error.message : "Failed to add place",
        { id: loadingToast }
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Add New Place</DialogTitle>
          <DialogDescription>
            Add a place to your wishlist using Google Maps URL or coordinates.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit}>
          <Tabs
            value={mode}
            onValueChange={(value) => setMode(value as "auto" | "manual")}
            className="w-full"
          >
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="auto">Auto (Google Maps)</TabsTrigger>
              <TabsTrigger value="manual">Manual (Coordinates)</TabsTrigger>
            </TabsList>

            <TabsContent value="auto" className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="auto-name">Place Name</Label>
                <Input
                  id="auto-name"
                  placeholder="e.g., Desaru Beach"
                  value={autoName}
                  onChange={(e) => setAutoName(e.target.value)}
                  disabled={isSubmitting}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="auto-description">Description</Label>
                <Input
                  id="auto-description"
                  placeholder="e.g., Beautiful beach in Johor!"
                  value={autoDescription}
                  onChange={(e) => setAutoDescription(e.target.value)}
                  disabled={isSubmitting}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="google-maps-url">Google Maps URL</Label>
                <Input
                  id="google-maps-url"
                  placeholder="https://maps.app.goo.gl/..."
                  value={googleMapsUrl}
                  onChange={(e) => setGoogleMapsUrl(e.target.value)}
                  disabled={isSubmitting}
                  required
                  type="url"
                />
                <p className="text-xs text-[#9CAB84]">
                  Share the location from Google Maps and paste the URL here
                </p>
              </div>
            </TabsContent>

            <TabsContent value="manual" className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="manual-name">Place Name</Label>
                <Input
                  id="manual-name"
                  placeholder="e.g., Eiffel Tower"
                  value={manualName}
                  onChange={(e) => setManualName(e.target.value)}
                  disabled={isSubmitting}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="manual-description">Description</Label>
                <Input
                  id="manual-description"
                  placeholder="e.g., Must visit at sunset!"
                  value={manualDescription}
                  onChange={(e) => setManualDescription(e.target.value)}
                  disabled={isSubmitting}
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="latitude">Latitude</Label>
                  <Input
                    id="latitude"
                    placeholder="48.8584"
                    value={latitude}
                    onChange={(e) => setLatitude(e.target.value)}
                    disabled={isSubmitting}
                    required
                    type="number"
                    step="any"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="longitude">Longitude</Label>
                  <Input
                    id="longitude"
                    placeholder="2.2945"
                    value={longitude}
                    onChange={(e) => setLongitude(e.target.value)}
                    disabled={isSubmitting}
                    required
                    type="number"
                    step="any"
                  />
                </div>
              </div>

              <p className="text-xs text-[#9CAB84]">
                Enter the coordinates manually (e.g., from GPS)
              </p>
            </TabsContent>
          </Tabs>

          <DialogFooter className="mt-6">
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                resetForm();
                onOpenChange(false);
              }}
              disabled={isSubmitting}
              className="border-[#9CAB84] text-[#89986D] hover:bg-[#F6F0D7]"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting}
              className="bg-[#89986D] hover:bg-[#9CAB84] text-white"
            >
              {isSubmitting ? "Adding..." : "Add Place"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
