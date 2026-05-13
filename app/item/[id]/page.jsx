"use client";
import ItemCard from "@/app/components/layouts/ItemCardHome";
import Navbar from "@/app/components/layouts/Navbar";
import SkeletonItemPage from "@/app/components/skeletons/SkeletonItemPage";
import TimeText from "@/app/components/functions/timeText";
import useFetchItems from "@/app/components/functions/useFetchItems";
import { useAuth } from "@/context/AuthContext";
import { db } from "@/firebase/firebase.config";
import { doc, getDoc } from "firebase/firestore";
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  MapPin,
  X,
  XIcon,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import SkeletonImage from "@/app/components/skeletons/SkeletonImage";

export default function ItemDetails() {
  // Hooks
  const router = useRouter();
  const { id } = useParams();
  const { user } = useAuth();

  // Refs
  const galleryRef = useRef(null);
  const fullscreenGalleryRef = useRef(null);

  // state
  const [item, setItem] = useState(null);
  const [relatedItems, setRelatedItems] = useState([]);

  // UI state
  const [loading, setLoading] = useState(true);
  const [relatedLoading, setRelatedLoading] = useState(true);
  const [currentImage, setCurrentImage] = useState(0);
  const [imageShow, setImageShow] = useState(false);
  const [showFullDescription, setShowFullDescription] = useState(false);
  const [showImageSkeleton, setShowImageSkeleton] = useState({});

  // Error state
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchItem = async () => {
      try {
        const ref = doc(db, "items", id);
        const snapShot = await getDoc(ref);
        if (snapShot.exists()) {
          setItem({ id: snapShot.id, ...snapShot.data() });
        } else {
          setError("No record found. Go back.");
        }
      } catch (err) {
        setError("Fetching failed. Please try again.");
      } finally {
        setLoading(false);
      }
    };
    fetchItem();
  }, [id]);

  useEffect(() => {
    document.body.style.overflow = imageShow ? "hidden" : "auto";
    if (imageShow && fullscreenGalleryRef.current) {
      const width = fullscreenGalleryRef.current.clientWidth;
      fullscreenGalleryRef.current.scrollLeft = width * currentImage;
    }
    return () => {
      document.body.style.overflow = "auto";
    };
  }, [imageShow, currentImage]);

  const handleGoBack = useCallback(() => {
    router.back();
  }, [router]);

  //  Derived values
  const timeText = TimeText(item);
  const category = item?.category;
  const { fetchItems } = useFetchItems();
  const [hasMore, setHasMore] = useState("");

  //  Fetch related items
  useEffect(() => {
    if (!category) return;
    fetchItems(
      setRelatedItems,
      setRelatedLoading,
      "category",
      "==",
      category,
      "createdAt",
      "desc",
      6,
      setHasMore,
      setError,
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [category]);

  // Handlers
  const handleGalleryScroll = useCallback((ref) => {
    if (!ref.current) return;
    const scrollLeft = ref.current.scrollLeft;
    const width = ref.current.clientWidth;
    const index = Math.round(scrollLeft / width);
    setCurrentImage(index);
  }, []);

  const handleMediumImageClicks = useCallback((index) => {
    const width = galleryRef.current.clientWidth;
    galleryRef.current.scrollLeft = width * index;
  }, []);

  const handleSwipt = useCallback((side) => {
    if (side == "right") {
      const width = galleryRef.current.clientWidth;
      galleryRef.current.scrollLeft =
        width * (galleryRef.current.scrollLeft / width + 1);
    } else {
      const width = galleryRef.current.clientWidth;
      galleryRef.current.scrollLeft =
        width * (galleryRef.current.scrollLeft / width - 1);
    }
  }, []);

  return (
    <div>
      <Navbar />
      <div className="max-w-7xl sm:mx-auto">
        <div
          className="flex text-gray-600 text-sm cursor-pointer mx-2"
          onClick={handleGoBack}
        >
          <ArrowLeft className="mr-2 my-1" />
          <p className="my-auto">Back to</p>
        </div>
        {item && !loading && (
          <div className="mx-2">
            <div className="flex flex-col md:flex-row gap-x-6">
              <div className="w-full md:basis-2/3">
                <div className="relative w-full">
                  <div
                    className="bg-gray-200 w-full h-60 sm:h-100 overflow-x-auto flex snap-x snap-mandatory gap-3 hide-scrollbar"
                    onScroll={() => handleGalleryScroll(galleryRef)}
                    ref={galleryRef}
                  >
                    {item.images && item.images.length > 0 ? (
                      item.images.map((img, index) => (
                        <div
                          className="relative min-w-full h-60 sm:h-100 snap-center"
                          key={index}
                        >
                          {showImageSkeleton[`main-${index}`] !== false && (
                            <SkeletonImage />
                          )}

                          <Image
                            src={img}
                            alt={`${item.title} Image ${index + 1}`}
                            className={`w-full h-full object-contain rounded cursor-pointer transition-opacity duration-300 ${
                              showImageSkeleton[`main-${index}`] === false
                                ? "opacity-100"
                                : "opacity-0"
                            }`}
                            width={100}
                            height={100}
                            loading={index === 0 ? "eager" : "lazy"}
                            onClick={() => {
                              setCurrentImage(index);
                              setImageShow(true);
                            }}
                            onLoad={() => {
                              setShowImageSkeleton((prev) => ({
                                ...prev,
                                [`main-${index}`]: false,
                              }));
                            }}
                            sizes="(max-width: 640px) 100vw, 700px"
                          />
                        </div>
                      ))
                    ) : (
                      <div className="bg-gray-200 min-w-full h-60 sm:h-100">
                        No images available
                      </div>
                    )}
                  </div>
                  {item.images && item.images.length > 0 && (
                    <div className="absolute top-2 right-2 bg-black/60 text-white text-xs px-2 py-1 rounded">
                      {currentImage + 1} / {item.images.length}
                    </div>
                  )}

                  {item.images && item.images.length > 1 && (
                    <div>
                      <div className="flex justify-center gap-2 mt-2 md:hidden">
                        {item.images.map((img, index) => (
                          <span
                            className={`rounded-full h-2 w-2 ${
                              currentImage === index
                                ? `bg-primary-800`
                                : `bg-white border`
                            }`}
                            key={index}
                          ></span>
                        ))}
                      </div>
                      <div className="justify-center gap-2 mt-2 hidden md:flex overflow-x-auto">
                        {item.images.map((img, index) => (
                          <div key={index} className="relative">
                            {showImageSkeleton[`thumb-${index}`] !== false && (
                              <SkeletonImage />
                            )}

                            <Image
                              src={img}
                              alt={`${item.title} Image ${index + 1}`}
                              className={`w-20 h-20 object-cover rounded cursor-pointer transition-opacity duration-300 ${
                                showImageSkeleton[`thumb-${index}`] === false
                                  ? "opacity-100"
                                  : "opacity-0"
                              }`}
                              width={100}
                              height={100}
                              loading={index === 0 ? "eager" : "lazy"}
                              onClick={() => {
                                handleMediumImageClicks(index);
                              }}
                              onLoad={() => {
                                setShowImageSkeleton((prev) => ({
                                  ...prev,
                                  [`thumb-${index}`]: false,
                                }));
                              }}
                              sizes="(max-width: 640px) 100vw, 50px"
                            />
                          </div>
                        ))}
                      </div>
                      <div
                        className="absolute top-45 right-2 bg-black/40 text-white text-xs px-1 py-1 rounded cursor-pointer hidden md:block"
                        onClick={() => handleSwipt("right")}
                      >
                        <ChevronRight />
                      </div>
                      <div
                        className="absolute top-45 left-2 bg-black/40 text-white text-xs px-1 py-1 rounded cursor-pointer hidden md:block"
                        onClick={() => handleSwipt("left")}
                      >
                        <ChevronLeft />
                      </div>
                    </div>
                  )}
                </div>

                <div className="p-2 w-full">
                  <div className="grid grid-cols-6 my-2">
                    <div className="col-span-4">
                      <h1 className="text-lg font-medium line-clamp-1">
                        {item.title}
                      </h1>
                      <p className="flex text-sm text-gray-500">
                        <MapPin size={20} className="mr-1 my-auto" />
                        {item.city}, {item.district}
                      </p>
                    </div>
                    <div className="col-span-2 flex justify-end text-sm text-gray-500 my-auto">
                      <p>{timeText}</p>
                    </div>
                  </div>
                  <div className="border-t border-gray-300 pt-5 mt-5">
                    <div className="grid grid-cols-2">
                      <p className="text-gray-500">Brand:</p>
                      <p className="text-gray-700 font-medium line-clamp-1">
                        {item.brand ? item.brand : "Unknown"}
                      </p>
                    </div>
                    <div className="grid grid-cols-2">
                      <p className="text-gray-500">Model:</p>
                      <p className="text-gray-700 font-medium line-clamp-1">
                        {item.model ? item.model : "Unknown"}
                      </p>
                    </div>
                    <div className="grid grid-cols-2">
                      <p className="text-gray-500">Condition:</p>
                      <p className="text-gray-700 font-medium line-clamp-1">
                        {item.condition ? item.condition : "Unknown"}
                      </p>
                    </div>
                  </div>
                  <div className="border-b border-t border-gray-300 py-5 mt-5">
                    <h2 className="text-lg font-medium">Description</h2>
                    <p
                      className={`text-gray-500 whitespace-pre-line ${showFullDescription ? "" : "line-clamp-10"}`}
                    >
                      {item.description}
                    </p>
                    {item.description && item.description.length > 300 && (
                      <button
                        className="w-full flex justify-end px-2 text-primary-700"
                        onClick={() =>
                          setShowFullDescription(!showFullDescription)
                        }
                      >
                        {showFullDescription ? "read less..." : "read more..."}
                      </button>
                    )}
                  </div>
                </div>
              </div>

              <div className="p-2 w-full md:basis-1/3">
                <div className="border-b border-gray-300 pb-5">
                  <h2 className="text-lg font-medium mb-3">
                    Owner Information
                  </h2>
                  <div className="my-1 mx-2">
                    <p className="text-gray-600 font-medium text-md">
                      Listed By
                    </p>
                    <p className="line-clamp-1 font-bold text-md">
                      {item.ownerName}
                    </p>
                  </div>
                  <div className="my-1 mx-2">
                    <p className="text-gray-600 font-medium text-md">Contact</p>
                    {user && user.emailVerified && (
                      <p className=" font-bold text-md">{item.phone}</p>
                    )}
                    {user && !user.emailVerified && (
                      <p className=" font-bold text-md">
                        Please verify your{" "}
                        <Link
                          href={"/verify-email"}
                          className="text-blue-400 underline"
                        >
                          email address
                        </Link>{" "}
                        to see contact details.
                      </p>
                    )}
                    {!user && (
                      <p className=" font-bold text-md">
                        Please{" "}
                        <Link
                          href={"/login"}
                          className="text-blue-400 underline"
                        >
                          Login
                        </Link>{" "}
                        to see details.
                      </p>
                    )}
                  </div>
                </div>
                <div className="border-b border-gray-300 py-5">
                  <h2 className="text-lg font-medium mb-3">
                    Request this Item
                  </h2>

                  {user && user.emailVerified && (
                    <div className="grid grid-cols-2 gap-3">
                      <button className="bg-primary-700 text-white rounded py-2 font-medium hover:bg-primary-800">
                        Request
                      </button>

                      <button
                        className="border border-primary-700 text-primary-700 rounded py-2 font-medium hover:bg-primary-50"
                        onClick={() =>
                          (window.location.href = `tel:${item.phone}`)
                        }
                      >
                        Call to Request
                      </button>
                    </div>
                  )}
                  {user && !user.emailVerified && (
                    <Link href={"/verify-email"}>
                      <button className="bg-primary-600 w-full text-white rounded py-2 font-medium hover:bg-primary-800">
                        Verify Email to Request the Item.
                      </button>
                    </Link>
                  )}
                  {!user && (
                    <Link href={"/login"}>
                      <button className="bg-primary-500 w-full text-white rounded py-2 font-medium hover:bg-primary-800">
                        Login to Request the Item.
                      </button>
                    </Link>
                  )}
                </div>
              </div>
            </div>
            <div className="p-2">
              <div className="pt-5">
                <h2 className="text-lg font-medium mb-3">Related Items</h2>
                {relatedLoading && (
                  <div className="flex justify-center py-10">
                    <div className="animate-spin h-6 w-6 border-2 border-primary-700 border-t-transparent rounded-full"></div>
                  </div>
                )}
                {!relatedLoading && relatedItems.length === 0 && (
                  <p className="text-gray-500 text-sm">
                    No related items found.
                  </p>
                )}
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 border-t border-l sm:border-0 border-gray-200">
                  {relatedItems.map(
                    (relateItem) =>
                      relateItem.id !== item.id && (
                        <ItemCard key={relateItem.id} item={relateItem} />
                      ),
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
        {loading && <SkeletonItemPage />}
        <div
          className={`w-full text-center text-gray-500 mx-auto ${!loading && !item ? `block` : `hidden`}`}
        >
          Loading item failed. Go Back...
        </div>
      </div>
      {imageShow && (
        <div className="fixed inset-0 z-50 bg-gray-900 flex justify-center items-center">
          <div
            className="w-full h-full overflow-x-auto flex snap-x snap-mandatory hide-scrollbar"
            onClick={(e) => e.stopPropagation()}
            onScroll={() => handleGalleryScroll(fullscreenGalleryRef)}
            ref={fullscreenGalleryRef}
          >
            {item.images.map((img, index) => (
              <div
                className="min-w-full h-full flex items-center justify-center snap-center relative  "
                key={index}
              >
                {showImageSkeleton[`full-${index}`] !== false && (
                  <SkeletonImage />
                )}

                <Image
                  src={img}
                  alt={`${item.title} image ${index + 1}`}
                  width={1200}
                  height={1200}
                  className={`max-h-full max-w-full object-contain transition-opacity duration-300 ${
                    showImageSkeleton[`full-${index}`] === false
                      ? "opacity-100"
                      : "opacity-0"
                  }`}
                  style={{ width: "auto", height: "auto" }}
                  onLoad={() => {
                    setShowImageSkeleton((prev) => ({
                      ...prev,
                      [`full-${index}`]: false,
                    }));
                  }}
                />
              </div>
            ))}
          </div>
          {item.images && (
            <div className="absolute top-4 left-4 bg-gray-700 text-white text-sm px-3 py-1 rounded">
              {currentImage + 1} / {item.images.length}
            </div>
          )}

          <div
            className="absolute top-4 right-4 text-white flex items-center gap-2 cursor-pointer"
            onClick={() => setImageShow(false)}
          >
            <p className="text-sm">Tap to close</p>
            <X size={28} />
          </div>
        </div>
      )}
      {error && (
        <div
          className="fixed top-4 right-4 max-w-sm w-full bg-white border border-red-200 rounded-lg shadow-xl p-4 flex items-start space-x-3 z-50"
          role="alert"
        >
          <div
            className="shrink-0 text-red-500 my-auto"
            onClick={() => setError("")}
          >
            <XIcon />
          </div>
          <div>
            <p className="font-bold text-red-800">Error</p>
            <p className="text-sm text-red-600">{error}</p>
          </div>
        </div>
      )}
    </div>
  );
}
