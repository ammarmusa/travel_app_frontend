"use client";

import {
  MapContainer,
  TileLayer,
  CircleMarker,
  Popup,
  useMap,
  Marker,
} from "react-leaflet";
import "leaflet/dist/leaflet.css";
import { useEffect, useState } from "react";
import { Icon, LatLngBounds } from "leaflet";
import type { WishlistPlace } from "@/lib/api";
import { ListTodo, Trash2 } from "lucide-react";
import { ActivitiesDialog } from "@/components/activities-dialog";
import { useAuth } from "@/contexts/auth-context";
import { deleteWishlist } from "@/lib/api";
import { getUserIdFromToken } from "@/lib/auth";
import toast from "react-hot-toast";

// Create custom icon for wishlist markers
const createWishlistIcon = () => {
  return new Icon({
    iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
    iconRetinaUrl:
      "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
    shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowSize: [41, 41],
  });
};

interface MapViewProps {
  onLocationChange?: (location: [number, number]) => void;
  centerTrigger?: number;
  wishlistPlaces?: WishlistPlace[];
  fitBoundsTrigger?: number;
  onRefreshNeeded?: () => void;
}

function LocationUpdater({
  onLocationChange,
  centerTrigger,
}: {
  onLocationChange?: (location: [number, number]) => void;
  centerTrigger?: number;
}) {
  const map = useMap();
  const [userLocation, setUserLocation] = useState<[number, number] | null>(
    null
  );

  const getUserLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          const location: [number, number] = [latitude, longitude];
          setUserLocation(location);
          map.flyTo(location, 13, {
            duration: 2,
          });
          if (onLocationChange) {
            onLocationChange(location);
          }
        },
        (error) => {
          console.error("Error getting location:", error);
        }
      );
    }
  };

  useEffect(() => {
    getUserLocation();
  }, []);

  useEffect(() => {
    if (centerTrigger && userLocation) {
      map.flyTo(userLocation, 13, {
        duration: 1.5,
      });
    } else if (centerTrigger) {
      getUserLocation();
    }
  }, [centerTrigger]);

  return null;
}

function FitBoundsController({
  wishlistPlaces,
  fitBoundsTrigger,
}: {
  wishlistPlaces?: WishlistPlace[];
  fitBoundsTrigger?: number;
}) {
  const map = useMap();

  useEffect(() => {
    if (fitBoundsTrigger && wishlistPlaces && wishlistPlaces.length > 0) {
      const bounds = new LatLngBounds(
        wishlistPlaces.map((place) => [place.latitude, place.longitude])
      );
      map.fitBounds(bounds, {
        padding: [50, 50],
        maxZoom: 15,
        animate: true,
        duration: 1.5,
      });
    }
  }, [fitBoundsTrigger, wishlistPlaces, map]);

  return null;
}

