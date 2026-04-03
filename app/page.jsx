"use client";
import { useEffect, useState } from "react";
import ItemCard from "./components/ItemCardHome";
import Navbar from "./components/Navbar";
import "lucide-react";
import fetchItems from "./components/useFetchItems";
import { query } from "firebase/firestore";
import SkeletonHomePage from "./components/skeletons/SkeletonHomePage";
import { useRouter } from "next/navigation";
import ItemCardSearch from "./components/itemCardSearch";
import { Filter, Search, SlidersHorizontal } from "lucide-react";

export default function Home() {
  // assign
  const router = useRouter();

  // declair
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState(false);
  const [searchInput, setSearchInput] = useState("");
  const [filteredItems, setFilteredItems] = useState([]);
  const [filteredItemsSearch, setFilteredItemsSearch] = useState([]);
  const [showDropDown, setShowDropDown] = useState(false);

  fetchItems(
    setItems,
    setLoading,
    "status",
    "==",
    "available",
    "createdAt",
    "desc",
    25,
    setError,
  );

  const handleSearch = () => {
    setShowDropDown(false);
    const value = searchInput;
    const isSearching = value.trim() !== "";

    setSearch(isSearching);

    if (!isSearching) {
      setFilteredItems([]);
      return;
    }

    const filteredItemsArray = items.filter((item) =>
      item.title?.toLowerCase().includes(value.toLowerCase()),
    );

    setFilteredItems(filteredItemsArray);
  };

  error && console.log(error);

  return (
    <div>
      <Navbar />
      <div className="max-w-7xl mx-auto bg-white sm:px-4 pb-1">
        <div className="max-w-7xl mx-auto px-3 bg-emerald-100 py-3 mb-2">
          <div className="relative w-full">
            <input
              type="text"
              placeholder="Search for Item..."
              value={searchInput}
              onChange={(e) => {
                const value = e.target.value;
                setSearchInput(value);

                if (value === "") {
                  setFilteredItemsSearch([]);
                  setShowDropDown(false);
                  setFilteredItems([]);
                  setSearch(false);
                  return;
                }

                const isSearching = value.trim() !== "";

                if (!isSearching) {
                  setFilteredItems([]);
                  return;
                }

                const filtered = items.filter((item) =>
                  item.title?.toLowerCase().includes(value.toLowerCase()),
                );

                setFilteredItemsSearch(filtered);
                setShowDropDown(true);
              }}
              className="border rounded-full py-3 pl-5 w-full bg-white"
            />
            <Search
              className="absolute right-1 top-1/2 -translate-y-1/2 text-emerald-600 w-11 h-11 bg-emerald-200 p-2 rounded-full border-2"
              onClick={handleSearch}
            />
            {showDropDown && (
              <div className="w-full h-fit bg-white absolute z-40 rounded shadow-md shadow-gray-600 mt-2 p-5">
                {filteredItemsSearch.length == 0 && (
                  <div>📦 No items. Try again.</div>
                )}
                {filteredItemsSearch.slice(0, 10).map((item) => (
                  <div
                    key={item.id}
                    className="border-t border-b border-gray-300 p-2"
                    onClick={() => {
                      setShowDropDown(false);
                      setSearchInput(item.title);
                      handleSearch();
                    }}
                  >
                    {item.title}
                  </div>
                ))}
              </div>
            )}
          </div>
          {search && (
            <div className="grid grid-cols-3 gap-2 my-2">
              <select
                defaultValue="sort"
                className="text-center border-2 border-gray-300 p-1 rounded-full text-gray-600 bg-white"
              >
                <option value="sort">Sort</option>
              </select>
              <select
                className="text-center border-2 border-gray-300 p-1 rounded-full text-gray-600 bg-white"
                defaultValue="category"
              >
                <option value="category">Category</option>
              </select>
              <button className="flex border-2 border-gray-300 justify-center p-1 rounded-full text-gray-600 bg-white">
                <div className="flex gap-1">
                  <SlidersHorizontal /> Filter
                </div>
              </button>
            </div>
          )}
        </div>
        {loading && <SkeletonHomePage />}
        {!loading &&
          (!search ? items.length === 0 : filteredItems.length === 0) && (
            <div className="flex flex-col items-center justify-center py-20 text-center bg-emerald-50 m-5 rounded">
              <div className="text-5xl mb-4">📦</div>
              {!search && (
                <div>
                  <h2 className="text-lg font-semibold">No items yet</h2>
                  <p className="text-sm text-gray-500 mt-1">
                    Be the first to share something useful!
                  </p>
                </div>
              )}
              {search && (
                <div>
                  <h2 className="text-lg font-semibold">No results found</h2>
                </div>
              )}
            </div>
          )}
        {!loading && items.length > 0 && !search && (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 border-t sm:border-0 border-gray-200">
            {items.map((item) => (
              <ItemCard key={item.id} item={item} />
            ))}
          </div>
        )}
        {!loading && filteredItems.length > 0 && search && (
          <div className="border-t-2 sm:border-0 border-gray-200">
            {filteredItems.map((item) => (
              <ItemCardSearch key={item.id} item={item} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
