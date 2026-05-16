"use client";
import Image from "next/image";
import Link from "next/link";
import React, { useState } from "react";
import TimeText from "../functions/timeText";
import { Edit, ImageIcon, MapPin, PackageCheck, Trash2, X } from "lucide-react";
import { deleteDoc, doc, updateDoc } from "firebase/firestore";
import { db, storage } from "@/firebase/firebase.config";
import { deleteObject, ref } from "firebase/storage";
import SkeletonImage from "../skeletons/SkeletonImage";

export default function ItemCardProfile({
  item,
  handleUpdateItem,
  handleDeleteItem: handleDeleteItemRemoveUX,
}) {
  // func
  const timeText = TimeText(item);
  const imageSrc = item.images?.[0];
  const statusStyles = {
    available: "bg-green-50 text-green-700 border-green-100",
    reserved: "bg-primary-50 text-primary-700 border-primary-100",
    taken: "bg-gray-100 text-gray-600 border-gray-200",
  };
  const statusLabel = item.status || "unknown";

  // declaration
  const [showUpdateStatusModal, setShowUpdateStatusModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedStatus, setSelectedStatus] = useState(item.status);
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);
  const [isDeletingItem, setIsDeletingItem] = useState(false);
  const [showImageskelaton, setShowImageSkelaton] = useState({});

  // error
  const [error, setError] = useState({});

  const handleUpdateStatusModalOpen = () => {
    setSelectedStatus(item.status);
    setShowUpdateStatusModal(true);
    setError((prev) => ({ ...prev, status: "" }));
  };
  const handleUpdateStatus = async () => {
    setIsUpdatingStatus(true);
    try {
      if (selectedStatus !== item.status) {
        await updateDoc(doc(db, "items", item.id), {
          status: selectedStatus,
        });
        handleUpdateItem(item.id, selectedStatus);
      }
      setShowUpdateStatusModal(false);
      setError((prev) => ({ ...prev, status: "" }));
    } catch (err) {
      setError((prev) => ({
        ...prev,
        status: "Updating item status failed. Try again later.",
      }));
    } finally {
      setIsUpdatingStatus(false);
    }
  };
  const handleDeletingModalOpen = () => {
    setShowDeleteModal(true);
    setError((prev) => ({ ...prev, delete: "" }));
  };
  const handleDeleteItem = async () => {
    setIsDeletingItem(true);
    // delete the firestore images from storage
    try {
      if (item.images && item.images.length > 0) {
        await Promise.all(
          item.images.map(async (url) => {
            try {
              const imageRef = ref(storage, url);
              await deleteObject(imageRef);
            } catch (err) {
              console.log("Deleting the image failed", err.code);
            }
          }),
        );
      }
      await deleteDoc(doc(db, "items", item.id));
      setError({ ...error, delete: "" });
      handleDeleteItemRemoveUX(item.id);
      setShowDeleteModal(false);
    } catch (err) {
      setError((prev) => ({
        ...prev,
        delete: "Deleting item failed. Try again later.",
      }));
    } finally {
      setIsDeletingItem(false);
    }
  };

  return (
    <article className="rounded-lg border border-gray-200 bg-white p-3 shadow-sm transition hover:border-primary-100 hover:shadow-md sm:p-4">
      <Link href={`/item/${item.id}`} className="group block">
        <div className="flex gap-3 sm:gap-4">
          <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-lg bg-gray-100 sm:h-28 sm:w-28">
            {imageSrc ? (
              <>
                {showImageskelaton[item.id] !== false && <SkeletonImage />}
                <Image
                  src={imageSrc}
                  alt={item.title}
                  loading="eager"
                  fill
                  className={`object-cover transition duration-300 group-hover:scale-[1.03] ${
                    showImageskelaton[item.id] === false
                      ? "opacity-100"
                      : "opacity-0"
                  }`}
                  sizes="112px"
                  onLoad={() => {
                    setShowImageSkelaton((prev) => ({
                      ...prev,
                      [item.id]: false,
                    }));
                  }}
                />
              </>
            ) : (
              <div className="flex h-full w-full flex-col items-center justify-center gap-1 bg-primary-50 text-primary-400">
                <ImageIcon className="h-8 w-8" />
                <span className="text-[11px] font-bold text-primary-600">
                  No image
                </span>
              </div>
            )}
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`rounded-full border px-2 py-1 text-[10px] font-bold uppercase sm:px-2.5 sm:text-[11px] ${
                  statusStyles[statusLabel] ||
                  "border-gray-200 bg-gray-50 text-gray-600"
                }`}
              >
                {statusLabel}
              </span>
              {timeText && (
                <span className="text-[11px] font-semibold text-gray-400 sm:text-xs">
                  {timeText}
                </span>
              )}
            </div>
            <h2 className="mt-2 line-clamp-2 text-sm font-black leading-snug text-gray-950 sm:text-base">
              {item.title}
            </h2>
            <p className="mt-2 flex items-center gap-1 text-xs font-medium text-gray-500 sm:text-sm">
              <MapPin className="h-3.5 w-3.5 shrink-0 text-primary-600 sm:h-4 sm:w-4" />
              <span className="truncate">
                {[item.city, item.district].filter(Boolean).join(", ") ||
                  "Location not set"}
              </span>
            </p>
          </div>
        </div>
      </Link>

      <div className="mt-4 grid grid-cols-2 gap-2">
        <Link
          href={`/post?id=${item.id}`}
          className="flex items-center justify-center gap-2 rounded-lg border border-primary-100 bg-primary-50 px-3 py-2 text-sm font-bold text-primary-700 transition hover:border-primary-200 hover:bg-primary-100"
        >
          <Edit className="h-4 w-4" />
          Edit
        </Link>
        <button
          type="button"
          className="flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-red-100 bg-red-50 px-3 py-2 text-sm font-bold text-red-600 transition hover:border-red-200 hover:bg-red-100"
          onClick={handleDeletingModalOpen}
        >
          <Trash2 className="h-4 w-4" />
          Delete
        </button>
      </div>
      <button
        type="button"
        onClick={handleUpdateStatusModalOpen}
        className="mt-2 flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm font-bold text-gray-700 transition hover:border-primary-200 hover:bg-primary-50 hover:text-primary-700"
      >
        <PackageCheck className="h-4 w-4" />
        Update status
      </button>

      {showUpdateStatusModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-950/50 p-4 backdrop-blur-sm">
          <div className="w-full max-w-sm overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-2xl sm:rounded-2xl">
            <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
              <h3 className="text-lg font-black text-gray-950">
                Update status
              </h3>
              <button
                type="button"
                aria-label="Close status modal"
                onClick={() => setShowUpdateStatusModal(false)}
                className="grid h-9 w-9 cursor-pointer place-items-center rounded-full bg-gray-100 text-gray-500 transition hover:bg-gray-200"
                disabled={isUpdatingStatus}
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <select
              value={selectedStatus}
              className="mx-5 mt-5 h-12 w-[calc(100%-2.5rem)] cursor-pointer rounded-lg border border-gray-200 bg-white px-3 text-sm font-bold text-gray-700 outline-none transition focus:border-primary-500 focus:ring-4 focus:ring-primary-100"
              onChange={(e) => setSelectedStatus(e.target.value)}
            >
              <option value="available">Available</option>
              <option value="taken">Taken</option>
              <option value="reserved">Reserved</option>
            </select>

            {error.status && (
              <p className="mx-5 mt-3 text-sm font-semibold text-red-500">
                {error.status}
              </p>
            )}

            <div className="mt-5 flex justify-end gap-2 border-t border-gray-100 bg-gray-50 px-5 py-4">
              <button
                type="button"
                className="cursor-pointer rounded-lg bg-primary-700 px-4 py-2 text-sm font-bold text-white shadow-sm transition hover:bg-primary-800 disabled:cursor-not-allowed disabled:opacity-40"
                onClick={() => handleUpdateStatus()}
                disabled={isUpdatingStatus}
              >
                {isUpdatingStatus ? "Updating..." : "Submit"}
              </button>
              <button
                type="button"
                onClick={() => setShowUpdateStatusModal(false)}
                className="cursor-pointer rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm font-bold text-gray-600 shadow-sm transition hover:border-primary-200 hover:text-primary-700 disabled:cursor-not-allowed disabled:opacity-40"
                disabled={isUpdatingStatus}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
      {showDeleteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-950/50 p-4 backdrop-blur-sm">
          <div className="w-full max-w-sm overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-2xl sm:rounded-2xl">
            <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
              <h3 className="text-lg font-black text-gray-950">Delete item</h3>
              <button
                type="button"
                aria-label="Close delete modal"
                onClick={() => setShowDeleteModal(false)}
                className="grid h-9 w-9 cursor-pointer place-items-center rounded-full bg-gray-100 text-gray-500 transition hover:bg-gray-200"
                disabled={isDeletingItem}
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <p className="px-5 py-5 text-sm font-medium leading-6 text-gray-600">
              Are you sure you want to delete this item?
            </p>

            {error.delete && (
              <p className="mx-5 mb-3 text-sm font-semibold text-red-500">
                {error.delete}
              </p>
            )}

            <div className="flex justify-end gap-2 border-t border-gray-100 bg-gray-50 px-5 py-4">
              <button
                type="button"
                className="cursor-pointer rounded-lg bg-red-600 px-4 py-2 text-sm font-bold text-white shadow-sm transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-40"
                onClick={() => handleDeleteItem()}
                disabled={isDeletingItem}
              >
                {isDeletingItem ? "Deleting..." : "Delete"}
              </button>
              <button
                type="button"
                onClick={() => setShowDeleteModal(false)}
                className="cursor-pointer rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm font-bold text-gray-600 shadow-sm transition hover:border-primary-200 hover:text-primary-700 disabled:cursor-not-allowed disabled:opacity-40"
                disabled={isDeletingItem}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </article>
  );
}
