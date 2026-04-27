"use client";
import Image from "next/image";
import Link from "next/link";
import React, { useEffect, useState } from "react";
import TimeText from "../functions/timeText";
import { Edit, Trash2 } from "lucide-react";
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
    <div className="border-b border-t border-gray-400 py-5 space-y-2">
      <Link href={`/item/${item.id}`}>
        <div className="flex gap-4">
          <div className="relative w-25 h-25 shrink-0">
            {showImageskelaton[item.id] !== false && <SkeletonImage />}
            <Image
              src={item.images?.[0] || "/placeholder.jpg"}
              alt={item.title}
              loading="eager"
              fill
              className={`rounded object-cover ${showImageskelaton[item.id] == false ? "opacity-100" : "opacity-0"}`}
              sizes="(max-width: 40px) 50vw, (max-width: 40px) 33vw, (max-width: 40px) 25vw, 20vw"
              onLoad={() => {
                setShowImageSkelaton((prev) => ({
                  ...prev,
                  [item.id]: false,
                }));
              }}
            />
          </div>
          <div>
            <h2 className="font-semibold line-clamp-1">{item.title}</h2>
            <p className="text-sm">{item.city}</p>
            <p className="text-sm text-gray-500">{timeText}</p>
            <p className="text-sm text-gray-500">{item.status}</p>
          </div>
        </div>
      </Link>
      <div className="grid grid-cols-2 mt-5 space-x-1">
        <Link
          href={`/post?id=${item.id}`}
          className="border border-primary-600 rounded p-2 flex justify-center shadow-lg shadow-gray-300"
        >
          Edit
          <Edit className="mx-2 my-auto" size={20} />
        </Link>
        <button
          className="border border-primary-600 rounded p-2 flex justify-center shadow-lg shadow-gray-300 cursor-pointer"
          onClick={handleDeletingModalOpen}
        >
          Delete
          <Trash2 className="mx-2 my-auto" size={20} />
        </button>
      </div>
      <button
        onClick={handleUpdateStatusModalOpen}
        className="w-full border border-primary-600 rounded p-2 flex justify-center shadow-lg shadow-gray-300 bg-primary-100 cursor-pointer"
      >
        Update Status
      </button>
      {showUpdateStatusModal && (
        <div className="fixed inset-0 flex justify-center items-center bg-black/50 z-50">
          <div className="bg-white p-5 rounded-lg space-y-4 w-80">
            <h3 className="font-semibold text-lg">Update Status</h3>

            <select
              value={selectedStatus}
              className="w-full border p-2 rounded"
              onChange={(e) => setSelectedStatus(e.target.value)}
            >
              <option value="available">Available</option>
              <option value="taken">Taken</option>
              <option value="reserved">Reserved</option>
            </select>

            {error.status && (
              <p className="text-red-500 text-sm">{error.status}</p>
            )}

            <div className="flex justify-end gap-2">
              <button
                className="px-3 py-1 border rounded bg-primary-600 text-white disabled:opacity-40 cursor-pointer"
                onClick={() => handleUpdateStatus()}
                disabled={isUpdatingStatus}
              >
                {isUpdatingStatus ? "Updating.." : "Submit"}
              </button>
              <button
                onClick={() => setShowUpdateStatusModal(false)}
                className="px-3 py-1 border rounded disabled:opacity-40 cursor-pointer"
                disabled={isUpdatingStatus}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
      {showDeleteModal && (
        <div className="fixed inset-0 flex justify-center items-center bg-black/50 z-50">
          <div className="bg-white p-5 rounded-lg w-80">
            <h3 className="font-semibold text-lg">Delete Item</h3>

            <p className="text-sm mb-5">
              Are you sure you want to delete this item?
            </p>

            {error.delete && (
              <p className="text-red-500 text-sm">{error.delete}</p>
            )}

            <div className="flex justify-end gap-2">
              <button
                className="px-3 py-1 border rounded bg-red-500 text-white disabled:opacity-40 cursor-pointer"
                onClick={() => handleDeleteItem()}
                disabled={isDeletingItem}
              >
                {isDeletingItem ? "Deleting.." : "Delete"}
              </button>
              <button
                onClick={() => setShowDeleteModal(false)}
                className="px-3 py-1 border rounded disabled:opacity-40 cursor-pointer"
                disabled={isDeletingItem}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
