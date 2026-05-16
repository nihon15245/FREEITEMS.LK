"use client";
import ProtectedRoute from "../components/functions/ProtectedRoute";
import Navbar from "../components/layouts/Navbar";
import {
  Bell,
  ChevronRight,
  CircleChevronDown,
  CirclePlus,
  LayoutList,
  Lock,
  Settings,
  ShieldCheck,
  User,
} from "lucide-react";
import Link from "next/link";
import ItemCardProfile from "../components/layouts/ItemCardProfile";
import useFetchItems from "../components/functions/useFetchItems";
import { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { SketelonProfileItemCard } from "../components/skeletons/SkeletonProfileItemCard";
import { collection, getDocs, orderBy, query, where } from "firebase/firestore";
import { db } from "@/firebase/firebase.config";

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
  const [allItems, setAllItems] = useState([]);

  // error
  const [error, setError] = useState("");

  useEffect(() => {
    if (authLoading || !user?.uid) return;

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
  }, [authLoading, user?.uid, showMore]);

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

  useEffect(() => {
    if (authLoading || !user?.uid) return;

    const loadItems = async () => {
      try {
        const q = query(
          collection(db, "items"),
          where("ownerId", "==", user.uid),
          orderBy("createdAt", "desc"),
        );

        const snapshot = await getDocs(q);

        const results = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));

        setAllItems(results);
      } catch (err) {
        console.log(err.code);
      }
    };

    loadItems();
  }, [authLoading, user?.uid]);

  const visibleItems = showMore ? items : items.slice(0, 2);

  const availableCount = allItems.filter(
    (item) => item.status === "available",
  ).length;

  const reservedCount = allItems.filter(
    (item) => item.status === "reserved",
  ).length;

  const takenCount = allItems.filter((item) => item.status === "taken").length;

  const displayName =
    user?.displayName || user?.email?.split("@")[0] || "Your account";
  const accountLinks = [
    {
      label: "Edit my account",
      href: "/dashboard",
      icon: Settings,
    },
    {
      label: "Password and security",
      href: "/dashboard",
      icon: Lock,
    },
    {
      label: "Notifications",
      href: "/dashboard",
      icon: Bell,
    },
    {
      label: "Verification",
      href: "/verify-email",
      icon: ShieldCheck,
    },
  ];

  return (
    <ProtectedRoute>
      <Navbar />
      <main className="mx-auto max-w-7xl px-3 pb-12 sm:px-6 lg:px-8">
        <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_360px] lg:pt-6">
          <section className="space-y-6">
            <div className="rounded-lg border border-gray-200 bg-white p-4 mt-2 shadow-sm sm:p-6">
              <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex min-w-0 items-center gap-3 sm:gap-4">
                  <div className="grid h-14 w-14 shrink-0 place-items-center rounded-lg bg-primary-600 text-white shadow-sm sm:h-16 sm:w-16">
                    <User className="h-7 w-7 sm:h-8 sm:w-8" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-bold uppercase text-primary-600">
                      Profile dashboard
                    </p>
                    <h1 className="mt-1 truncate text-xl font-black text-gray-950 sm:text-2xl">
                      {displayName}
                    </h1>
                    {user?.email && (
                      <p className="mt-1 truncate text-sm font-medium text-gray-500">
                        {user.email}
                      </p>
                    )}
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold ${
                      user?.emailVerified
                        ? "bg-green-50 text-green-700"
                        : "bg-amber-50 text-amber-700"
                    }`}
                  >
                    <ShieldCheck className="h-3.5 w-3.5" />
                    {user?.emailVerified ? "Verified" : "Needs verification"}
                  </span>
                  <Link
                    className="inline-flex items-center gap-2 rounded-full bg-primary-700 px-4 py-2 text-sm font-bold text-white shadow-sm transition hover:bg-primary-800"
                    href="/post"
                  >
                    <CirclePlus className="h-4 w-4" />
                    New listing
                  </Link>
                </div>
              </div>

              <div className="mt-6 grid grid-cols-2 gap-2 sm:grid-cols-3 sm:gap-3">
                <div className="rounded-lg border border-gray-100 bg-gray-50 p-3 sm:p-4">
                  <p className="text-xs font-bold uppercase text-gray-400">
                    Total
                  </p>
                  <p className="mt-1 text-xl font-black text-gray-950 sm:text-2xl">
                    {allItems.length}
                  </p>
                </div>
                <div className="rounded-lg border border-green-100 bg-green-50 p-3 sm:p-4">
                  <p className="text-xs font-bold uppercase text-green-600">
                    Available
                  </p>
                  <p className="mt-1 text-xl font-black text-green-700 sm:text-2xl">
                    {availableCount}
                  </p>
                </div>
                <div className="col-span-2 rounded-lg border border-primary-100 bg-primary-50 p-3 sm:col-span-1 sm:p-4">
                  <p className="text-xs font-bold uppercase text-primary-600">
                    Reserved
                  </p>
                  <p className="mt-1 text-xl font-black text-primary-700 sm:text-2xl">
                    {reservedCount}
                  </p>
                </div>
              </div>
            </div>

            <section className="space-y-4">
              <div className="flex items-end justify-between gap-4">
                <div>
                  <p className="text-xs font-bold uppercase text-primary-600">
                    Manage items
                  </p>
                  <h2 className="mt-1 text-xl font-black text-gray-950">
                    My listings
                  </h2>
                </div>
                {!loading && items.length > 0 && (
                  <div className="rounded-full border border-gray-200 bg-white px-4 py-2 text-sm font-bold text-gray-600 shadow-sm">
                    {takenCount} taken
                  </div>
                )}
              </div>

              <div className="space-y-3">
                {loading && <SketelonProfileItemCard />}
                {!loading && items.length === 0 && (
                  <div className="rounded-lg border border-dashed border-gray-200 bg-white px-6 py-12 text-center shadow-sm">
                    <LayoutList className="mx-auto h-10 w-10 text-gray-300" />
                    <h3 className="mt-4 text-lg font-black text-gray-950">
                      No listings yet
                    </h3>
                    <p className="mt-1 text-sm font-medium text-gray-500">
                      Share your first free item and it will appear here.
                    </p>
                    <Link
                      href="/post"
                      className="mt-5 inline-flex items-center gap-2 rounded-full bg-primary-700 px-5 py-2 text-sm font-bold text-white shadow-sm transition hover:bg-primary-800"
                    >
                      <CirclePlus className="h-4 w-4" />
                      Create listing
                    </Link>
                  </div>
                )}
                {visibleItems.map((item) => (
                  <ItemCardProfile
                    key={item.id}
                    item={item}
                    handleUpdateItem={handleUpdateItem}
                    handleDeleteItem={handleDeleteItem}
                  />
                ))}
                {!loading && items.length > 2 && !showMore && (
                  <button
                    type="button"
                    className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-primary-100 bg-white px-4 py-3 text-sm font-bold text-primary-700 shadow-sm transition hover:bg-primary-50"
                    onClick={() => setShowMore(true)}
                  >
                    View more
                    <CircleChevronDown className="h-5 w-5" />
                  </button>
                )}
              </div>
            </section>
          </section>

          <aside className="space-y-4 lg:sticky lg:top-24">
            <section className="rounded-lg border border-gray-200 bg-white p-5 shadow-sm">
              <h2 className="text-lg font-black text-gray-950">
                Account settings
              </h2>
              <p className="mt-1 text-sm font-medium text-gray-500">
                Manage your profile, security, and account preferences.
              </p>
              <ul className="mt-5 space-y-2">
                {accountLinks.map((item) => {
                  const Icon = item.icon;
                  return (
                    <li key={item.label}>
                      <Link
                        href={item.href}
                        className="flex items-center justify-between gap-3 rounded-lg border border-gray-100 bg-gray-50 px-3 py-3 text-sm font-bold text-gray-700 transition hover:border-primary-100 hover:bg-primary-50 hover:text-primary-700"
                      >
                        <span className="flex min-w-0 items-center gap-3">
                          <span className="grid h-9 w-9 place-items-center rounded-full bg-white text-primary-600 shadow-sm">
                            <Icon className="h-4 w-4" />
                          </span>
                          <span className="truncate">{item.label}</span>
                        </span>
                        <ChevronRight className="h-5 w-5 shrink-0 text-gray-400" />
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </section>

            <section className="rounded-lg border border-primary-100 bg-primary-50 p-5 shadow-sm">
              <h2 className="text-lg font-black text-gray-950">Listing tip</h2>
              <p className="mt-2 text-sm font-medium leading-6 text-gray-600">
                Keep item status updated so people know what is still available.
              </p>
            </section>
          </aside>
        </div>
      </main>
    </ProtectedRoute>
  );
}
