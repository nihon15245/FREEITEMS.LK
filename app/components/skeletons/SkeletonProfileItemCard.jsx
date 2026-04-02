import React from "react";

export function SketelonProfileItemCard() {
  return (
    <div className="border-b border-t border-gray-400 py-5 space-y-2 animate-pulse">
      <div className="flex gap-4">
        <div className="w-25 h-25 bg-linear-to-r from-gray-300 via-gray-200 to-gray-300 rounded shrink-0"></div>
        <div className="flex-1 space-y-2">
          <div className="h-4 bg-linear-to-r from-gray-300 via-gray-200 to-gray-300 rounded w-3/4"></div>
          <div className="h-3 bg-linear-to-r from-gray-300 via-gray-200 to-gray-300 rounded w-1/2"></div>
          <div className="h-3 bg-linear-to-r from-gray-300 via-gray-200 to-gray-300 rounded w-1/3"></div>
          <div className="h-3 bg-linear-to-r from-gray-300 via-gray-200 to-gray-300 rounded w-1/4"></div>
        </div>
      </div>

      <div className="grid grid-cols-2 mt-5 gap-2">
        <div className="h-10 bg-linear-to-r from-gray-300 via-gray-200 to-gray-300 rounded"></div>
        <div className="h-10 bg-linear-to-r from-gray-300 via-gray-200 to-gray-300 rounded"></div>
      </div>

      <div className="h-10 bg-linear-to-r from-gray-300 via-gray-200 to-gray-300 rounded"></div>
      <div className="flex gap-4">
        <div className="w-25 h-25 bg-linear-to-r from-gray-300 via-gray-200 to-gray-300 rounded shrink-0"></div>
        <div className="flex-1 space-y-2">
          <div className="h-4 bg-linear-to-r from-gray-300 via-gray-200 to-gray-300 rounded w-3/4"></div>
          <div className="h-3 bg-linear-to-r from-gray-300 via-gray-200 to-gray-300 rounded w-1/2"></div>
          <div className="h-3 bg-linear-to-r from-gray-300 via-gray-200 to-gray-300 rounded w-1/3"></div>
          <div className="h-3 bg-linear-to-r from-gray-300 via-gray-200 to-gray-300 rounded w-1/4"></div>
        </div>
      </div>

      <div className="grid grid-cols-2 mt-5 gap-2">
        <div className="h-10 bg-linear-to-r from-gray-300 via-gray-200 to-gray-300 rounded"></div>
        <div className="h-10 bg-linear-to-r from-gray-300 via-gray-200 to-gray-300 rounded"></div>
      </div>

      <div className="h-10 bg-linear-to-r from-gray-300 via-gray-200 to-gray-300 rounded"></div>
    </div>
  );
}
