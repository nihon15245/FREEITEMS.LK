"use client";
import ItemCard from "@/app/components/layouts/ItemCardHome";
import Navbar from "@/app/components/layouts/Navbar";
import SkeletonItemPage from "@/app/components/skeletons/SkeletonItemPage";
import TimeText from "@/app/components/functions/timeText";
import useFetchItems from "@/app/components/functions/useFetchItems";
import { useAuth } from "@/context/AuthContext";
import { db } from "@/firebase/firebase.config";
import {
  addDoc,
  collection,
  doc,
  getDoc,
  serverTimestamp,
  setDoc,
} from "firebase/firestore";
import {
  ArrowLeft,
  CalendarClock,
  ChevronLeft,
  ChevronRight,
  ImageIcon,
  MapPin,
  PackageCheck,
  Phone,
  ShieldCheck,
  Tag,
  UserRound,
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
  const [showRequestModal, setShowRequestModel] = useState(false);
  const [requestMessage, setRequestMessage] = useState(
    "Hi, is this item still available?",
  );
  const [hasRequested, setHasRequested] = useState(null);
  const [sendingRequest, setSendingRequest] = useState(false);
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
  const itemImages = item?.images || [];
  const relatedItemsWithoutCurrent = item
    ? relatedItems.filter((relateItem) => relateItem.id !== item.id)
    : [];
  const details = [
    { label: "Brand", value: item?.brand || "Unknown" },
    { label: "Model", value: item?.model || "Unknown" },
    { label: "Condition", value: item?.condition || "Unknown" },
  ];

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

  // check already requested
  useEffect(() => {
    const checkRequest = async () => {
      if (!user || !item) return;
      if (user.uid === item.ownerId) return;
      const sortedUserIds = [user.uid, item.ownerId].sort();
      const chatId = `${item.id}_${sortedUserIds.join("_")}`;
      const chatRef = doc(db, "chats", chatId);
      try {
        const chatSnap = await getDoc(chatRef);
        setHasRequested(chatSnap.exists());
      } catch (err) {
        console.log(err);
        setError("Something went wrong please try again.");
      }
    };
    checkRequest();
  }, [item, user]);

  // request item function
  const submitRequestItem = async () => {
    if (sendingRequest) return;
    try {
      if (!user || !item) return;
      if (user.uid === item.ownerId) {
        setError("You can't request your own item.");
        return;
      }

      const sortedUserIds = [user.uid, item.ownerId].sort();
      const chatId = `${item.id}_${sortedUserIds.join("_")}`;
      const chatRef = doc(db, "chats", chatId);
      const cleanMessage = requestMessage.trim();

      if (hasRequested) {
        router.push(`/chats/${chatId}`);
        return;
      }

      if (!cleanMessage) {
        setError("Message cannot be empty.");
        return;
      }

      setSendingRequest(true);

      await setDoc(chatRef, {
        participants: [user.uid, item.ownerId],

        itemId: item.id,
        itemTitle: item.title,
        itemImage: item.images?.[0] || "",

        ownerId: item.ownerId,
        ownerName: item.ownerName,

        requesterId: user.uid,
        requesterName: user.displayName || "Unknown",

        lastMessage: cleanMessage,
        lastMessageSenderId: user.uid,

        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      await addDoc(collection(db, "chats", chatId, "messages"), {
        senderId: user.uid,
        senderName: user.displayName || "Unknown",
        text: cleanMessage,
        createdAt: serverTimestamp(),
      });

      setShowRequestModel(false);
      setHasRequested(true);
      router.push(`/chats/${chatId}`);
    } catch (err) {
      console.log(err);
      setError("Something went wrong please try again.");
    } finally {
      setSendingRequest(false);
    }
  };

  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="mx-auto max-w-7xl px-4 pb-12 sm:px-6 lg:px-8">
        <button
          type="button"
          className="my-2 inline-flex cursor-pointer items-center gap-2 rounded-full border border-gray-200 bg-white px-4 py-2 text-sm font-bold text-gray-600 shadow-sm transition hover:border-primary-200 hover:bg-primary-50 hover:text-primary-700"
          onClick={handleGoBack}
        >
          <ArrowLeft className="h-4 w-4" />
          Back to listings
        </button>

        {item && !loading && (
          <div className="space-y-10">
            <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
              <section className="min-w-0 space-y-5">
                <div className="overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm">
                  <div className="relative bg-gray-300">
                    <div
                      className="hide-scrollbar flex h-72 snap-x snap-mandatory overflow-x-auto scroll-smooth sm:h-128"
                      onScroll={() => handleGalleryScroll(galleryRef)}
                      ref={galleryRef}
                    >
                      {itemImages.length > 0 ? (
                        itemImages.map((img, index) => (
                          <div
                            className="relative flex h-full min-w-full snap-center items-center justify-center bg-gray-100"
                            key={index}
                          >
                            {showImageSkeleton[`main-${index}`] !== false && (
                              <SkeletonImage />
                            )}

                            <Image
                              src={img}
                              alt={`${item.title} Image ${index + 1}`}
                              className={`h-full w-full cursor-zoom-in object-contain transition-opacity duration-300 ${
                                showImageSkeleton[`main-${index}`] === false
                                  ? "opacity-100"
                                  : "opacity-0"
                              }`}
                              width={900}
                              height={900}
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
                              sizes="(max-width: 640px) 100vw, 800px"
                            />
                          </div>
                        ))
                      ) : (
                        <div className="flex h-full min-w-full flex-col items-center justify-center gap-3 bg-gray-100 text-gray-500">
                          <ImageIcon className="h-12 w-12 text-gray-300" />
                          <p className="text-sm font-bold">
                            No images available
                          </p>
                        </div>
                      )}
                    </div>

                    {itemImages.length > 0 && (
                      <div className="absolute right-3 top-3 rounded-full bg-gray-950/70 px-3 py-1 text-xs font-bold text-white shadow-sm">
                        {currentImage + 1} / {itemImages.length}
                      </div>
                    )}

                    {itemImages.length > 1 && (
                      <>
                        <button
                          type="button"
                          aria-label="Previous image"
                          className="absolute left-3 top-1/2 hidden h-10 w-10 -translate-y-1/2 cursor-pointer place-items-center rounded-full bg-white/90 text-gray-800 shadow-sm transition hover:bg-white md:grid"
                          onClick={() => handleSwipt("left")}
                        >
                          <ChevronLeft className="h-5 w-5" />
                        </button>
                        <button
                          type="button"
                          aria-label="Next image"
                          className="absolute right-3 top-1/2 hidden h-10 w-10 -translate-y-1/2 cursor-pointer place-items-center rounded-full bg-white/90 text-gray-800 shadow-sm transition hover:bg-white md:grid"
                          onClick={() => handleSwipt("right")}
                        >
                          <ChevronRight className="h-5 w-5" />
                        </button>
                      </>
                    )}
                  </div>

                  {itemImages.length > 1 && (
                    <>
                      <div className="flex justify-center gap-2 px-4 py-3 md:hidden">
                        {itemImages.map((img, index) => (
                          <span
                            className={`h-2 w-2 rounded-full ${
                              currentImage === index
                                ? "bg-primary-700"
                                : "bg-gray-300"
                            }`}
                            key={img}
                          />
                        ))}
                      </div>
                      <div className="hidden gap-3 overflow-x-auto border-t border-gray-100 bg-gray-50 p-3 md:flex">
                        {itemImages.map((img, index) => (
                          <button
                            type="button"
                            key={img}
                            className={`relative h-20 w-20 shrink-0 cursor-pointer overflow-hidden rounded-lg border bg-white transition ${
                              currentImage === index
                                ? "border-primary-500 ring-2 ring-primary-100"
                                : "border-gray-200 hover:border-primary-200"
                            }`}
                            onClick={() => {
                              handleMediumImageClicks(index);
                            }}
                          >
                            {showImageSkeleton[`thumb-${index}`] !== false && (
                              <SkeletonImage />
                            )}

                            <Image
                              src={img}
                              alt={`${item.title} Image ${index + 1}`}
                              className={`h-full w-full object-cover transition-opacity duration-300 ${
                                showImageSkeleton[`thumb-${index}`] === false
                                  ? "opacity-100"
                                  : "opacity-0"
                              }`}
                              width={100}
                              height={100}
                              loading={index === 0 ? "eager" : "lazy"}
                              onLoad={() => {
                                setShowImageSkeleton((prev) => ({
                                  ...prev,
                                  [`thumb-${index}`]: false,
                                }));
                              }}
                              sizes="80px"
                            />
                          </button>
                        ))}
                      </div>
                    </>
                  )}
                </div>

                <div className="rounded-lg border border-gray-200 bg-white p-5 shadow-sm sm:p-6">
                  <div className="flex flex-wrap items-center gap-2">
                    {item.category && (
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-primary-50 px-3 py-1 text-xs font-bold uppercase text-primary-700">
                        <Tag className="h-3.5 w-3.5" />
                        {item.category}
                      </span>
                    )}
                    {timeText && (
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-gray-100 px-3 py-1 text-xs font-bold text-gray-600">
                        <CalendarClock className="h-3.5 w-3.5" />
                        {timeText}
                      </span>
                    )}
                  </div>

                  <h1 className="mt-4 text-2xl font-black leading-tight text-gray-950 sm:text-3xl">
                    {item.title}
                  </h1>
                  <p className="mt-3 flex items-center gap-2 text-sm font-semibold text-gray-500">
                    <MapPin className="h-5 w-5 text-primary-600" />
                    <span>
                      {item.city}, {item.district}
                    </span>
                  </p>

                  <div className="mt-6 grid gap-3 sm:grid-cols-3">
                    {details.map((detail) => (
                      <div
                        key={detail.label}
                        className="rounded-lg border border-gray-100 bg-gray-50 p-4"
                      >
                        <p className="text-xs font-bold uppercase text-gray-400">
                          {detail.label}
                        </p>
                        <p className="mt-1 line-clamp-1 text-sm font-bold text-gray-800">
                          {detail.value}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                <section className="rounded-lg border border-gray-200 bg-white p-5 shadow-sm sm:p-6">
                  <h2 className="text-lg font-black text-gray-950">
                    Description
                  </h2>
                  <p
                    className={`mt-3 whitespace-pre-line text-sm leading-7 text-gray-600 ${
                      showFullDescription ? "" : "line-clamp-12"
                    }`}
                  >
                    {item.description || "No description provided."}
                  </p>
                  {item.description && item.description.length > 300 && (
                    <button
                      type="button"
                      className="mt-3 cursor-pointer text-sm font-bold text-primary-700 transition hover:text-primary-800"
                      onClick={() =>
                        setShowFullDescription(!showFullDescription)
                      }
                    >
                      {showFullDescription ? "Read less" : "Read more"}
                    </button>
                  )}
                </section>
              </section>

              <aside className="space-y-4 lg:sticky lg:top-24">
                <section className="rounded-lg border border-gray-200 bg-white p-5 shadow-sm">
                  <div className="flex items-center gap-3">
                    <div className="grid h-12 w-12 place-items-center rounded-full bg-primary-50 text-primary-600">
                      <UserRound className="h-6 w-6" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-bold uppercase text-gray-400">
                        Listed by
                      </p>
                      <h2 className="truncate text-lg font-black text-gray-950">
                        {item.ownerName}
                      </h2>
                    </div>
                  </div>

                  <div className="mt-5 rounded-lg border border-gray-100 bg-gray-50 p-4">
                    <p className="mb-2 text-xs font-bold uppercase text-gray-400">
                      Contact
                    </p>
                    {user && user.emailVerified && (
                      <a
                        href={`tel:${item.phone}`}
                        className="inline-flex items-center gap-2 text-lg font-black text-gray-950 transition hover:text-primary-700"
                      >
                        <Phone className="h-5 w-5 text-primary-600" />
                        {item.phone || "Not provided"}
                      </a>
                    )}
                    {user && !user.emailVerified && (
                      <p className="text-sm font-semibold leading-6 text-gray-600">
                        Please verify your{" "}
                        <Link
                          href="/verify-email"
                          className="font-bold text-primary-700 underline"
                        >
                          email address
                        </Link>{" "}
                        to see contact details.
                      </p>
                    )}
                    {!user && (
                      <p className="text-sm font-semibold leading-6 text-gray-600">
                        Please{" "}
                        <Link
                          href="/login"
                          className="font-bold text-primary-700 underline"
                        >
                          login
                        </Link>{" "}
                        to see contact details.
                      </p>
                    )}
                  </div>
                </section>

                <section className="rounded-lg border border-primary-100 bg-primary-50 p-5 shadow-sm">
                  <div className="mb-4 flex items-center gap-2">
                    <PackageCheck className="h-5 w-5 text-primary-700" />
                    <h2 className="text-lg font-black text-gray-950">
                      Request this item
                    </h2>
                  </div>

                  {user && user.emailVerified && (
                    <div
                      className={`grid gap-3 ${item.phone ? "sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2" : ""}`}
                    >
                      <button
                        type="button"
                        className={`cursor-pointer rounded-lg bg-primary-700 px-4 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-primary-800 ${hasRequested == null ? "opacity-50" : "opacity-100"}`}
                        disabled={hasRequested == null ? true : false}
                        onClick={() => {
                          if (!hasRequested) {
                            setShowRequestModel(true);
                          } else {
                            submitRequestItem();
                          }
                        }}
                      >
                        {hasRequested === null
                          ? "Loading..."
                          : hasRequested
                            ? "See conversation"
                            : "Request"}
                      </button>

                      {item.phone && (
                        <a
                          href={`tel:${item.phone}`}
                          className="rounded-lg border border-primary-700 bg-white px-4 py-3 text-center text-sm font-bold text-primary-700 shadow-sm transition hover:bg-primary-50"
                        >
                          Call to request
                        </a>
                      )}
                    </div>
                  )}
                  {user && !user.emailVerified && (
                    <Link
                      href="/verify-email"
                      className="flex items-center justify-center gap-2 rounded-lg bg-primary-700 px-4 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-primary-800"
                    >
                      <ShieldCheck className="h-4 w-4" />
                      Verify email to request
                    </Link>
                  )}
                  {!user && (
                    <Link
                      href="/login"
                      className="block rounded-lg bg-primary-700 px-4 py-3 text-center text-sm font-bold text-white shadow-sm transition hover:bg-primary-800"
                    >
                      Login to request
                    </Link>
                  )}
                </section>
              </aside>
            </div>

            <section className="space-y-4">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-xs font-bold uppercase text-primary-600">
                    More like this
                  </p>
                  <h2 className="mt-1 text-xl font-black text-gray-950">
                    Related items
                  </h2>
                </div>
              </div>

              {relatedLoading && (
                <div className="flex justify-center rounded-lg border border-gray-200 bg-white py-10 shadow-sm">
                  <div className="h-7 w-7 animate-spin rounded-full border-2 border-primary-700 border-t-transparent" />
                </div>
              )}
              {!relatedLoading && relatedItemsWithoutCurrent.length === 0 && (
                <div className="rounded-lg border border-dashed border-gray-200 bg-white px-5 py-8 text-center text-sm font-semibold text-gray-500">
                  No related items found.
                </div>
              )}
              {!relatedLoading && relatedItemsWithoutCurrent.length > 0 && (
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
                  {relatedItemsWithoutCurrent.map((relateItem) => (
                    <ItemCard key={relateItem.id} item={relateItem} />
                  ))}
                </div>
              )}
            </section>
          </div>
        )}

        {loading && <SkeletonItemPage />}

        {!loading && !item && (
          <div className="mx-auto max-w-lg rounded-lg border border-dashed border-gray-200 bg-white px-6 py-12 text-center shadow-sm">
            <PackageCheck className="mx-auto h-10 w-10 text-gray-300" />
            <h1 className="mt-4 text-lg font-black text-gray-950">
              Item not found
            </h1>
            <p className="mt-2 text-sm font-medium text-gray-500">
              Loading item failed. Please go back and try another listing.
            </p>
            <button
              type="button"
              className="mt-5 rounded-full bg-primary-700 px-5 py-2 text-sm font-bold text-white shadow-sm transition hover:bg-primary-800"
              onClick={handleGoBack}
            >
              Go back
            </button>
          </div>
        )}
      </main>

      {imageShow && itemImages.length > 0 && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-950">
          <div
            className="hide-scrollbar flex h-full w-full snap-x snap-mandatory overflow-x-auto"
            onClick={(e) => e.stopPropagation()}
            onScroll={() => handleGalleryScroll(fullscreenGalleryRef)}
            ref={fullscreenGalleryRef}
          >
            {itemImages.map((img, index) => (
              <div
                className="relative flex h-full min-w-full snap-center items-center justify-center p-4 sm:p-8"
                key={img}
              >
                {showImageSkeleton[`full-${index}`] !== false && (
                  <SkeletonImage />
                )}

                <Image
                  src={img}
                  alt={`${item.title} image ${index + 1}`}
                  width={1400}
                  height={1400}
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

          <div className="absolute left-4 top-4 rounded-full bg-white/10 px-3 py-1 text-sm font-bold text-white backdrop-blur">
            {currentImage + 1} / {itemImages.length}
          </div>

          <button
            type="button"
            className="absolute right-4 top-4 flex cursor-pointer items-center gap-2 rounded-full bg-white/10 px-3 py-2 text-sm font-bold text-white backdrop-blur transition hover:bg-white/20"
            onClick={() => setImageShow(false)}
          >
            Close
            <X className="h-5 w-5" />
          </button>
        </div>
      )}

      {error && (
        <div
          className="fixed right-4 top-4 z-60 flex w-[calc(100%-2rem)] max-w-sm items-start gap-3 rounded-lg border border-red-200 bg-white p-4 shadow-xl"
          role="alert"
        >
          <button
            type="button"
            aria-label="Dismiss error"
            className="shrink-0 cursor-pointer text-red-500"
            onClick={() => setError("")}
          >
            <XIcon className="h-5 w-5" />
          </button>
          <div>
            <p className="font-bold text-red-800">Error</p>
            <p className="text-sm text-red-600">{error}</p>
          </div>
        </div>
      )}
      {showRequestModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-950/50 p-4 backdrop-blur-sm">
          <div className="w-full max-w-sm overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-2xl sm:rounded-2xl">
            <div className="items-center justify-between border-b border-gray-100 px-5 py-4 space-y-2">
              <div className="flex justify-between items-center">
                <h3 className="text-lg font-black text-gray-950">
                  Request this item
                </h3>
                <button
                  type="button"
                  disabled={sendingRequest}
                  onClick={() => {
                    setShowRequestModel(false);
                  }}
                >
                  <XIcon className="h-6 w-6 rounded-full p-1 cursor-pointer bg-gray-500 text-white" />
                </button>
              </div>
              <textarea
                className="w-full h-20 border border-gray-300 rounded p-2 text-sm"
                maxLength={500}
                value={requestMessage}
                onChange={(e) => {
                  setRequestMessage(e.target.value);
                }}
              />
              <button
                className="w-full p-2 border rounded border-primary-500 cursor-pointer hover:bg-primary-100"
                disabled={sendingRequest ? true : false}
                onClick={() => {
                  submitRequestItem();
                }}
              >
                {sendingRequest ? "Sending Request..." : "Send Request"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
