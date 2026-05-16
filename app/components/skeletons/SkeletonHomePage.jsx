import React from "react";

export default function SkeletonHomePage() {
  return (
    <div className="grid grid-cols-2 gap-3 px-3 sm:grid-cols-3 sm:px-0 lg:grid-cols-3 xl:grid-cols-4">
      {Array.from({ length: 10 }).map((_, i) => (
        <div
          className="overflow-hidden rounded-lg border border-gray-200 bg-white p-3 shadow-sm animate-pulse"
          key={i}
        >
          <div className="flex items-center justify-between gap-4">
            <div className="h-3 bg-linear-to-r from-gray-300 via-gray-200 to-gray-300 rounded w-1/3"></div>
            <div className="h-3 bg-linear-to-r from-gray-300 via-gray-200 to-gray-300 rounded w-1/4"></div>
          </div>

          <div className="aspect-square relative mt-2">
            <div className="bg-linear-to-r from-gray-300 via-gray-200 to-gray-300 w-full h-full rounded"></div>
          </div>

          <div className="mt-2 space-y-2">
            <div className="h-4 bg-linear-to-r from-gray-300 via-gray-200 to-gray-300 rounded w-3/4"></div>
            <div className="h-3 bg-linear-to-r from-gray-300 via-gray-200 to-gray-300 rounded w-1/2"></div>
            <div className="h-3 bg-linear-to-r from-gray-300 via-gray-200 to-gray-300 rounded w-1/3"></div>
          </div>
        </div>
      ))}
    </div>
  );
}
