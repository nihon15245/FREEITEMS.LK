"use client";
import { useEffect, useRef, useState } from "react";
import ItemCard from "./components/layouts/ItemCardHome";
import Navbar from "./components/layouts/Navbar";
import "lucide-react";
import useFetchItems from "./components/functions/useFetchItems";
import SkeletonHomePage from "./components/skeletons/SkeletonHomePage";
import { useRouter, useSearchParams } from "next/navigation";
import ItemCardSearch from "./components/layouts/itemCardSearch";
import { MapPin, Search, X } from "lucide-react";
import sortAndFilter from "./components/functions/sortAndFilter";
import { OtherData } from "./data/otherData";
import { citiesByDistrictList } from "./data/location";

export default function Home() {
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

  // fetch back
  useEffect(() => {
    const fetchBackSearch = async () => {
      if (searchedQuery && searchedQuery !== "") {
        setSearchInput(searchedQuery);
        const value = searchedQuery;
        setSearch(true);
        setSortType(sortParam || "best");
        setCategory(catParam || "none");
        setDistrict(districtParam || "all");
        setSelectedCities(
          citiesParam ? citiesParam.split(",").filter(Boolean) : [],
        );

        runSortAndFilter(
          value,
          sortParam || "best",
          catParam || "none",
          districtParam,
          citiesParam,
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
      router.push(
        `/?q=${searchInput}&sort=${sortType}&category=${category}&district=${district}&cities=${selectedCities.join(",")}`,
      );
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

  error && console.log(error);

  return (
    <div>
      <Navbar />
      <div className="max-w-7xl mx-auto bg-white sm:px-4 pb-1">
        <div className="items-start lg:grid lg:grid-cols-[320px_minmax(0,1fr)] lg:gap-5 lg:mt-5">
          <aside className="mb-3 flex w-full flex-col gap-2 lg:gap-4 border-y border-primary-100 bg-primary-50 px-4 pt-2 lg:py-4 shadow-sm lg:sticky lg:top-24 lg:mb-0 lg:w-[320px] lg:self-start lg:rounded-lg lg:border">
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
                className="h-12 w-full rounded-lg border border-primary-200 bg-white py-3 pl-4 pr-20 text-base text-gray-800 shadow-sm outline-none transition placeholder:text-gray-400 focus:border-primary-500 focus:ring-2 focus:ring-primary-200"
              />
              <div className="absolute right-1.5 top-1/2 flex -translate-y-1/2 gap-1.5">
                {searchInput && searchInput !== "" && (
                  <button
                    type="button"
                    aria-label="Clear search"
                    className="flex h-9 w-9 items-center justify-center rounded-full bg-gray-200 text-gray-600 transition hover:bg-gray-300 cursor-pointer"
                    onClick={() => {
                      setSearchInput("");
                    }}
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
                <button
                  type="button"
                  aria-label="Search"
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-primary-600 text-white shadow-sm transition hover:bg-primary-700 cursor-pointer"
                  onClick={() => handleSearch(searchInput)}
                >
                  <Search className="h-4 w-4" />
                </button>
              </div>
              {showDropDown && (
                <div className="absolute z-40 mt-2 w-full overflow-hidden rounded-lg border border-gray-200 bg-white py-2 shadow-xl">
                  {filteredItemsSearch.length == 0 && (
                    <div className="px-4 py-3 text-sm text-gray-500">
                      📦 No items. Try again.
                    </div>
                  )}
                  {filteredItemsSearch.map((item) => (
                    <div
                      key={item.id}
                      className="cursor-pointer border-b border-gray-100 px-4 py-3 text-sm text-gray-700 last:border-0 hover:bg-primary-50"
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
              <div className="grid grid-cols-3 gap-2 lg:border-b border-primary-200 lg:pb-4 lg:grid-cols-1">
                <select
                  className={`h-11 w-full text-center cursor-pointer rounded-lg border px-3 text-sm font-medium shadow-sm outline-none transition focus:ring-2 focus:ring-primary-200 ${
                    sortType === "best"
                      ? "border-primary-200 bg-white text-gray-700 hover:border-primary-300"
                      : "border-primary-500 bg-primary-500 text-white"
                  }`}
                  value={sortType}
                  onChange={(e) => setSortType(e.target.value)}
                >
                  <option value="best">Best Match</option>
                  <option value="newest">Newest</option>
                  <option value="oldest">Oldest</option>
                </select>
                <select
                  className={`h-11 w-full cursor-pointer rounded-lg border px-3 text-sm font-medium shadow-sm outline-none transition focus:ring-2 focus:ring-primary-200 ${
                    category === "none"
                      ? "border-primary-200 bg-white text-gray-700 hover:border-primary-300"
                      : "border-primary-500 bg-primary-500 text-white"
                  }`}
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
                <button
                  className={`flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-lg border px-3 text-sm font-medium shadow-sm transition ${
                    district === "all"
                      ? "border-primary-200 bg-white text-gray-700 hover:border-primary-300"
                      : "border-primary-500 bg-primary-500 text-white"
                  }`}
                  onClick={() => setShowLocationModel(true)}
                >
                  <MapPin size={18} />
                  <span>Location</span>
                </button>
                <button
                  className="hidden h-11 w-full cursor-pointer items-center justify-center rounded-lg border border-gray-300 bg-white px-3 text-sm font-medium text-gray-600 shadow-sm transition hover:border-primary-300 hover:text-primary-600 lg:flex"
                  onClick={() => {
                    setCategory("none");
                    setSortType("best");
                    setSelectedCities([]);
                    setDistrict("all");
                    router.push(
                      `/?q=${searchInput}&sort=${"best"}&category=${"none"}&district=${"all"}&cities=`,
                    );
                    runSortAndFilter(
                      searchInput,
                      sortType || "best",
                      category,
                      "all",
                      [],
                    );
                  }}
                >
                  Reset
                </button>
              </div>
            )}
            {search && (
              <div>
                {/* Quick Filters */}
                <div className="hidden space-y-5 lg:block">
                  <div>
                    <h3 className="mb-1 text-sm font-semibold text-gray-800">
                      Quick Filters
                    </h3>
                    <p className="text-xs font-medium uppercase tracking-wide text-gray-500">
                      Categories
                    </p>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-center">
                    <span
                      className={`cursor-pointer rounded-full border px-2 py-2 text-xs font-medium leading-tight transition ${
                        category === "Electronics"
                          ? "bg-primary-500 text-white border-primary-500"
                          : "border-primary-200 bg-white text-gray-700 hover:border-primary-300 hover:bg-primary-50"
                      }`}
                      onClick={() => {
                        const value = "Electronics";
                        setCategory(value);

                        if (search) {
                          router.push(
                            `/?q=${searchInput}&sort=${sortType}&category=${value}&district=${district}&cities=${selectedCities.join(",")}`,
                          );

                          runSortAndFilter(
                            searchInput,
                            sortType || "best",
                            value,
                            district,
                            selectedCities,
                          );
                        }
                      }}
                    >
                      Electronics
                    </span>
                    <span
                      className={`cursor-pointer rounded-full border px-2 py-2 text-xs font-medium leading-tight transition ${
                        category === "Furniture"
                          ? "bg-primary-500 text-white border-primary-500"
                          : "border-primary-200 bg-white text-gray-700 hover:border-primary-300 hover:bg-primary-50"
                      }`}
                      onClick={() => {
                        const value = "Furniture";
                        setCategory(value);

                        if (search) {
                          router.push(
                            `/?q=${searchInput}&sort=${sortType}&category=${value}&district=${district}&cities=${selectedCities.join(",")}`,
                          );

                          runSortAndFilter(
                            searchInput,
                            sortType || "best",
                            value,
                            district,
                            selectedCities,
                          );
                        }
                      }}
                    >
                      Furniture
                    </span>
                    <span
                      className={`cursor-pointer rounded-full border px-2 py-2 text-xs font-medium leading-tight transition ${
                        category === "Books"
                          ? "bg-primary-500 text-white border-primary-500"
                          : "border-primary-200 bg-white text-gray-700 hover:border-primary-300 hover:bg-primary-50"
                      }`}
                      onClick={() => {
                        const value = "Books";
                        setCategory(value);

                        if (search) {
                          router.push(
                            `/?q=${searchInput}&sort=${sortType}&category=${value}&district=${district}&cities=${selectedCities.join(",")}`,
                          );

                          runSortAndFilter(
                            searchInput,
                            sortType || "best",
                            value,
                            district,
                            selectedCities,
                          );
                        }
                      }}
                    >
                      Books
                    </span>
                  </div>
                  <div>
                    <p className="mb-2 text-xs font-medium uppercase tracking-wide text-gray-500">
                      Locations
                    </p>

                    <div className="grid grid-cols-2 gap-2 text-center">
                      {Object.keys(locations)
                        .slice(0, 6)
                        .map((item) => (
                          <span
                            key={item}
                            onClick={() => {
                              const value = item;
                              setDistrict(value);
                              setSelectedCities([]);

                              if (search) {
                                router.push(
                                  `/?q=${searchInput}&sort=${sortType}&category=${category}&district=${value}&cities=${selectedCities.join(",")}`,
                                );

                                runSortAndFilter(
                                  searchInput,
                                  sortType || "best",
                                  category,
                                  value,
                                  [],
                                );
                              }
                            }}
                            className={`cursor-pointer rounded-full border px-2 py-2 text-xs font-medium leading-tight transition ${
                              district === item
                                ? "bg-primary-500 text-white border-primary-500"
                                : "border-primary-200 bg-white text-gray-700 hover:border-primary-300 hover:bg-primary-50"
                            }`}
                          >
                            {item}
                          </span>
                        ))}
                    </div>
                  </div>
                </div>
              </div>
            )}
            {/* Sidebar Footer */}
            <div className="hidden border-t border-primary-200 pt-4 lg:block">
              <div className="rounded-lg bg-white/80 py-4 text-center text-4xl text-primary-500 shadow-sm">
                ♲
              </div>
              <div className="pt-3 text-center text-xs leading-5 text-gray-500">
                Freeitems.lk · Browse freely, share freely
              </div>
            </div>
          </aside>
          <div className="min-w-0">
            {loading && <SkeletonHomePage />}
            {!loading &&
              (!search ? items.length === 0 : filteredItems.length === 0) && (
                <div className="flex flex-col items-center justify-center py-20 text-center bg-primary-50 m-5 rounded">
                  <div className="text-5xl mb-4 text-gray-600">㋡</div>
                  {!search && (
                    <div>
                      <h2 className="text-lg font-semibold">No items yet</h2>
                      <p className="text-sm text-gray-500 mt-1">
                        Be the first to share something useful!
                      </p>
                    </div>
                  )}
                  {search && (
                    <div className="text-gray-600">
                      <h2 className="text-lg font-semibold">
                        No results found.
                      </h2>
                      <span>
                        Try clearing the filteres.{" "}
                        <span
                          className="underline text-blue-500 cursor-pointer"
                          onClick={() => {
                            setCategory("none");
                            setSortType("best");
                            setSelectedCities([]);
                            setDistrict("all");
                            router.push(
                              `/?q=${searchInput}&sort=${"best"}&category=${"none"}&district=${"all"}&cities=`,
                            );
                            runSortAndFilter(
                              searchInput,
                              sortType || "best",
                              category,
                              "all",
                              [],
                            );
                          }}
                        >
                          Click Here
                        </span>
                      </span>
                    </div>
                  )}
                </div>
              )}
            {!loading && items.length > 0 && !search && (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-3 xl:grid-cols-4 border-t sm:border-0 border-gray-200 gap-y-1">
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
            {fetchMoreLoading && <SkeletonHomePage />}
            {!search && hasMore && !loading && (
              <div ref={loadMoreRef} className="h-10"></div>
            )}
            {!search && !hasMore && !loading && (
              <div className="text-center py-6 text-gray-500 mt-auto">
                🎉 You&apos;ve reached the end
              </div>
            )}
          </div>
        </div>
        {/*  location model */}
        {showLocationModel && (
          <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
            <div className="bg-white p-5 rounded-2xl max-w-md w-[90%] space-y-3">
              <h1 className="text-lg text-primary-600 mb-5 font-bold">
                Set Location
              </h1>
              <select
                className="w-full p-2 border rounded cursor-pointer"
                value={district}
                onChange={(e) => {
                  setDistrict(e.target.value);
                  setSelectedCities([]);
                }}
              >
                <option value="all">Choose a District</option>
                {Object.keys(locations).map((item) => (
                  <option value={item} key={item}>
                    {item}
                  </option>
                ))}
              </select>
              <div className="w-full">
                <input
                  type="text"
                  className={`p-2 border rounded w-full ${district && district === "all" ? "opacity-50  cursor-not-allowed " : "opacity-100 cursor-pointer "}`}
                  placeholder={
                    district && district === "all"
                      ? "Select a district first..."
                      : "Search for Cities..."
                  }
                  disabled={district && district === "all" ? true : false}
                />

                <div className="mt-3 text-lg text-primary-500">
                  Choose Cities
                </div>
                <div className="px-2 py-3 w-full max-h-80 overflow-scroll space-y-2">
                  {district !== "all" &&
                    locations[district].map((item) => (
                      <div className="space-x-2 cursor-pointer" key={item}>
                        <input
                          type="checkbox"
                          className=" cursor-pointer"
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
                      </div>
                    ))}
                </div>
              </div>
              <div className="flex justify-between">
                <button
                  className="py-2 px-4 border border-gray-600 text-gray-600 rounded cursor-pointer"
                  onClick={() => {
                    setSelectedCities([]);
                    setDistrict("all");
                    if (!search) return;
                    router.push(
                      `/?q=${searchInput}&sort=${sortType}&category=${category}&district=${"all"}&cities=`,
                    );
                    runSortAndFilter(
                      searchInput,
                      sortType || "best",
                      category,
                      "all",
                      [],
                    );
                    setShowLocationModel(false);
                  }}
                >
                  Reset
                </button>
                <div className="flex justify-end gap-2">
                  <button
                    className="py-2 px-4 border rounded cursor-pointer"
                    onClick={() => {
                      setShowLocationModel(false);
                      setSelectedCities([]);
                      setDistrict("all");
                    }}
                  >
                    Close
                  </button>
                  <button
                    className={`bg-primary-600 border rounded py-2 px-6 text-white ${district && district === "all" ? "opacity-50 cursor-not-allowed" : "opacity-100 cursor-pointer"}`}
                    disabled={district && district === "all" ? true : false}
                    onClick={() => {
                      setShowLocationModel(false);
                      if (!search) return;
                      router.push(
                        `/?q=${searchInput}&sort=${sortType}&category=${category}&district=${district}&cities=${selectedCities.join(",")}`,
                      );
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
      </div>
    </div>
  );
}
