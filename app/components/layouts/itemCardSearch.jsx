import React, { useState } from "react";
import TimeText from "../functions/timeText";
import Link from "next/link";
import Image from "next/image";
import { ImageIcon, MapPin, User } from "lucide-react";
import SkeletonImage from "../skeletons/SkeletonImage";

export default function ItemCardSearch({ item }) {
  // func
  const timeText = TimeText(item);
  const imageSrc = item.images?.[0];
  const location = [item.city, item.district].filter(Boolean).join(", ");

  // declaration
  const [showImageSkelaton, setShowImageSkelaton] = useState({});

  return (
    <Link href={`/item/${item.id}`} className="group block">
      <article className="mx-3 mb-3 flex overflow-hidden rounded-lg border border-gray-200 bg-white p-2 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-primary-200 hover:shadow-lg sm:mx-0 sm:p-3">
        <div className="relative aspect-[4/3] w-28 shrink-0 overflow-hidden rounded-lg bg-gray-100 sm:w-44">
          {imageSrc ? (
            <>
              {showImageSkelaton[item.id] !== false && <SkeletonImage />}
              <Image
                src={imageSrc}
                alt={item.title}
                loading="eager"
                fill
                className={`object-cover transition duration-300 group-hover:scale-[1.03] ${showImageSkelaton[item.id] === false ? "opacity-100" : "opacity-0"}`}
                sizes="(max-width: 640px) 40vw, (max-width: 1024px) 25vw, 180px"
                onLoad={() => {
                  setShowImageSkelaton((prev) => ({
                    ...prev,
                    [item.id]: false,
                  }));
                }}
              />
            </>
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center gap-1 bg-primary-50 text-primary-300">
              <ImageIcon className="h-8 w-8" />
              <span className="text-[11px] font-semibold text-primary-500">
                No image
              </span>
            </div>
          )}
        </div>
        <div className="flex min-w-0 flex-1 flex-col px-3">
          <div>
            {item.category && (
              <span className="mb-1 inline-flex rounded-full bg-primary-50 px-2 py-0.5 text-[11px] font-bold uppercase tracking-wide text-primary-700">
                {item.category}
              </span>
            )}
            <h2 className="line-clamp-2 text-sm font-bold leading-snug text-gray-900 sm:text-base">
              {item.title}
            </h2>
            {location && (
              <p className="mt-1 flex items-center gap-1 text-xs font-medium text-gray-500">
                <MapPin className="h-3.5 w-3.5 text-primary-500" />
                <span className="truncate">{location}</span>
              </p>
            )}
          </div>
          <div className="mt-auto flex items-center justify-between gap-2 pt-4">
            <div className="flex min-w-0 items-center gap-2">
              <User className="h-7 w-7 shrink-0 rounded-full bg-gray-100 p-1.5 text-gray-500" />
              <p className="truncate text-xs font-semibold text-gray-600 sm:text-sm">
                {item.ownerName}
              </p>
            </div>
            <p className="shrink-0 text-xs font-medium text-gray-400">
              {timeText}
            </p>
          </div>
        </div>
      </article>
    </Link>
  );
}
