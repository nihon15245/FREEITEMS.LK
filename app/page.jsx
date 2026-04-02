"use client";
import { useEffect, useState } from "react";
import ItemCard from "./components/ItemCard";
import Navbar from "./components/Navbar";
import "lucide-react";
import fetchItems from "./components/useFetchItems";
import { query } from "firebase/firestore";
import SkeletonHomePage from "./components/skeletons/SkeletonHomePage";
import { useRouter } from "next/navigation";

export default function Home() {
  // assign
  const router = useRouter();

  // declair
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  fetchItems(
    setItems,
    setLoading,
    "status",
    "==",
    "available",
    "createdAt",
    "desc",
    20,
    setError,
  );

  error && console.log(error);

  return (
    <div>
      <Navbar />
      <div className="max-w-7xl mx-auto bg-white pb-7 sm:px-4 py-1">
        <div className="max-w-7xl mx-auto px-4 pb-5">
          <input
            type="text"
            placeholder="Search for Item..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="border rounded-full p-2 mx-auto w-full"
          />
        </div>
        {loading && <SkeletonHomePage />}
        {!loading && items.length === 0 && (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="text-5xl mb-4">📦</div>
            <h2 className="text-lg font-semibold">No items yet</h2>
            <p className="text-sm text-gray-500 mt-1">
              Be the first to share something useful!
            </p>
            <button
              onClick={() => router.push("/post")}
              className="mt-4 px-4 py-2 bg-emerald-600 text-white rounded"
            >
              Post an Item
            </button>
          </div>
        )}
        {!loading && items.length > 0 && (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 border-t sm:border-0 border-gray-200">
            {items.map((item) => (
              <ItemCard key={item.id} item={item} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
