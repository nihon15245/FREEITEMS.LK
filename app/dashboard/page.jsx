"use client";
import ProtectedRoute from "../components/functions/ProtectedRoute";
import Navbar from "../components/layouts/Navbar";
import { ChevronRight, CircleChevronDown, User } from "lucide-react";
import Link from "next/link";
import ItemCardProfile from "../components/layouts/ItemCardProfile";
import useFetchItems from "../components/functions/useFetchItems";
import { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { SketelonProfileItemCard } from "../components/skeletons/SkeletonProfileItemCard";

export default function Dashboard() {
  // auth
  const { user, loading: authLoading } = useAuth();

  // stores
  const [items, setItems] = useState([]);
  const { fetchItems } = useFetchItems();

  // declaration
  const [loading, setLoading] = useState(true);
  const [showMore, setShowMore] = useState(false);
  const [hasMore, setHasMore] = useState(true);

  // error
  const [error, setError] = useState("");

  useEffect(() => {
    fetchItems(
      setItems,
      setLoading,
      "ownerId",
      "==",
      authLoading ? null : user?.uid,
      "createdAt",
      "desc",
      showMore ? 10 : 3,
      setHasMore,
      setError,
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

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

  error && console.log(error);

  return (
    <ProtectedRoute>
      <Navbar />
      <div className="my-3 px-5 max-w-7xl mx-auto lg:grid lg:grid-cols-2 space-y-5 lg:my-0">
        <div className="lg:m-10">
          <div className="flex items-center gap-3 lg:mb-10">
            <div className="bg-primary-600 w-fit p-4 rounded-4xl  shadow-lg shadow-gray-400">
              <User size={40} color="white" />
            </div>
            <div className="space-y-2 mx-2">
              <h1 className="font-bold">{user?.displayName || "User Name"}</h1>
              <Link
                className="bg-primary-600 text-white px-3 py-2 rounded-full shadow-lg shadow-gray-400"
                href={"/"}
              >
                View Profile
              </Link>
            </div>
          </div>
          <div>
            <h1 className="font-bold my-5">My Listings</h1>
            <div>
              {loading && <SketelonProfileItemCard />}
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
                  className="w-full text-center rounded text-primary-600 mt-2 cursor-pointer flex justify-center gap-1"
                  onClick={() => setShowMore(true)}
                >
                  View More... <CircleChevronDown />
                </button>
              )}
            </div>
          </div>
        </div>
        <div className="lg:m-10 lg:bg-gray-50 lg:px-10 lg:py-15 rounded h-fit">
          <ul className="lg:space-y-3">
            <li className="border-b border-border py-3">
              <Link href={"/dashboard"} className="flex justify-between">
                <div>Edit My Account</div> <ChevronRight />
              </Link>
            </li>
            <li className="border-b border-border py-4">
              <Link href={"/dashboard"} className="flex justify-between">
                <div>Password And Security</div> <ChevronRight />
              </Link>
            </li>
            <li className="border-b border-border py-4">
              <Link href={"/dashboard"} className="flex justify-between">
                <div>To be Added</div> <ChevronRight />
              </Link>
            </li>
            <li className="border-b border-border py-4">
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
