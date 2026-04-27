import React, { useState } from "react";
import TimeText from "../functions/timeText";
import Link from "next/link";
import Image from "next/image";
import { User } from "lucide-react";
import SkeletonImage from "../skeletons/SkeletonImage";

export default function ItemCardSearch({ item }) {
  // func
  const timeText = TimeText(item);

  // declaration
  const [showImageSkelaton, setShowImageSkelaton] = useState({});

  return (
    <Link href={`/item/${item.id}`}>
      <div className="flex px-1 py-2 border-b border-gray-300 mx-2">
        <div className="relative w-50 h-30">
          {showImageSkelaton[item.id] !== false && <SkeletonImage />}
          <Image
            src={item.images?.[0] || "/placeholder.jpg"}
            alt={item.title}
            loading="eager"
            fill
            className={`rounded object-cover ${showImageSkelaton[item.id] === false ? "opacity-100" : "opacity-0"}`}
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, (max-width: 1280px) 25vw, 20vw"
            onLoad={() => {
              setShowImageSkelaton((prev) => ({
                ...prev,
                [item.id]: false,
              }));
            }}
          />
        </div>
        <div className="mx-2 w-full">
          <h2 className="text-md font-semibold line-clamp-1">{item.title}</h2>
          <p className="text-sm font-light text-gray-500">{item.district}</p>
          <p className="text-sm font-light text-gray-500">{item.city}</p>
          <div className="flex justify-between mt-8">
            <div className="flex gap-1">
              <User className="bg-gray-300 p-1 rounded-full" />
              <p className="text-sm font-medium my-auto text-gray-500">
                {item.ownerName}
              </p>
            </div>
            <p className="text-sm text-gray-500">{timeText}</p>
          </div>
        </div>
      </div>
    </Link>
  );
}
