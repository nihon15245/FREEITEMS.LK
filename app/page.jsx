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
  const [seletedCities, setSelectedCities] = useState([]);
  const [hasMore, setHasMore] = useState(true);
  const loadMoreRef = useRef(null);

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
        if (!fetchMoreLoading && entries[0].isIntersecting) {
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
          );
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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search, hasMore, fetchItems]);

  useEffect(() => {
    if (!search) return;
    const applySortAndFilter = async () => {
      router.push(
        `/?q=${searchInput}&sort=${sortType}&category=${category}&district=${district}&cities=${seletedCities.join(",")}`,
      );
      runSortAndFilter(
        searchInput,
        sortType || "best",
        category,
        district,
        seletedCities,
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
            <div className="grid grid-cols-3 gap-2 mt-2">
              <select
                className={`text-center border-2 border-gray-300 p-1 rounded-2xl ${sortType === "best" ? "text-gray-600 bg-white" : "bg-primary-500 text-white"}`}
                value={sortType}
                onChange={(e) => setSortType(e.target.value)}
              >
                <option value="best">Best Match</option>
                <option value="newest">Newest</option>
                <option value="oldest">Oldest</option>
              </select>
              <select
                className={`text-center border-2 border-gray-300 p-1 rounded-2xl ${category === "none" ? "text-gray-600 bg-white" : "bg-primary-500 text-white"}`}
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
                className={`flex border-2 justify-center gap-1 border-gray-300 px-1 py-1.5 rounded-2xl cursor-pointer ${district === "all" ? "text-gray-600 bg-white" : "text-white bg-primary-500"}`}
                onClick={() => setShowLocationModel(true)}
              >
                <MapPin />
                <span>Location</span>
              </button>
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
        {fetchMoreLoading && <SkeletonHomePage />}
        {!search && hasMore && !loading && (
          <div ref={loadMoreRef} className="h-10"></div>
        )}
        {showLocationModel && (
          <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
            <div className="bg-white p-5 rounded-2xl max-w-md w-[90%] space-y-3">
              <h1 className="text-lg text-primary-600 mb-5 font-bold">
                Set Location
              </h1>
              <select
                className="w-full p-2 border rounded"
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
                  className={`p-2 border rounded w-full ${district && district === "all" ? "opacity-50" : "opacity-100"}`}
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
                      <div className="space-x-2" key={item}>
                        <input
                          type="checkbox"
                          checked={seletedCities.includes(item)}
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
                  className="py-2 px-4 border border-gray-600 text-gray-600 rounded"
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
                    className="py-2 px-4 border rounded"
                    onClick={() => {
                      setShowLocationModel(false);
                      setSelectedCities([]);
                      setDistrict("all");
                    }}
                  >
                    Close
                  </button>
                  <button
                    className={`bg-primary-600 border rounded py-2 px-6 text-white ${district && district === "all" ? "opacity-50" : "opacity-100"}`}
                    disabled={district && district === "all" ? true : false}
                    onClick={() => {
                      setShowLocationModel(false);
                      if (!search) return;
                      router.push(
                        `/?q=${searchInput}&sort=${sortType}&category=${category}&district=${district}&cities=${seletedCities.join(",")}`,
                      );
                      runSortAndFilter(
                        searchInput,
                        sortType || "best",
                        category,
                        district,
                        seletedCities,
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
