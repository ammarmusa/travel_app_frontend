"use client";

import { useState } from "react";
import { Plus, X, MapPin } from "lucide-react";

interface FloatingActionButtonProps {
  onAddPlace: () => void;
}

export function FloatingActionButton({
  onAddPlace,
}: FloatingActionButtonProps) {
  const [isOpen, setIsOpen] = useState(false);

  const toggleMenu = () => {
    setIsOpen(!isOpen);
  };

  const handleAddPlace = () => {
    setIsOpen(false);
    onAddPlace();
  };

  return (
    <div className="fixed bottom-6 right-6 z-[1001] flex flex-col items-end gap-3">
      {/* Menu Options */}
      {isOpen && (
        <div className="flex flex-col items-end gap-3 animate-in fade-in slide-in-from-bottom-2 duration-200">
          {/* Add Place Option */}
          <button
            onClick={handleAddPlace}
            className="group flex items-center gap-3 transition-all"
          >
            <span className="bg-white text-[#89986D] px-4 py-2 rounded-full shadow-lg text-sm font-medium whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity">
              Add New Place
            </span>
            <div className="bg-white hover:bg-[#C5D89D] text-[#89986D] p-3 rounded-full shadow-lg transition-colors border-2 border-[#9CAB84]">
              <MapPin className="h-5 w-5" />
            </div>
          </button>

          {/* Future options can be added here */}
        </div>
      )}

      {/* Main FAB */}
      <button
        onClick={toggleMenu}
        className="bg-[#89986D] hover:bg-[#9CAB84] text-white p-4 rounded-full shadow-lg transition-all hover:scale-110 active:scale-95"
        aria-label={isOpen ? "Close menu" : "Open menu"}
      >
        {isOpen ? (
          <X className="h-6 w-6 transition-transform rotate-0" />
        ) : (
          <Plus className="h-6 w-6 transition-transform rotate-0" />
        )}
      </button>
    </div>
  );
}
