"use client";
import { useAuth } from "@/context/AuthContext";
import { db } from "@/firebase/firebase.config";
import { collection, onSnapshot, query, where } from "firebase/firestore";
import {
  Home,
  LayoutGrid,
  LogOut,
  Menu,
  MessageCircle,
  PlusCircle,
  UserRound,
  X,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import React, { useEffect, useState } from "react";

export default function Navbar(passedParam) {
  const [showMenu, setShowMenu] = useState(false);
  const [hasUnreadChats, setHasUnreadChats] = useState(false);
  const { user, logout } = useAuth();
  const router = useRouter();

  const handleLogout = async () => {
    try {
      await logout();
      setShowMenu(false);
      router.push("/");
    } catch (err) {
      alert("Something went wrong.");
    }
  };

  useEffect(() => {
    if (!user?.uid) {
      const resetUnread = setTimeout(() => setHasUnreadChats(false), 0);
      return () => clearTimeout(resetUnread);
    }

    const q = query(
      collection(db, "chats"),
      where("participants", "array-contains", user.uid),
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const chats = snapshot.docs.map((doc) => doc.data());

      const unreadExists = chats.some((chat) => {
        const lastRead =
          user.uid === chat.ownerId
            ? chat.ownerLastReadAt
            : chat.requesterLastReadAt;

        return (
          chat.lastMessageSenderId !== user.uid &&
          (!lastRead || chat.updatedAt?.seconds > lastRead?.seconds)
        );
      });

      setHasUnreadChats(unreadExists);
    });

    return unsubscribe;
  }, [user?.uid]);

  useEffect(() => {
    document.body.style.overflow = showMenu ? "hidden" : "auto";
    return () => {
      document.body.style.overflow = "auto";
    };
  }, [showMenu]);

  return (
    <div>
      <div className="fixed inset-x-0 top-0 z-50">
        <div className="border-b border-primary-100/80 bg-white/95 shadow-sm backdrop-blur caret-transparent">
          <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4">
            <Link
              href="/"
              className="flex items-center gap-2 text-xl font-black tracking-tight text-primary-700 sm:text-2xl"
            >
              <span className="grid h-9 w-9 place-items-center rounded-lg bg-primary-600 text-sm font-black text-white shadow-sm">
                F
              </span>
              <span>FREEITEMS.LK</span>
            </Link>
            <div className="flex items-center gap-2 sm:gap-3">
              <div className="hidden items-center gap-1 rounded-full border border-gray-200 bg-gray-50 p-1 text-sm font-medium text-gray-600 md:flex">
                <Link
                  href="/"
                  className="flex items-center gap-2 rounded-full px-3 py-2 transition hover:bg-white hover:text-primary-700 hover:shadow-sm"
                >
                  <LayoutGrid className="h-4 w-4" />
                  <span>Categories</span>
                </Link>
                {!user ? (
                  <>
                    <Link
                      href="/login"
                      className="rounded-full px-3 py-2 transition hover:bg-white hover:text-primary-700 hover:shadow-sm"
                    >
                      Login
                    </Link>
                    <Link
                      href="/register"
                      className="rounded-full bg-white px-3 py-2 text-primary-700 shadow-sm transition hover:bg-primary-50"
                    >
                      Register
                    </Link>
                  </>
                ) : (
                  <>
                    {passedParam["page"] && (
                      <Link
                        href={
                          passedParam["page"] === "home" ? "/chats/all" : "/"
                        }
                      >
                        {passedParam["page"] == "home" && (
                          <div className="relative flex items-center gap-2 rounded-full px-3 py-2 hover:text-primary-700 hover:shadow-sm transition hover:bg-white">
                            <MessageCircle className="h-4 w-4" />
                            <span>Chats</span>
                            {hasUnreadChats && (
                              <span className="absolute right-1 top-1 h-2.5 w-2.5 rounded-full bg-red-500" />
                            )}
                          </div>
                        )}
                        {passedParam["page"] == "chats" && (
                          <div className="flex items-center gap-2 rounded-full px-3 py-2 hover:text-primary-700 hover:shadow-sm transition hover:bg-white">
                            <Home className="h-4 w-4" />
                            <span>Home</span>
                          </div>
                        )}
                      </Link>
                    )}
                    <Link
                      href="/post"
                      className="flex items-center gap-2 rounded-full bg-white px-3 py-2 text-primary-700 shadow-sm transition hover:bg-primary-50"
                    >
                      <PlusCircle className="h-4 w-4" />
                      <span>New Listing</span>
                    </Link>

                    <button
                      type="button"
                      className="flex items-center gap-2 rounded-full px-3 py-2 hover:text-primary-700 hover:shadow-sm transition hover:bg-white"
                      onClick={handleLogout}
                    >
                      <LogOut className="h-4 w-4" />
                      Logout
                    </button>
                  </>
                )}
              </div>
              {user && (
                <span className="hidden max-w-28 truncate text-sm font-semibold text-gray-700 sm:block">
                  {user.displayName?.split(" ")[0] || user.email?.split("@")[0]}
                </span>
              )}
              {user && (
                <Link
                  href="/dashboard"
                  aria-label="Dashboard"
                  className="hidden h-10 w-10 place-items-center rounded-full bg-primary-600 text-white shadow-sm transition hover:bg-primary-700 md:grid"
                >
                  <UserRound className="h-5 w-5" />
                </Link>
              )}
              <div className="flex gap-3">
                {passedParam["page"] !== "chats" && (
                  <Link
                    href={"/chats/all"}
                    className="relative grid h-10 w-10 cursor-pointer place-items-center rounded-full text-blue-500 shadow-sm transition hover:bg-primary-700 md:hidden"
                  >
                    <>
                      <MessageCircle className="" />
                      {hasUnreadChats && (
                        <span className="absolute right-2 top-2 h-2.5 w-2.5 rounded-full bg-red-500" />
                      )}
                    </>
                  </Link>
                )}
                <button
                  aria-label="Toggle menu"
                  aria-expanded={showMenu}
                  onClick={() => setShowMenu(!showMenu)}
                  className="grid h-10 w-10 cursor-pointer place-items-center rounded-full bg-primary-600 text-white shadow-sm transition hover:bg-primary-700 md:hidden"
                >
                  <Menu className="h-5 w-5" />
                </button>
              </div>
            </div>
          </div>
        </div>
        {showMenu && (
          <div
            className="md:hidden fixed inset-0 bg-black/40 z-40"
            onClick={() => setShowMenu(false)}
          />
        )}
        <div
          className={`fixed left-0 top-0 z-50 h-screen w-[82%] max-w-sm transform border-r border-primary-100 bg-white shadow-2xl transition-transform duration-300 md:hidden ${showMenu ? "translate-x-0" : "-translate-x-full"} `}
          aria-hidden={!showMenu}
        >
          <div className="mx-5 mt-5 flex items-center justify-between text-2xl font-bold text-primary-600">
            <Link href="/" onClick={() => setShowMenu(false)}>
              FREEITEMS.LK
            </Link>
            <button
              aria-label="Close menu"
              className="grid h-10 w-10 cursor-pointer place-items-center rounded-full border border-gray-200 text-gray-600"
              onClick={() => setShowMenu(!showMenu)}
            >
              <X className="h-5 w-5" />
            </button>
          </div>
          <div className="mt-5 flex flex-col text-base font-medium text-text">
            {!user ? (
              <>
                <Link
                  href="/login"
                  className="border-b border-gray-100 px-5 py-4 transition hover:bg-primary-50 hover:text-primary-700"
                  onClick={() => setShowMenu(false)}
                >
                  Login
                </Link>
                <Link
                  href="/register"
                  className="border-b border-gray-100 px-5 py-4 transition hover:bg-primary-50 hover:text-primary-700"
                  onClick={() => setShowMenu(false)}
                >
                  Register
                </Link>
              </>
            ) : (
              <>
                <Link
                  href="/"
                  className="border-b border-gray-100 px-5 py-4 transition hover:bg-primary-50 hover:text-primary-700"
                  onClick={() => setShowMenu(false)}
                >
                  Home
                </Link>
                <Link
                  href="/dashboard"
                  className="border-b border-gray-100 px-5 py-4 transition hover:bg-primary-50 hover:text-primary-700"
                  onClick={() => setShowMenu(false)}
                >
                  Dashboard
                </Link>
                <Link
                  href="/post"
                  className="border-b border-gray-100 px-5 py-4 transition hover:bg-primary-50 hover:text-primary-700"
                  onClick={() => setShowMenu(false)}
                >
                  Create a New Listing
                </Link>
                <button
                  type="button"
                  className="border-b border-gray-100 px-5 py-4 text-left transition hover:bg-primary-50 hover:text-primary-700"
                  onClick={handleLogout}
                >
                  Logout
                </button>
              </>
            )}
          </div>
        </div>
      </div>
      <div className="pt-16"></div>
    </div>
  );
}
