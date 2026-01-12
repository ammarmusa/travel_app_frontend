// Activity interface
export interface Activity {
  id: string;
  name: string;
  cost: number | null;
  is_completed: boolean;
  wishlist_id: string;
  created_at: string;
}

// Register interface
export interface RegisterPayload {
  full_name: string;
  email: string;
  password: string;
}

export interface RegisterResponse {
  id: string;
  full_name: string;
  email: string;
  created_at: string;
}

// Register a new user
export async function register(
  data: RegisterPayload
): Promise<RegisterResponse> {
  const backendUrl =
    process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:4448";

  try {
    const response = await fetch(`${backendUrl}/auth/register`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.detail || "Failed to register");
    }

    const user: RegisterResponse = await response.json();
    return user;
  } catch (error) {
    console.error("Error registering user:", error);
    throw error;
  }
}

export interface WishlistPlace {
  id: string;
  name: string;
  description: string;
  status: string;
  user_id: string;
  latitude: number;
  longitude: number;
  google_maps_url: string;
  source_type: string;
  activities: Activity[];
  created_at: string;
}

export async function fetchWishlist(token: string): Promise<WishlistPlace[]> {
  const backendUrl =
    process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:4448";

  try {
    // Add all_users=true parameter to fetch all users' wishlist places
    const response = await fetch(`${backendUrl}/wishlist/?all_users=true`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
    });

    if (!response.ok) {
      throw new Error("Failed to fetch wishlist");
    }

    const data: WishlistPlace[] = await response.json();
    return data;
  } catch (error) {
    console.error("Error fetching wishlist:", error);
    throw error;
  }
}

// Types for creating wishlist places
export interface CreateWishlistAuto {
  name: string;
  description: string;
  status: string;
  google_maps_url: string;
}

export interface CreateWishlistManual {
  name: string;
  description: string;
  status: string;
  latitude: number;
  longitude: number;
}

export type CreateWishlistPayload = CreateWishlistAuto | CreateWishlistManual;

export async function createWishlist(
  token: string,
  data: CreateWishlistPayload
): Promise<WishlistPlace> {
  const backendUrl =
    process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:4448";

  try {
    const response = await fetch(`${backendUrl}/wishlist/`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.detail || "Failed to create wishlist place");
    }

    const newPlace: WishlistPlace = await response.json();
    return newPlace;
  } catch (error) {
    console.error("Error creating wishlist place:", error);
    throw error;
  }
}

// Activity interfaces (moved to top with WishlistPlace)
export interface CreateActivityPayload {
  name: string;
  cost?: number;
  is_completed: boolean;
}

export interface UpdateActivityPayload {
  name: string;
  cost?: number | null;
  is_completed: boolean;
}

// Create a new activity for a wishlist place
export async function createActivity(
  token: string,
  wishlistId: string,
  data: CreateActivityPayload
): Promise<WishlistPlace> {
  const backendUrl =
    process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:4448";

  try {
    const response = await fetch(
      `${backendUrl}/wishlist/${wishlistId}/activities`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      }
    );

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.detail || "Failed to create activity");
    }

    const updatedPlace: WishlistPlace = await response.json();
    return updatedPlace;
  } catch (error) {
    console.error("Error creating activity:", error);
    throw error;
  }
}

// Update an existing activity
export async function updateActivity(
  token: string,
  wishlistId: string,
  activityId: string,
  data: UpdateActivityPayload
): Promise<Activity> {
  const backendUrl =
    process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:4448";

  try {
    const response = await fetch(
      `${backendUrl}/wishlist/${wishlistId}/activities/${activityId}`,
      {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      }
    );

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.detail || "Failed to update activity");
    }

    const updatedActivity: Activity = await response.json();
    return updatedActivity;
  } catch (error) {
    console.error("Error updating activity:", error);
    throw error;
  }
}

// Delete an activity
export async function deleteActivity(
  token: string,
  wishlistId: string,
  activityId: string
): Promise<void> {
  const backendUrl =
    process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:4448";

  try {
    const response = await fetch(
      `${backendUrl}/wishlist/${wishlistId}/activities/${activityId}`,
      {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      }
    );

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.detail || "Failed to delete activity");
    }
  } catch (error) {
    console.error("Error deleting activity:", error);
    throw error;
  }
}

// Delete a wishlist place
export async function deleteWishlist(
  token: string,
  wishlistId: string
): Promise<void> {
  const backendUrl =
    process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:4448";

  try {
    const response = await fetch(`${backendUrl}/wishlist/${wishlistId}`, {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.detail || "Failed to delete wishlist place");
    }
  } catch (error) {
    console.error("Error deleting wishlist place:", error);
    throw error;
  }
}
