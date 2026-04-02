import React from "react";

export default function SkeletonHomePage() {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 border-t sm:border-0 border-gray-200">
      {Array.from({ length: 10 }).map((_, i) => (
        <div
          className="border-b border-r sm:rounded sm:border-0 sm:shadow sm:m-2 lg:m-1 border-gray-300 overflow-hidden bg-white p-2 sm:p-4 lg:p-3 animate-pulse"
          key={i}
        >
          <div className="space-y-1">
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
