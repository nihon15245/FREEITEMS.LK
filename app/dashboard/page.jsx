"use client";
import ProtectedRoute from "../components/ProtectedRoute";
import Navbar from "../components/Navbar";
import { ChevronRight, User } from "lucide-react";
import Link from "next/link";
import ItemCardProfile from "../components/ItemCardProfile";
import useFetchItems from "../components/useFetchItems";
import { useState } from "react";
import { useAuth } from "@/context/AuthContext";

export default function Dashboard() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showMore, setShowMore] = useState(false);
  const [error, setError] = useState("");
  const { user, loading: authLoading } = useAuth();

  useFetchItems(
    setItems,
    setLoading,
    "ownerId",
    "==",
    authLoading ? null : user?.uid,
    "createdAt",
    "desc",
    showMore ? 10 : 3,
    setError,
  );

  const handleUpdateItem = (id, newStatus) => {
    setItems((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, status: newStatus } : item,
      ),
    );
  };

  const handleDeleteItem = (id) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  };

  return (
    <ProtectedRoute>
      <Navbar />
      <div className="my-3 px-5 space-y-6">
        <div className="flex items-center gap-3">
          <div className="bg-emerald-600 w-fit p-4 rounded-4xl  shadow-lg shadow-gray-400">
            <User size={40} color="white" />
          </div>
          <div className="space-y-2 mx-2">
            <h1 className="font-bold">{user?.displayName || "User Name"}</h1>
            <Link
              className="bg-emerald-600 text-white px-3 py-2 rounded-full shadow-lg shadow-gray-400"
              href={"/"}
            >
              View Profile
            </Link>
          </div>
        </div>
        <div>
          <h1 className="font-bold mb-5">My Listings</h1>
          <div>
            {loading && (
              <div className="flex justify-center py-10">
                <div className="animate-spin h-6 w-6 border-2 border-emerald-700 border-t-transparent rounded-full"></div>
              </div>
            )}
            {!loading && items.length === 0 && (
              <p className="text-sm text-gray-500  w-full mx-auto text-center my-5">
                No items available.
              </p>
            )}
            {!showMore &&
              items
                .slice(0, 2)
                .map((item) => (
                  <ItemCardProfile
                    key={item.id}
                    item={item}
                    handleUpdateItem={handleUpdateItem}
                    handleDeleteItem={handleDeleteItem}
                  />
                ))}
            {showMore &&
              items.map((item) => (
                <ItemCardProfile
                  key={item.id}
                  item={item}
                  handleUpdateItem={handleUpdateItem}
                  handleDeleteItem={handleDeleteItem}
                />
              ))}
            {!loading && items.length > 2 && !showMore && (
              <button
                className="w-full text-center rounded text-emerald-600 mt-2"
                onClick={() => setShowMore(true)}
              >
                View More...
              </button>
            )}
          </div>
        </div>
        <div>
          <ul>
            <li className="border-b border-emerald-300 py-3">
              <Link href={"/dashboard"} className="flex justify-between">
                <div>Edit My Account</div> <ChevronRight />
              </Link>
            </li>
            <li className="border-b border-emerald-300 py-4">
              <Link href={"/dashboard"} className="flex justify-between">
                <div>Password And Security</div> <ChevronRight />
              </Link>
            </li>
            <li className="border-b border-emerald-300 py-4">
              <Link href={"/dashboard"} className="flex justify-between">
                <div>To be Added</div> <ChevronRight />
              </Link>
            </li>
            <li className="border-b border-emerald-300 py-4">
              <Link href={"/dashboard"} className="flex justify-between">
                <div>To be Added</div> <ChevronRight />
              </Link>
            </li>
          </ul>
        </div>
      </div>
    </ProtectedRoute>
  );
}
