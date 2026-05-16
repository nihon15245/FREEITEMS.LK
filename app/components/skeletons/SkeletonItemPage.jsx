import React from "react";

export default function SkeletonItemPage() {
  return (
    <div className="animate-pulse">
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
        <div className="space-y-5">
          <div className="overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm">
            <div className="h-72 bg-linear-to-r from-gray-300 via-gray-200 to-gray-300 sm:h-[32rem]" />
            <div className="hidden gap-3 border-t border-gray-100 bg-gray-50 p-3 md:flex">
              {Array.from({ length: 5 }).map((_, i) => (
                <div
                  className="h-20 w-20 rounded-lg bg-linear-to-r from-gray-300 via-gray-200 to-gray-300"
                  key={i}
                />
              ))}
            </div>
          </div>

          <div className="rounded-lg border border-gray-200 bg-white p-5 shadow-sm sm:p-6">
            <div className="flex gap-2">
              <div className="h-7 w-24 rounded-full bg-linear-to-r from-gray-300 via-gray-200 to-gray-300" />
              <div className="h-7 w-28 rounded-full bg-linear-to-r from-gray-300 via-gray-200 to-gray-300" />
            </div>
            <div className="mt-5 h-8 w-3/4 rounded bg-linear-to-r from-gray-300 via-gray-200 to-gray-300" />
            <div className="mt-3 h-4 w-1/2 rounded bg-linear-to-r from-gray-300 via-gray-200 to-gray-300" />
            <div className="mt-6 grid gap-3 sm:grid-cols-3">
              {Array.from({ length: 3 }).map((_, i) => (
                <div
                  className="h-20 rounded-lg bg-linear-to-r from-gray-300 via-gray-200 to-gray-300"
                  key={i}
                />
              ))}
            </div>
          </div>

          <div className="rounded-lg border border-gray-200 bg-white p-5 shadow-sm sm:p-6">
            <div className="h-6 w-36 rounded bg-linear-to-r from-gray-300 via-gray-200 to-gray-300" />
            <div className="mt-4 space-y-3">
              <div className="h-4 w-full rounded bg-linear-to-r from-gray-300 via-gray-200 to-gray-300" />
              <div className="h-4 w-full rounded bg-linear-to-r from-gray-300 via-gray-200 to-gray-300" />
              <div className="h-4 w-5/6 rounded bg-linear-to-r from-gray-300 via-gray-200 to-gray-300" />
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <div className="h-40 rounded-lg border border-gray-200 bg-white p-5 shadow-sm">
            <div className="h-12 w-12 rounded-full bg-linear-to-r from-gray-300 via-gray-200 to-gray-300" />
            <div className="mt-4 h-5 w-2/3 rounded bg-linear-to-r from-gray-300 via-gray-200 to-gray-300" />
            <div className="mt-3 h-10 w-full rounded bg-linear-to-r from-gray-300 via-gray-200 to-gray-300" />
          </div>
          <div className="h-32 rounded-lg border border-primary-100 bg-primary-50 p-5 shadow-sm">
            <div className="h-5 w-40 rounded bg-linear-to-r from-gray-300 via-gray-200 to-gray-300" />
            <div className="mt-5 h-11 w-full rounded bg-linear-to-r from-gray-300 via-gray-200 to-gray-300" />
          </div>
        </div>
      </div>
    </div>
  );
}
