"use client";
import { useEffect, useState } from "react";
import ItemCard from "./components/layouts/ItemCardHome";
import Navbar from "./components/layouts/Navbar";
import "lucide-react";
import useFetchItems from "./components/functions/useFetchItems";
import SkeletonHomePage from "./components/skeletons/SkeletonHomePage";
import { useRouter, useSearchParams } from "next/navigation";
import ItemCardSearch from "./components/layouts/itemCardSearch";
import { Search, X } from "lucide-react";
import sortAndFilter from "./components/functions/sortAndFilter";
import { OtherData } from "./data/otherData";

export default function Home() {
  // assign
  const router = useRouter();
  const searchParams = useSearchParams();
  const categories = OtherData.categories;

  // declair
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState(false);
  const [searchInput, setSearchInput] = useState("");
  const [filteredItems, setFilteredItems] = useState([]);
  const [filteredItemsSearch, setFilteredItemsSearch] = useState([]);
  const [showDropDown, setShowDropDown] = useState(false);
  const searchedQuery = searchParams.get("q") || "";
  const sortParam = searchParams.get("sort") || "";
  const catParam = searchParams.get("category");
  const [sortType, setSortType] = useState("best");
  const [category, setCategory] = useState("none");

  useFetchItems(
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

  // run sort and filter
  const runSortAndFilter = async function (searchInput, sort, category) {
    const result = await sortAndFilter(searchInput, sort, category);
    setFilteredItems(result);
  };

  const handleSearch = async (valueParam) => {
    setCategory("none");
    setSortType("best");
    setShowDropDown(false);
    const value = valueParam;
    const isSearching = value.trim() !== "";
    setSearch(isSearching);
    setSearchInput(value);

    if (!isSearching) {
      setFilteredItems([]);
      return;
    }
  };

  // fetch back
  useEffect(() => {
    const fetchBackSearch = async () => {
      if (searchedQuery && searchedQuery !== "") {
        setSearchInput(searchedQuery);
        const value = searchedQuery;
        setSearch(true);
        setSortType(sortParam || "best");
        setCategory(catParam || "none");

        runSortAndFilter(value, sortParam || "best", catParam || "none");
      } else {
        setSearch(false);
        setSearchInput("");
        setFilteredItems([]);
      }
    };
    fetchBackSearch();
  }, [searchedQuery, sortParam, catParam]);

  // debounced search suggestion
  useEffect(() => {
    const delay = setTimeout(() => {
      const value = searchInput;

      if (value.trim().length < 2) {
        setShowDropDown(false);
        return;
      }

      if (search) return;

      const filtered = items.filter((item) =>
        item.title?.toLowerCase().includes(value.toLowerCase()),
      );

      const slicedFiltered = filtered.slice(0, 10);

      setFilteredItemsSearch(slicedFiltered);
      setShowDropDown(true);
    }, 300);

    return () => clearTimeout(delay);
  }, [searchInput, items, search]);

  useEffect(() => {
    if (!search) return;
    const applySortAndFilter = async () => {
      router.push(`/?q=${searchInput}&sort=${sortType}&category=${category}`);
      runSortAndFilter(searchInput, sortType || "best", category);
    };
    applySortAndFilter();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sortType, category, searchInput, search]);

  error && console.log(error);

  return (
    <div>
      <Navbar />
      <div className="max-w-7xl mx-auto bg-white sm:px-4 pb-1">
        <div className="max-w-7xl mx-auto px-3 bg-primary-100 py-3 mb-2">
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
                  router.push(`/`);
                  setCategory("none");
                  setSortType("best");
                  return;
                }
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  handleSearch(searchInput);
                }
              }}
              className="border rounded-full py-3 pl-5 w-full bg-white"
            />
            <div className="absolute flex right-1 top-1/2 -translate-y-1/2 gap-2">
              {searchInput && searchInput !== "" && (
                <X
                  className="w-6 h-6 m-auto p-1 bg-gray-400 cursor-pointer text-white rounded-full"
                  onClick={() => {
                    setSearchInput("");
                  }}
                />
              )}
              <Search
                className="text-primary-600 w-11 h-11 bg-primary-200 p-2 rounded-full border-2"
                onClick={() => handleSearch(searchInput)}
              />
            </div>
            {showDropDown && (
              <div className="w-full h-fit bg-white absolute z-40 rounded shadow-md shadow-gray-600 mt-2 p-5">
                {filteredItemsSearch.length == 0 && (
                  <div>📦 No items. Try again.</div>
                )}
                {filteredItemsSearch.map((item) => (
                  <div
                    key={item.id}
                    className="border-t border-b border-gray-300 p-2"
                    onClick={() => {
                      setShowDropDown(false);
                      const value = item.title;
                      setSearchInput(value);
                      handleSearch(value);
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
                className="text-center border-2 border-gray-300 p-1 rounded-full text-gray-600 bg-white"
                value={sortType}
                onChange={(e) => setSortType(e.target.value)}
              >
                <option value="best">Best Match</option>
                <option value="newest">Newest</option>
                <option value="oldest">Oldest</option>
              </select>
              <select
                className="text-center border-2 border-gray-300 p-1 rounded-full text-gray-600 bg-white"
                value={category}
                onChange={(e) => {
                  const value = e.target.value;
                  setCategory(value);
                }}
              >
                <option value="none" className="text-center">
                  Categories
                </option>
                {categories.map((item) => (
                  <option key={item} value={item} className="text-center">
                    {item}
                  </option>
                ))}
              </select>
              <select className="flex border-2 border-gray-300 p-1 rounded-full text-gray-600 bg-white">
                <option value="none" className="text-center">
                  Location
                </option>
              </select>
            </div>
          )}
        </div>
        {loading && <SkeletonHomePage />}
        {!loading &&
          (!search ? items.length === 0 : filteredItems.length === 0) && (
            <div className="flex flex-col items-center justify-center py-20 text-center bg-primary-50 m-5 rounded">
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
