import React from "react";

export function SketelonProfileItemCard() {
  return (
    <div className="space-y-3 animate-pulse">
      {Array.from({ length: 2 }).map((_, i) => (
        <div
          className="rounded-lg border border-gray-200 bg-white p-3 shadow-sm sm:p-4"
          key={i}
        >
          <div className="flex gap-3 sm:gap-4">
            <div className="h-24 w-24 shrink-0 rounded-lg bg-linear-to-r from-gray-300 via-gray-200 to-gray-300 sm:h-28 sm:w-28" />
            <div className="flex-1 space-y-3">
              <div className="flex gap-2">
                <div className="h-6 w-20 rounded-full bg-linear-to-r from-gray-300 via-gray-200 to-gray-300" />
                <div className="h-6 w-24 rounded-full bg-linear-to-r from-gray-300 via-gray-200 to-gray-300" />
              </div>
              <div className="h-5 w-3/4 rounded bg-linear-to-r from-gray-300 via-gray-200 to-gray-300" />
              <div className="h-4 w-1/2 rounded bg-linear-to-r from-gray-300 via-gray-200 to-gray-300" />
            </div>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-2">
            <div className="h-10 rounded-lg bg-linear-to-r from-gray-300 via-gray-200 to-gray-300" />
            <div className="h-10 rounded-lg bg-linear-to-r from-gray-300 via-gray-200 to-gray-300" />
          </div>

          <div className="mt-2 h-10 rounded-lg bg-linear-to-r from-gray-300 via-gray-200 to-gray-300" />
        </div>
      ))}
    </div>
  );
}
