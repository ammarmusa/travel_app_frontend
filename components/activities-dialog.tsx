"use client";

import { useState, useEffect } from "react";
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
import {
  createActivity,
  updateActivity,
  deleteActivity,
  type Activity,
} from "@/lib/api";
import toast from "react-hot-toast";
import { Check, Plus, DollarSign, Trash2 } from "lucide-react";

interface ActivitiesDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  token: string;
  wishlistId: string;
  placeName: string;
  activities: Activity[];
  onActivityAdded: () => void;
  isOwner: boolean;
}

export function ActivitiesDialog({
  open,
  onOpenChange,
  token,
  wishlistId,
  placeName,
  activities,
  onActivityAdded,
  isOwner,
}: ActivitiesDialogProps) {
  const [localActivities, setLocalActivities] =
    useState<Activity[]>(activities);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showAddForm, setShowAddForm] = useState(false);

  // Form fields
  const [activityName, setActivityName] = useState("");
  const [activityCost, setActivityCost] = useState("");
  const [isCompleted, setIsCompleted] = useState(false);

  // Update local activities when prop changes
  useEffect(() => {
    setLocalActivities(activities);
  }, [activities]);

  const resetForm = () => {
    setActivityName("");
    setActivityCost("");
    setIsCompleted(false);
    setShowAddForm(false);
  };

  const handleToggleComplete = async (activity: Activity) => {
    const loadingToast = toast.loading("Updating activity...");

    // Optimistically update local state
    setLocalActivities((prev) =>
      prev.map((a) =>
        a.id === activity.id ? { ...a, is_completed: !a.is_completed } : a
      )
    );

    try {
      const updatedActivity = await updateActivity(
        token,
        wishlistId,
        activity.id,
        {
          name: activity.name,
          cost: activity.cost,
          is_completed: !activity.is_completed,
        }
      );

      // Update with server response
      setLocalActivities((prev) =>
        prev.map((a) => (a.id === updatedActivity.id ? updatedActivity : a))
      );

      toast.success("Activity updated!", { id: loadingToast });
      onActivityAdded(); // Refresh parent data in background
    } catch (error) {
      // Revert on error
      setLocalActivities((prev) =>
        prev.map((a) =>
          a.id === activity.id
            ? { ...a, is_completed: activity.is_completed }
            : a
        )
      );
      console.error("Error updating activity:", error);
      toast.error(
        error instanceof Error ? error.message : "Failed to update activity",
        { id: loadingToast }
      );
    }
  };

  const handleDeleteActivity = async (activity: Activity) => {
    const loadingToast = toast.loading("Deleting activity...");

    // Optimistically remove from local state
    setLocalActivities((prev) => prev.filter((a) => a.id !== activity.id));

    try {
      await deleteActivity(token, wishlistId, activity.id);
      toast.success("Activity deleted!", { id: loadingToast });
      onActivityAdded(); // Refresh parent data in background
    } catch (error) {
      // Revert on error
      setLocalActivities((prev) =>
        [...prev, activity].sort(
          (a, b) =>
            new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
        )
      );
      console.error("Error deleting activity:", error);
      toast.error(
        error instanceof Error ? error.message : "Failed to delete activity",
        { id: loadingToast }
      );
    }
  };

  const handleAddActivity = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!activityName.trim()) {
      toast.error("Activity name is required");
      return;
    }

    setIsSubmitting(true);
    const loadingToast = toast.loading("Adding activity...");

    try {
      const payload = {
        name: activityName.trim(),
        is_completed: isCompleted,
        ...(activityCost.trim() && { cost: parseFloat(activityCost) }),
      };

      // Validate cost if provided
      if (activityCost.trim()) {
        const cost = parseFloat(activityCost);
        if (isNaN(cost) || cost < 0) {
          toast.error("Invalid cost amount", { id: loadingToast });
          setIsSubmitting(false);
          return;
        }
      }

      console.log("Creating activity with payload:", payload);
      const response = await createActivity(token, wishlistId, payload);
      console.log("Received response from server:", response);

      // The server returns the entire wishlist place with updated activities array
      // Extract the newly added activity (it's the last one in the array)
      const newActivity = response.activities[response.activities.length - 1];
      console.log("Extracted new activity:", newActivity);

      // Immediately add to local state
      setLocalActivities((prev) => [...prev, newActivity]);

      toast.success("Activity added!", { id: loadingToast });
      resetForm();

      // Refresh parent data in background after a short delay to avoid race condition
      setTimeout(() => {
        onActivityAdded();
      }, 100);
    } catch (error) {
      console.error("Error adding activity:", error);
      toast.error(
        error instanceof Error ? error.message : "Failed to add activity",
        { id: loadingToast }
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const formatCost = (cost: number | null) => {
    if (cost === null || cost === undefined) return "N/A";
    return `$${cost.toFixed(2)}`;
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[550px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Activities for {placeName}</DialogTitle>
          <DialogDescription>
            {isOwner
              ? "Manage activities and tasks for this place."
              : "View activities for this place (read-only)."}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* Activities List */}
          {localActivities.length === 0 && !showAddForm ? (
            <div className="text-center py-8 text-[#9CAB84]">
              {isOwner
                ? "No activities yet. Add one to get started!"
                : "No activities yet."}
            </div>
          ) : (
            <div className="space-y-3">
              {localActivities.map((activity) => (
                <div
                  key={activity.id}
                  className="flex items-start gap-3 p-3 rounded-lg border border-[#C5D89D] bg-[#F6F0D7]"
                >
                  {isOwner ? (
                    <button
                      onClick={() => handleToggleComplete(activity)}
                      className={`mt-0.5 flex-shrink-0 w-5 h-5 rounded-full flex items-center justify-center cursor-pointer transition-colors ${
                        activity.is_completed
                          ? "bg-[#9CAB84] text-white hover:bg-[#89986D]"
                          : "border-2 border-[#9CAB84] hover:border-[#89986D]"
                      }`}
                    >
                      {activity.is_completed && <Check className="h-3 w-3" />}
                    </button>
                  ) : (
                    <div
                      className={`mt-0.5 flex-shrink-0 w-5 h-5 rounded-full flex items-center justify-center ${
                        activity.is_completed
                          ? "bg-[#9CAB84] text-white"
                          : "border-2 border-[#9CAB84]"
                      }`}
                    >
                      {activity.is_completed && <Check className="h-3 w-3" />}
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <p
                      className={`font-medium text-[#89986D] ${
                        activity.is_completed ? "line-through opacity-60" : ""
                      }`}
                    >
                      {activity.name}
                    </p>
                    {activity.cost !== null && activity.cost !== undefined && (
                      <p className="text-sm text-[#9CAB84] flex items-center gap-1 mt-1">
                        <DollarSign className="h-3 w-3" />
                        {formatCost(activity.cost)}
                      </p>
                    )}
                  </div>
                  {isOwner && (
                    <button
                      onClick={() => handleDeleteActivity(activity)}
                      className="flex-shrink-0 text-red-500 hover:text-red-700 transition-colors p-1"
                      title="Delete activity"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* Add Activity Form */}
          {showAddForm && isOwner && (
            <form
              onSubmit={handleAddActivity}
              className="space-y-4 pt-4 border-t border-[#C5D89D]"
            >
              <div className="space-y-2">
                <Label htmlFor="activity-name">Activity Name *</Label>
                <Input
                  id="activity-name"
                  name="activityName"
                  placeholder="e.g., Buy entrance ticket"
                  value={activityName}
                  onChange={(e) => setActivityName(e.target.value)}
                  disabled={isSubmitting}
                  required
                  autoComplete="off"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="activity-cost">Cost (optional)</Label>
                <Input
                  id="activity-cost"
                  name="activityCost"
                  type="number"
                  step="0.01"
                  min="0"
                  placeholder="e.g., 50.00"
                  value={activityCost}
                  onChange={(e) => setActivityCost(e.target.value)}
                  disabled={isSubmitting}
                  autoComplete="off"
                />
              </div>

              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  id="is-completed"
                  checked={isCompleted}
                  onChange={(e) => setIsCompleted(e.target.checked)}
                  disabled={isSubmitting}
                  className="w-4 h-4 rounded border-[#9CAB84] text-[#89986D] focus:ring-[#9CAB84]"
                />
                <Label htmlFor="is-completed" className="cursor-pointer">
                  Mark as completed
                </Label>
              </div>

              <div className="flex gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={resetForm}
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
                  {isSubmitting ? "Adding..." : "Add Activity"}
                </Button>
              </div>
            </form>
          )}
        </div>

        <DialogFooter>
          {!showAddForm && isOwner && (
            <Button
              onClick={() => setShowAddForm(true)}
              className="bg-[#89986D] hover:bg-[#9CAB84] text-white"
            >
              <Plus className="h-4 w-4 mr-2" />
              Add Activity
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
