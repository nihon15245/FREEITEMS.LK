"use client";
import { Suspense, useEffect, useRef, useState } from "react";
import ItemCard from "./components/layouts/ItemCardHome";
import Navbar from "./components/layouts/Navbar";
import useFetchItems from "./components/functions/useFetchItems";
import SkeletonHomePage from "./components/skeletons/SkeletonHomePage";
import { useRouter, useSearchParams } from "next/navigation";
import ItemCardSearch from "./components/layouts/itemCardSearch";
import { MapPin, Search, X } from "lucide-react";
import sortAndFilter from "./components/functions/sortAndFilter";
import { OtherData } from "./data/otherData";
import { citiesByDistrictList } from "./data/location";
import {
  collection,
  getDocs,
  limit,
  orderBy,
  query,
  where,
} from "firebase/firestore";
import { db } from "@/firebase/firebase.config";

function HomeContent() {
  // assign
  const router = useRouter();
  const searchParams = useSearchParams();
  const categories = OtherData.categories;
  const locations = citiesByDistrictList;
  const { fetchItems } = useFetchItems();

  // declair
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [fetchMoreLoading, setFetchMoreLoading] = useState(false);
  const [error, setError] = useState("");
  const [search, setSearch] = useState(false);
  const [searchInput, setSearchInput] = useState("");
  const [filteredItems, setFilteredItems] = useState([]);
  const [filteredItemsSearch, setFilteredItemsSearch] = useState([]);
  const [showDropDown, setShowDropDown] = useState(false);
  const searchedQuery = searchParams.get("q") || "";
  const sortParam = searchParams.get("sort") || "";
  const catParam = searchParams.get("category");
  const districtParam = searchParams.get("district") || "all";
  const citiesParam = searchParams.get("cities") || "";
  const [sortType, setSortType] = useState("best");
  const [category, setCategory] = useState("none");
  const [showLocationModel, setShowLocationModel] = useState(false);
  const [district, setDistrict] = useState("all");
  const [selectedCities, setSelectedCities] = useState([]);
  const [citySearch, setCitySearch] = useState("");
  const [hasMore, setHasMore] = useState(true);
  const loadMoreRef = useRef(null);
  const isFetchingRef = useRef(false);

  useEffect(() => {
    fetchItems(
      setItems,
      setLoading,
      "status",
      "==",
      "available",
      "createdAt",
      "desc",
      6,
      setHasMore,
      setError,
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // run sort and filter
  const runSortAndFilter = async function (
    searchInput,
    sort,
    category,
    district,
    selectedCities,
  ) {
    const result = await sortAndFilter(
      searchInput,
      sort,
      category,
      district,
      selectedCities,
    );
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

  const pushSearchParams = ({
    value = searchInput,
    sort = sortType,
    selectedCategory = category,
    selectedDistrict = district,
    cities = selectedCities,
  } = {}) => {
    const params = new URLSearchParams({
      q: value,
      sort,
      category: selectedCategory,
      district: selectedDistrict,
      cities: cities.join(","),
    });

    router.push(`/?${params.toString()}`);
  };

  const resetFilters = () => {
    setCategory("none");
    setSortType("best");
    setSelectedCities([]);
    setDistrict("all");
    setCitySearch("");

    if (!search) return;

    pushSearchParams({
      sort: "best",
      selectedCategory: "none",
      selectedDistrict: "all",
      cities: [],
    });
    runSortAndFilter(searchInput, "best", "none", "all", []);
  };

  // fetch back
  useEffect(() => {
    const fetchBackSearch = async () => {
      if (searchedQuery && searchedQuery !== "") {
        const restoredCities = citiesParam
          ? citiesParam.split(",").filter(Boolean)
          : [];
        setSearchInput(searchedQuery);
        const value = searchedQuery;
        setSearch(true);
        setSortType(sortParam || "best");
        setCategory(catParam || "none");
        setDistrict(districtParam || "all");
        setSelectedCities(restoredCities);

        runSortAndFilter(
          value,
          sortParam || "best",
          catParam || "none",
          districtParam,
          restoredCities,
        );
      } else {
        setSearch(false);
        setSearchInput("");
        setFilteredItems([]);
      }
    };
    fetchBackSearch();
  }, [searchedQuery, sortParam, catParam, districtParam, citiesParam]);

  // debounced search suggestion
  useEffect(() => {
    const delay = setTimeout(async () => {
      const value = searchInput.toLowerCase().trim();

      if (!showDropDown) return;

      if (value.length < 2) {
        setShowDropDown(false);
        return;
      }

      try {
        const q = query(
          collection(db, "items"),
          where("searchableTitle", ">=", value),
          where("searchableTitle", "<=", value + "\uf8ff"),
          orderBy("searchableTitle"),
          limit(10),
        );
        const snapshot = await getDocs(q);
        const result = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));
        setFilteredItemsSearch(result);
        setShowDropDown(true);
      } catch (err) {
        console.log(err);
      }
    }, 300);

    return () => clearTimeout(delay);
  }, [searchInput, showDropDown]);

  // infinite scrolling
  useEffect(() => {
    if (search || !hasMore) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (!isFetchingRef.current && entries[0].isIntersecting) {
          isFetchingRef.current = true;
          fetchItems(
            setItems,
            setFetchMoreLoading,
            "status",
            "==",
            "available",
            "createdAt",
            "desc",
            6,
            setHasMore,
            setError,
            true,
          ).finally(() => (isFetchingRef.current = false));
        }
      },
      {
        rootMargin: "300px",
      },
    );
    if (loadMoreRef.current) {
      observer.observe(loadMoreRef.current);
    }
    return () => observer.disconnect();
  }, [search, hasMore, fetchItems]);

  useEffect(() => {
    if (!search) return;
    const applySortAndFilter = async () => {
      pushSearchParams();
      runSortAndFilter(
        searchInput,
        sortType || "best",
        category,
        district,
        selectedCities,
      );
    };
    applySortAndFilter();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sortType, category, searchInput, search]);

  const visibleCities =
    district !== "all"
      ? (locations[district] || []).filter((item) =>
          item.toLowerCase().includes(citySearch.toLowerCase().trim()),
        )
      : [];
  const displayedCount = search ? filteredItems.length : items.length;
  const activeFilterCount =
    (sortType !== "best" ? 1 : 0) +
    (category !== "none" ? 1 : 0) +
    (district !== "all" ? 1 : 0) +
    selectedCities.length;

  error && console.log(error);

  return (
    <div className="min-h-screen">
      <Navbar page="home" />
      <main className="mx-auto max-w-7xl pb-10 sm:px-4 lg:px-6">
        <div className="items-start lg:grid lg:grid-cols-[320px_minmax(0,1fr)] lg:gap-6 lg:pt-6">
          <aside className="sticky top-16 z-30 mb-4 flex w-full flex-col gap-3 border-y border-primary-100 bg-white/95 px-4 py-3 shadow-sm backdrop-blur lg:top-24 lg:mb-0 lg:w-[320px] lg:rounded-lg lg:border lg:p-4">
            <div className="hidden lg:block">
              <p className="text-xs font-bold uppercase text-primary-600">
                Find items
              </p>
              <h2 className="mt-1 text-lg font-bold text-gray-900">
                Search and filters
              </h2>
            </div>

            <div className="relative w-full">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-primary-500" />
              <input
                type="text"
                placeholder="Search for items"
                value={searchInput}
                onChange={(e) => {
                  const value = e.target.value;
                  setSearchInput(value);
                  setShowDropDown(value.trim().length >= 2);

                  if (value === "") {
                    setFilteredItemsSearch([]);
                    setShowDropDown(false);
                    setFilteredItems([]);
                    setSearch(false);
                    router.push(`/`);
                    setCategory("none");
                    setSortType("best");
                    setSelectedCities([]);
                    setDistrict("all");
                    setCitySearch("");
                    return;
                  }
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    handleSearch(searchInput);
                  }
                }}
                className="h-12 w-full rounded-lg border border-primary-100 bg-white py-3 pl-10 pr-20 text-base font-medium text-gray-800 shadow-sm outline-none transition placeholder:text-gray-400 focus:border-primary-500 focus:ring-4 focus:ring-primary-100"
              />
              <div className="absolute right-1.5 top-1/2 flex -translate-y-1/2 gap-1.5">
                {searchInput && searchInput !== "" && (
                  <button
                    type="button"
                    aria-label="Clear search"
                    className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-gray-100 text-gray-500 transition hover:bg-gray-200 hover:text-gray-700"
                    onClick={() => {
                      setSearchInput("");
                      setFilteredItemsSearch([]);
                      setShowDropDown(false);
                      setFilteredItems([]);
                      setSearch(false);
                      setCategory("none");
                      setSortType("best");
                      setSelectedCities([]);
                      setDistrict("all");
                      setCitySearch("");
                      router.push(`/`);
                    }}
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
                <button
                  type="button"
                  aria-label="Search"
                  className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-primary-600 text-white shadow-sm transition hover:bg-primary-700"
                  onClick={() => handleSearch(searchInput)}
                >
                  <Search className="h-4 w-4" />
                </button>
              </div>
              {showDropDown && (
                <div className="absolute z-40 mt-2 max-h-80 w-full overflow-y-auto rounded-lg border border-gray-200 bg-white py-2 shadow-xl">
                  {filteredItemsSearch.length === 0 && (
                    <div className="px-4 py-3 text-sm font-medium text-gray-500">
                      No matching items found.
                    </div>
                  )}
                  {filteredItemsSearch.map((item) => (
                    <button
                      type="button"
                      key={item.id}
                      className="block w-full cursor-pointer border-b border-gray-100 px-4 py-3 text-left text-sm font-medium text-gray-700 transition last:border-0 hover:bg-primary-50 hover:text-primary-700"
                      onClick={() => {
                        const value = item.title;
                        setSearchInput(value);
                        setFilteredItemsSearch([]);
                        setShowDropDown(false);
                        handleSearch(value);
                      }}
                    >
                      {item.title}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {search && (
              <div className="grid grid-cols-3 gap-2 border-t border-primary-100 pt-3 lg:grid-cols-1">
                <select
                  className={`h-11 w-full cursor-pointer rounded-lg border px-2 text-center text-xs font-bold shadow-sm outline-none transition focus:ring-4 focus:ring-primary-100 sm:text-sm ${
                    sortType === "best"
                      ? "border-primary-100 bg-white text-gray-700 hover:border-primary-300"
                      : "border-primary-500 bg-primary-600 text-white"
                  }`}
                  value={sortType}
                  onChange={(e) => setSortType(e.target.value)}
                >
                  <option value="best">Best Match</option>
                  <option value="newest">Newest</option>
                  <option value="oldest">Oldest</option>
                </select>
                <select
                  className={`h-11 w-full text-center cursor-pointer rounded-lg border px-2 text-xs font-bold shadow-sm outline-none transition focus:ring-4 focus:ring-primary-100 sm:text-sm ${
                    category === "none"
                      ? "border-primary-100 bg-white text-gray-700 hover:border-primary-300"
                      : "border-primary-500 bg-primary-600 text-white"
                  }`}
                  value={category}
                  onChange={(e) => {
                    const value = e.target.value;
                    setCategory(value);
                  }}
                >
                  <option value="none">Category</option>
                  {categories.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  className={`flex h-11 w-full cursor-pointer items-center justify-center gap-1 rounded-lg border px-2 text-xs font-bold shadow-sm transition sm:gap-2 sm:text-sm ${
                    district === "all"
                      ? "border-primary-100 bg-white text-gray-700 hover:border-primary-300"
                      : "border-primary-500 bg-primary-600 text-white"
                  }`}
                  onClick={() => setShowLocationModel(true)}
                >
                  <MapPin className="h-4 w-4" />
                  <span className="truncate">
                    {district === "all" ? "Location" : district}
                  </span>
                </button>
                <button
                  type="button"
                  className="hidden h-11 w-full cursor-pointer items-center justify-center rounded-lg border border-gray-200 bg-white px-3 text-sm font-bold text-gray-600 shadow-sm transition hover:border-primary-300 hover:bg-primary-50 hover:text-primary-700 lg:flex"
                  onClick={resetFilters}
                >
                  Reset filters
                </button>
              </div>
            )}

            {search && (
              <div className="hidden space-y-5 border-t border-primary-100 pt-4 lg:block">
                <div>
                  <h3 className="mb-1 text-sm font-bold text-gray-900">
                    Quick filters
                  </h3>
                  <p className="text-xs font-bold uppercase text-gray-500">
                    Categories
                  </p>
                </div>
                <div className="grid grid-cols-2 gap-2 text-center">
                  {["Electronics", "Furniture", "Books"].map((item) => (
                    <button
                      type="button"
                      key={item}
                      className={`cursor-pointer rounded-full border px-2 py-2 text-xs font-bold leading-tight transition ${
                        category === item
                          ? "border-primary-500 bg-primary-600 text-white"
                          : "border-primary-100 bg-white text-gray-700 hover:border-primary-300 hover:bg-primary-50"
                      }`}
                      onClick={() => {
                        setCategory(item);

                        if (search) {
                          pushSearchParams({ selectedCategory: item });
                          runSortAndFilter(
                            searchInput,
                            sortType || "best",
                            item,
                            district,
                            selectedCities,
                          );
                        }
                      }}
                    >
                      {item}
                    </button>
                  ))}
                </div>
                <div>
                  <p className="mb-2 text-xs font-bold uppercase text-gray-500">
                    Locations
                  </p>

                  <div className="grid grid-cols-2 gap-2 text-center">
                    {Object.keys(locations)
                      .slice(0, 6)
                      .map((item) => (
                        <button
                          type="button"
                          key={item}
                          onClick={() => {
                            setDistrict(item);
                            setSelectedCities([]);
                            setCitySearch("");

                            if (search) {
                              pushSearchParams({
                                selectedDistrict: item,
                                cities: [],
                              });

                              runSortAndFilter(
                                searchInput,
                                sortType || "best",
                                category,
                                item,
                                [],
                              );
                            }
                          }}
                          className={`cursor-pointer rounded-full border px-2 py-2 text-xs font-bold leading-tight transition ${
                            district === item
                              ? "border-primary-500 bg-primary-600 text-white"
                              : "border-primary-100 bg-white text-gray-700 hover:border-primary-300 hover:bg-primary-50"
                          }`}
                        >
                          {item}
                        </button>
                      ))}
                  </div>
                </div>
              </div>
            )}

            <div className="hidden border-t border-primary-100 pt-4 lg:block">
              <div className="rounded-lg border border-primary-100 bg-primary-50 p-4 text-center">
                <p className="text-sm font-bold text-primary-700">
                  {activeFilterCount > 0
                    ? `${activeFilterCount} active filters`
                    : "Browse freely"}
                </p>
                <p className="mt-1 text-xs text-gray-500">
                  Freeitems.lk listings update as people share.
                </p>
              </div>
            </div>
          </aside>

          <section className="min-w-0">
            <div className="mb-4 flex flex-col gap-3 px-4 sm:px-0 md:flex-row md:items-end md:justify-between">
              <div className="min-w-0">
                <p
                  className={`font-bold uppercase text-primary-600 ${search ? "text-xs  " : "text-md"}`}
                >
                  {search ? "Search results" : "Latest listings"}
                </p>
                {search && (
                  <h1 className="mt-1 line-clamp-2 wrap-break-words text-2xl font-black text-gray-950 sm:text-3xl">
                    {`Results for ${searchInput}`}
                  </h1>
                )}
              </div>
              {!loading && search && (
                <div className="w-fit rounded-full border border-gray-200 bg-white px-4 py-2 text-sm font-bold text-gray-600 shadow-sm">
                  {displayedCount} {displayedCount === 1 ? "item" : "items"}
                </div>
              )}
            </div>

            {loading && <SkeletonHomePage />}
            {!loading &&
              (!search ? items.length === 0 : filteredItems.length === 0) && (
                <div className="mx-3 flex flex-col items-center justify-center rounded-lg border border-dashed border-primary-200 bg-white px-6 py-16 text-center shadow-sm sm:mx-0">
                  <div className="mb-5 grid h-16 w-16 place-items-center rounded-full bg-primary-50 text-primary-600">
                    <Search className="h-7 w-7" />
                  </div>
                  {!search && (
                    <div>
                      <h2 className="text-lg font-bold text-gray-900">
                        No items yet
                      </h2>
                      <p className="mt-1 text-sm text-gray-500">
                        Be the first to share something useful.
                      </p>
                    </div>
                  )}
                  {search && (
                    <div className="max-w-md text-gray-600">
                      <h2 className="text-lg font-bold text-gray-900">
                        No results found
                      </h2>
                      <p className="mt-1 text-sm text-gray-500">
                        Try clearing the filters or searching a different item.
                      </p>
                      <button
                        type="button"
                        className="mt-5 rounded-full bg-primary-600 px-5 py-2 text-sm font-bold text-white shadow-sm transition hover:bg-primary-700 cursor-pointer"
                        onClick={resetFilters}
                      >
                        Clear filters
                      </button>
                    </div>
                  )}
                </div>
              )}
            {!loading && items.length > 0 && !search && (
              <div className="grid grid-cols-2 gap-3 px-3 sm:grid-cols-3 sm:px-0 lg:grid-cols-3 xl:grid-cols-4">
                {items.map((item) => (
                  <ItemCard key={item.id} item={item} />
                ))}
              </div>
            )}
            {!loading && filteredItems.length > 0 && search && (
              <div className="space-y-3">
                {filteredItems.map((item) => (
                  <ItemCardSearch key={item.id} item={item} />
                ))}
              </div>
            )}
            {fetchMoreLoading && <SkeletonHomePage />}
            {!search && hasMore && !loading && (
              <div ref={loadMoreRef} className="h-10" />
            )}
            {!search && !hasMore && !loading && (
              <div className="mx-3 mt-6 rounded-full border border-gray-200 bg-white px-4 py-3 text-center text-sm font-semibold text-gray-500 shadow-sm sm:mx-0">
                You&apos;ve reached the end
              </div>
            )}
          </section>
        </div>

        {showLocationModel && (
          <div className="fixed inset-0 z-50 flex items-end justify-center bg-gray-950/50 backdrop-blur-sm sm:items-center sm:p-4">
            <div className="w-full max-w-lg overflow-hidden rounded-t-2xl border border-gray-200 bg-white shadow-2xl sm:rounded-2xl">
              <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
                <h1 className="text-lg font-black text-gray-950">
                  Set location
                </h1>
                <button
                  type="button"
                  aria-label="Close location modal"
                  className="grid h-9 w-9 cursor-pointer place-items-center rounded-full bg-gray-100 text-gray-500 transition hover:bg-gray-200 hover:text-gray-700"
                  onClick={() => {
                    setShowLocationModel(false);
                    setCitySearch("");
                    setDistrict(districtParam || "all");
                    setSelectedCities(
                      citiesParam ? citiesParam.split(",").filter(Boolean) : [],
                    );
                  }}
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="space-y-4 px-5 py-5">
                <select
                  className="h-12 w-full cursor-pointer rounded-lg border border-gray-200 bg-white px-3 text-sm font-bold text-gray-700 outline-none transition focus:border-primary-500 focus:ring-4 focus:ring-primary-100"
                  value={district}
                  onChange={(e) => {
                    setDistrict(e.target.value);
                    setSelectedCities([]);
                    setCitySearch("");
                  }}
                >
                  <option value="all">Choose a district</option>
                  {Object.keys(locations).map((item) => (
                    <option value={item} key={item}>
                      {item}
                    </option>
                  ))}
                </select>

                <div className="w-full">
                  <input
                    type="text"
                    value={citySearch}
                    onChange={(e) => setCitySearch(e.target.value)}
                    className={`h-12 w-full rounded-lg border border-gray-200 px-3 text-sm font-medium outline-none transition focus:border-primary-500 focus:ring-4 focus:ring-primary-100 ${
                      district === "all"
                        ? "cursor-not-allowed bg-gray-50 text-gray-400"
                        : "bg-white text-gray-700"
                    }`}
                    placeholder={
                      district === "all"
                        ? "Select a district first"
                        : "Search cities"
                    }
                    disabled={district === "all"}
                  />

                  <div className="mt-4 flex items-center justify-between">
                    <div className="text-sm font-bold text-gray-900">
                      Choose cities
                    </div>
                    {selectedCities.length > 0 && (
                      <button
                        type="button"
                        className="text-xs font-bold text-primary-600 hover:text-primary-700"
                        onClick={() => setSelectedCities([])}
                      >
                        Clear cities
                      </button>
                    )}
                  </div>

                  <div className="hide-scrollbar mt-2 max-h-72 w-full space-y-2 overflow-y-auto rounded-lg border border-gray-100 bg-gray-50 p-2">
                    {district === "all" && (
                      <div className="px-3 py-8 text-center text-sm font-medium text-gray-500">
                        Select a district to show cities.
                      </div>
                    )}
                    {district !== "all" && visibleCities.length === 0 && (
                      <div className="px-3 py-8 text-center text-sm font-medium text-gray-500">
                        No cities found.
                      </div>
                    )}
                    {district !== "all" &&
                      visibleCities.map((item) => (
                        <label
                          className="flex cursor-pointer items-center gap-3 rounded-lg bg-white px-3 py-2 text-sm font-semibold text-gray-700 shadow-sm transition hover:bg-primary-50"
                          key={item}
                        >
                          <input
                            type="checkbox"
                            className="h-4 w-4 cursor-pointer accent-primary-600"
                            checked={selectedCities.includes(item)}
                            onChange={(e) => {
                              if (e.target.checked) {
                                setSelectedCities((prev) => [...prev, item]);
                              } else {
                                setSelectedCities((prev) =>
                                  prev.filter((c) => c !== item),
                                );
                              }
                            }}
                          />
                          <span>{item}</span>
                        </label>
                      ))}
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between gap-3 border-t border-gray-100 bg-gray-50 px-5 py-4">
                <button
                  type="button"
                  className="cursor-pointer rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm font-bold text-gray-600 shadow-sm transition hover:border-primary-200 hover:text-primary-700"
                  onClick={() => {
                    resetFilters();
                    setShowLocationModel(false);
                  }}
                >
                  Reset
                </button>
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    className="cursor-pointer rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm font-bold text-gray-600 shadow-sm transition hover:border-primary-200 hover:text-primary-700"
                    onClick={() => {
                      setShowLocationModel(false);
                      setCitySearch("");
                      setDistrict(districtParam || "all");
                      setSelectedCities(
                        citiesParam
                          ? citiesParam.split(",").filter(Boolean)
                          : [],
                      );
                    }}
                  >
                    Close
                  </button>
                  <button
                    type="button"
                    className={`rounded-lg border border-primary-600 bg-primary-600 px-5 py-2 text-sm font-bold text-white shadow-sm transition hover:bg-primary-700 ${
                      district === "all"
                        ? "cursor-not-allowed opacity-50"
                        : "cursor-pointer"
                    }`}
                    disabled={district === "all"}
                    onClick={() => {
                      setShowLocationModel(false);
                      setCitySearch("");
                      if (!search) return;
                      pushSearchParams({
                        selectedDistrict: district,
                        cities: selectedCities,
                      });
                      runSortAndFilter(
                        searchInput,
                        sortType || "best",
                        category,
                        district,
                        selectedCities,
                      );
                    }}
                  >
                    Apply
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default function Home() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen">
          <Navbar />
          <main className="mx-auto max-w-7xl pb-10 sm:px-4 lg:px-6">
            <div className="lg:pt-6">
              <SkeletonHomePage />
            </div>
          </main>
        </div>
      }
    >
      <HomeContent />
    </Suspense>
  );
}
