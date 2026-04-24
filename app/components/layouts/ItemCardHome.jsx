"use client";
import Image from "next/image";
import Link from "next/link";
import React, { useEffect, useState } from "react";
import TimeText from "../functions/timeText";
import SkeletonImage from "../skeletons/SkeletonImage";

export default function ItemCard({ item }) {
  // functions
  const timeText = TimeText(item);

  // declaration
  const [showImageSkeleton, setShowImageSkeleton] = useState({});

  return (
    <Link href={`/item/${item.id}`}>
      <div className="border-b border-r sm:rounded sm:border-0 sm:shadow sm:m-2 lg:m-1 border-gray-300 overflow-hidden bg-white hover:shadow-lg transition cursor-pointer p-2 sm:p-4 lg:p-3">
        <div className="">
          <p className="text-sm font-medium">{item.ownerName}</p>
          <p className="text-sm text-gray-500">{timeText}</p>
        </div>
        <div className="aspect-square relative">
          {showImageSkeleton[item.id] !== false && <SkeletonImage />}
          <Image
            src={item.images?.[0] || "/placeholder.jpg"}
            alt={item.title}
            loading="eager"
            fill
            className={`rounded object-cover ${showImageSkeleton[item.id] === false ? "opacity-100" : "opacity-0"}`}
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, (max-width: 1280px) 25vw, 20vw"
            onLoad={() => {
              setShowImageSkeleton((prev) => ({
                ...prev,
                [item.id]: false,
              }));
            }}
          />
        </div>
        <div className="text-gray-500">
          <h2 className="font-semibold line-clamp-2 mt-1">{item.title}</h2>
          <p className="text-sm">{item.district},</p>
          <p className="text-sm">{item.city},</p>
        </div>
      </div>
    </Link>
  );
}
