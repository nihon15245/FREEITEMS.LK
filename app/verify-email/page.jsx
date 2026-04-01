"use client";
import { useAuth } from "@/context/AuthContext";
import { sendEmailVerification } from "firebase/auth";
import Link from "next/link";
import { useRouter } from "next/navigation";
import React, { use, useEffect, useState } from "react";

export default function VerifyEmail() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [error, setError] = useState("");
  const [succes, setSucces] = useState("");
  const [isLoadind, setisLoading] = useState(false);

  useEffect(() => {
    if (!loading) {
      if (!user) {
        router.push("/login");
      } else {
        console.log(user);

        if (user.emailVerified) {
          router.push("/");
        }
      }
    }
  }, [user, loading, router]);

  const handleCheckVerification = async () => {
    setError("");
    if (!user) {
      router.push("/login");
      return;
    }
    setisLoading(true);
    await user.reload();

    if (user.emailVerified) {
      router.push("/");
    } else {
      setError("Email not verified yet. Please try again.");
    }

    setisLoading(false);
  };

  const handleResend = async () => {
    setError("");
    setSucces("");
    if (!user) {
      router.push("/login");
      return;
    }
    try {
      await sendEmailVerification(user);
      setSucces("Verification email sent.");
    } catch (err) {
      setError("Something went wrong. Please try again.");
    }
  };

  return (
    <div className="bg-gray-200 w-full min-h-screen flex pt-3 sm:pt-0 sm:items-center justify-center">
      <div className="w-full max-w-lg">
        <h1 className="bg-white text-3xl font-bold py-5 px-6 text-emerald-600 rounded-t-xl">
          <Link href="/">FREEITEMS.LK</Link>
          <div className="border-b-2 border-gray-200 pt-2"></div>
        </h1>
        <div className="bg-white px-6 rounded-b-xl w-full pb-10">
          <div className="bg-emerald-100 p-5 text-center text-gray-600">
            <p className="text-xl">THANKS FOR SIGNING UP!</p>
            <p className="text-sm">Verify your email address.</p>
          </div>
          <p className="py-5 text-sm text-gray-500">
            You are almost ready to explore the FREEITEMS.LK - Please verify
            your account from the email we sent. Please check your inbox and
            spam folders. Click the verify button to proceed.
          </p>

          <button
            className="mb-3 text-blue-400 w-full text-right underline cursor-pointer"
            onClick={handleResend}
          >
            Send verification email again.
          </button>
          {error && <p className="text-red-500 text-sm text-center">{error}</p>}
          {succes && (
            <p className="text-green-700 text-sm text-center">{succes}</p>
          )}
          <button
            className="bg-emerald-600 w-full px-5 py-3 text-white rounded-sm cursor-pointer hover:bg-emerald-700"
            onClick={handleCheckVerification}
          >
            {isLoadind ? "Checking..." : "Already verified?"}
          </button>
        </div>
      </div>
    </div>
  );
}