export default function MapView({
  onLocationChange,
  centerTrigger,
  wishlistPlaces = [],
  fitBoundsTrigger,
  onRefreshNeeded,
}: MapViewProps) {
  const [defaultCenter] = useState<[number, number]>([51.505, -0.09]);
  const [userLocation, setUserLocation] = useState<[number, number] | null>(
    null
  );
  const [wishlistIcon, setWishlistIcon] = useState<Icon | null>(null);
  const [selectedPlace, setSelectedPlace] = useState<WishlistPlace | null>(
    null
  );
  const [isActivitiesDialogOpen, setIsActivitiesDialogOpen] = useState(false);
  const { token } = useAuth();

  useEffect(() => {
    setWishlistIcon(createWishlistIcon());
  }, []);

  const handleLocationChange = (location: [number, number]) => {
    setUserLocation(location);
    if (onLocationChange) {
      onLocationChange(location);
    }
  };

  const handleActivityClick = (place: WishlistPlace) => {
    setSelectedPlace(place);
    setIsActivitiesDialogOpen(true);
  };

  const handleActivityAdded = () => {
    // Refresh wishlist data to get updated activities
    if (onRefreshNeeded) {
      onRefreshNeeded();
    }
  };

  const handleDeleteWishlist = async (place: WishlistPlace) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${place.name}"? This will also delete all associated activities.`
    );

    if (!confirmed) return;

    const loadingToast = toast.loading("Deleting place...");

    try {
      if (!token) {
        throw new Error("Authentication required");
      }

      await deleteWishlist(token, place.id);
      toast.success("Place deleted successfully!", { id: loadingToast });

      // Refresh map data
      if (onRefreshNeeded) {
        onRefreshNeeded();
      }
    } catch (error) {
      console.error("Error deleting wishlist place:", error);
      toast.error(
        error instanceof Error ? error.message : "Failed to delete place",
        { id: loadingToast }
      );
    }
  };

  return (
    <MapContainer
      center={defaultCenter}
      zoom={13}
      scrollWheelZoom={true}
      zoomControl={false}
      style={{ height: "100%", width: "100%", zIndex: 0 }}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <LocationUpdater
        onLocationChange={handleLocationChange}
        centerTrigger={centerTrigger}
      />
      <FitBoundsController
        wishlistPlaces={wishlistPlaces}
        fitBoundsTrigger={fitBoundsTrigger}
      />

      {userLocation && (
        <CircleMarker
          center={userLocation}
          radius={10}
          pathOptions={{
            color: "#9CAB84",
            fillColor: "#89986D",
            fillOpacity: 0.8,
          }}
        >
          <Popup>
            <div className="text-sm">
              <strong>Your Location</strong>
              <br />
              Lat: {userLocation[0].toFixed(6)}
              <br />
              Lng: {userLocation[1].toFixed(6)}
            </div>
          </Popup>
        </CircleMarker>
      )}

      {/* Wishlist Place Markers */}
      {wishlistIcon &&
        wishlistPlaces.map((place) => (
          <Marker
            key={place.id}
            position={[place.latitude, place.longitude]}
            icon={wishlistIcon}
          >
            <Popup maxWidth={300}>
              <div className="text-sm space-y-2">
                <h3 className="font-bold text-[#89986D] text-base">
                  {place.name}
                </h3>
                <p className="text-gray-700">{place.description}</p>
                <div className="space-y-1 text-xs text-gray-600">
                  <p>
                    <strong>Status:</strong> {place.status}
                  </p>
                  <p>
                    <strong>Coordinates:</strong> {place.latitude.toFixed(6)},{" "}
                    {place.longitude.toFixed(6)}
                  </p>
                  {place.google_maps_url && (
                    <a
                      href={place.google_maps_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[#9CAB84] hover:text-[#89986D] underline block mt-2"
                    >
                      View on Google Maps
                    </a>
                  )}
                </div>

                {/* Action Buttons */}
                <div className="flex gap-2 mt-3">
                  <button
                    onClick={() => handleActivityClick(place)}
                    className={`flex items-center justify-center gap-2 bg-[#89986D] hover:bg-[#9CAB84] text-white px-3 py-2 rounded-md transition-colors ${
                      token && getUserIdFromToken(token) === place.user_id
                        ? "flex-1"
                        : "w-full"
                    }`}
                  >
                    <ListTodo className="h-4 w-4" />
                    <span>Activities ({place.activities?.length || 0})</span>
                  </button>

                  {token && getUserIdFromToken(token) === place.user_id && (
                    <button
                      onClick={() => handleDeleteWishlist(place)}
                      className="flex items-center justify-center gap-2 bg-red-500 hover:bg-red-600 text-white px-3 py-2 rounded-md transition-colors"
                      title="Delete place"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </div>
            </Popup>
          </Marker>
        ))}

      {/* Activities Dialog */}
      {selectedPlace && token && (
        <ActivitiesDialog
          open={isActivitiesDialogOpen}
          onOpenChange={setIsActivitiesDialogOpen}
          token={token}
          wishlistId={selectedPlace.id}
          placeName={selectedPlace.name}
          activities={selectedPlace.activities || []}
          onActivityAdded={handleActivityAdded}
          isOwner={getUserIdFromToken(token) === selectedPlace.user_id}
        />
      )}
    </MapContainer>
  );
}
