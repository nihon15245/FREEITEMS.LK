import { Image as I } from "lucide-react";
import React from "react";

const SkeletonImage = () => {
  return (
    <div className="absolute inset-0 animate-pulse bg-gray-100 rounded">
      <I className="m-auto w-full h-full text-gray-300" />
    </div>
  );
};

export default SkeletonImage;
