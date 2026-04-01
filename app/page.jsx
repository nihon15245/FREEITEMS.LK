"use client";
import { useEffect, useState } from "react";
import ItemCard from "./components/ItemCard";
import Navbar from "./components/Navbar";
import "lucide-react";
import fetchItems from "./components/useFetchItems";
import { query } from "firebase/firestore";

export default function Home() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  fetchItems(
    setItems,
    setLoading,
    "status",
    "==",
    "available",
    "createdAt",
    "desc",
    20,
  );

  return (
    <div>
      <Navbar />
      <div className="max-w-7xl mx-auto bg-white pb-7 sm:px-4 py-1">
        <h1 className="text-xl sm:mx-0 mx-2 mb-2">Latest Free Items</h1>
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
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 border-t sm:border-0 border-gray-200">
          {items.map((item) => (
            <ItemCard key={item.id} item={item} />
          ))}
        </div>
      </div>
    </div>
  );
}
