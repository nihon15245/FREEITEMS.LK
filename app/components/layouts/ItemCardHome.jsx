"use client";
import { ImageIcon, MapPin } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import React, { useState } from "react";
import TimeText from "../functions/timeText";
import SkeletonImage from "../skeletons/SkeletonImage";

export default function ItemCard({ item }) {
  // functions
  const timeText = TimeText(item);
  const imageSrc = item.images?.[0];
  const location = [item.city, item.district].filter(Boolean).join(", ");

  // declaration
  const [showImageSkeleton, setShowImageSkeleton] = useState({});

  return (
    <Link href={`/item/${item.id}`} className="group block h-full">
      <article className="flex h-full cursor-pointer flex-col overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-primary-200 hover:shadow-lg">
        <div className="flex items-center justify-between gap-2 px-3 pb-2 pt-3">
          <p className="min-w-0 truncate text-sm font-semibold text-gray-800">
            {item.ownerName}
          </p>
          <p className="shrink-0 text-xs font-medium text-gray-400">
            {timeText}
          </p>
        </div>
        <div className="relative mx-3 aspect-square overflow-hidden rounded-lg bg-gray-100">
          {imageSrc ? (
            <>
              {showImageSkeleton[item.id] !== false && <SkeletonImage />}
              <Image
                src={imageSrc}
                alt={item.title}
                loading="eager"
                fill
                className={`object-cover transition duration-300 group-hover:scale-[1.03] ${showImageSkeleton[item.id] === false ? "opacity-100" : "opacity-0"}`}
                sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, (max-width: 1280px) 25vw, 20vw"
                onLoad={() => {
                  setShowImageSkeleton((prev) => ({
                    ...prev,
                    [item.id]: false,
                  }));
                }}
              />
            </>
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-primary-50 text-primary-300">
              <ImageIcon className="h-10 w-10" />
              <span className="text-xs font-semibold text-primary-500">
                No image
              </span>
            </div>
          )}
        </div>
        <div className="flex flex-1 flex-col gap-2 px-3 pb-3 pt-3">
          {item.category && (
            <span className="w-fit rounded-full bg-primary-50 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide text-primary-700">
              {item.category}
            </span>
          )}
          <h2 className="line-clamp-2 text-sm font-bold leading-snug text-gray-900 sm:text-base">
            {item.title}
          </h2>
          {location && (
            <p className="mt-auto flex items-center gap-1 text-xs font-medium text-gray-500">
              <MapPin className="h-3.5 w-3.5 text-primary-500" />
              <span className="truncate">{location}</span>
            </p>
          )}
        </div>
      </article>
    </Link>
  );
}
