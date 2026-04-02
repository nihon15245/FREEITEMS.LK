import React from "react";

export default function SkeletonItemPage() {
  return (
    <div className="animate-pulse max-w-7xl mx-auto p-2">
      <div className="flex flex-col md:flex-row gap-6">
        {/* LEFT SIDE */}
        <div className="w-full md:basis-2/3">
          <div className="bg-linear-to-r from-gray-300 via-gray-200 to-gray-300 w-full h-60 sm:h-100 rounded"></div>

          <div className="mt-4 space-y-3">
            <div className="h-6 bg-linear-to-r from-gray-300 via-gray-200 to-gray-300 rounded w-3/4"></div>
            <div className="h-4 bg-linear-to-r from-gray-300 via-gray-200 to-gray-300 rounded w-1/2"></div>
          </div>

          <div className="mt-6 space-y-2">
            <div className="h-4 bg-linear-to-r from-gray-300 via-gray-200 to-gray-300 rounded w-full"></div>
            <div className="h-4 bg-linear-to-r from-gray-300 via-gray-200 to-gray-300 rounded w-full"></div>
            <div className="h-4 bg-linear-to-r from-gray-300 via-gray-200 to-gray-300 rounded w-5/6"></div>
          </div>
        </div>

        {/* RIGHT SIDE */}
        <div className="w-full md:basis-1/3 space-y-4">
          <div className="h-20 bg-linear-to-r from-gray-300 via-gray-200 to-gray-300 rounded"></div>
          <div className="h-24 bg-linear-to-r from-gray-300 via-gray-200 to-gray-300 rounded"></div>
        </div>
      </div>
    </div>
  );
}
