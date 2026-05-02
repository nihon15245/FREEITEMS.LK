"use client";
import { useAuth } from "@/context/AuthContext";
import { LayoutGrid, Menu, UserRound, X } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import React, { useEffect, useState } from "react";

export default function Navbar() {
  const [showMenu, setShowMenu] = useState(false);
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
    document.body.style.overflow = showMenu ? "hidden" : "auto";
  }, [showMenu]);

  return (
    <div className="">
      <div className="fixed w-full z-50">
        <div className="py-4 bg-white shadow-lg caret-transparent">
          <div className="flex justify-between max-w-7xl mx-auto px-4">
            <div className="text-2xl font-bold text-primary-600 mt-1">
              <Link href="/">FREEITEMS.LK</Link>
            </div>
            <div className="flex">
              <div className="mt-2 mx-5 flex">
                <Link href="/" className="flex">
                  <div className="hidden sm:block">Categories</div>
                  <LayoutGrid className="mx-2" />
                </Link>
                <div className="hidden md:flex">
                  {!user ? (
                    <>
                      <Link href="/login" className="mx-2">
                        Login
                      </Link>
                      <Link href="/login" className="mx-2">
                        Register
                      </Link>
                    </>
                  ) : (
                    <>
                      <Link href="/" className="mx-2">
                        Home
                      </Link>
                      <Link href="/post" className="mx-2">
                        New Listing
                      </Link>
                      <Link
                        href=""
                        type="button"
                        className="mx-2"
                        onClick={handleLogout}
                      >
                        Logout
                      </Link>
                    </>
                  )}
                </div>
              </div>
              {user && (
                <span className="font-semibold mt-2 mr-2">
                  {user.displayName?.split(" ")[0] || user.email?.split("@")[0]}
                </span>
              )}
              <Link
                href="/dashboard"
                className="bg-primary-600 p-2 rounded-full hidden md:block"
              >
                <UserRound color="white" />
              </Link>
              <button
                aria-label="Toggle menu"
                aria-expanded={showMenu}
                onClick={() => setShowMenu(!showMenu)}
                className="bg-primary-600 p-2 rounded-full cursor-pointer md:hidden"
              >
                <Menu color="white" />
              </button>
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
          className={`md:hidden fixed top-0 left-0 w-3/4 h-screen z-50 bg-gray-200 transform transition-transform duration-300 border border-blue-500 ${showMenu ? "translate-x-0" : "-translate-x-1000"} `}
          aria-hidden={!showMenu}
        >
          <div className="text-2xl font-bold text-primary-500 mt-5 mx-5 flex justify-between">
            <Link href="/">FREEITEMS.LK</Link>
            <button
              className="cursor-pointer"
              onClick={() => setShowMenu(!showMenu)}
            >
              <X size="35" />
            </button>
          </div>
          <div className="flex flex-col mt-3 text-lg text-text">
            {!user ? (
              <>
                <Link
                  href="/login"
                  className="border-b border-gray-400 py-4 px-5"
                  onClick={() => setShowMenu(false)}
                >
                  Login
                </Link>
                <Link
                  href="/register"
                  className="border-b border-gray-400 py-4 px-5"
                  onClick={() => setShowMenu(false)}
                >
                  Register
                </Link>
              </>
            ) : (
              <>
                <Link
                  href="/"
                  className="border-b border-gray-400 py-4 px-5"
                  onClick={() => setShowMenu(false)}
                >
                  Home
                </Link>
                <Link
                  href="/dashboard"
                  className="border-b border-gray-400 py-4 px-5"
                  onClick={() => setShowMenu(false)}
                >
                  Dashboard
                </Link>
                <Link
                  href="/post"
                  className="border-b border-gray-400 py-4 px-5"
                >
                  Create a New Listing
                </Link>
                <Link
                  href="/"
                  className="border-b border-gray-400 py-4 px-5"
                  onClick={handleLogout}
                >
                  Logout
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
      <div className="pt-20 bg-white"></div>
    </div>
  );
}
