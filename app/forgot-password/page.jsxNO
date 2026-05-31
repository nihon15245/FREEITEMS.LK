"use client";
import { useAuth } from "@/context/AuthContext";
import Link from "next/link";
import { useState } from "react";

export default function ForgotPassword() {
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const { resetPassword } = useAuth();

  const handleResetPassword = async () => {
    setError("");
    setMessage("");
    setIsSubmitted(true);
    if (!email) {
      setError("Please enter the email address.");
      setIsSubmitted(false);
      return;
    }
    try {
      await resetPassword(email);
      setMessage("Password reset email sent. Check your inbox.");
    } catch (err) {
      setError(err.message);
    } finally {
      setIsSubmitted(false);
    }
  };

  return (
    <div className="bg-gray-100 w-full min-h-screen flex pt-3 sm:pt-0 sm:items-center justify-center">
      <div className="w-full max-w-lg">
        <h2 className="bg-white py-3 px-8 rounded-t-xl text-primary-500 text-3xl font-bold">
          <Link href="/">FREEITEMS.LK</Link>
        </h2>
        <form
          className="px-8 pb-6 pt-1 bg-white rounded-b-xl text-black space-y-4"
          onSubmit={(e) => e.preventDefault()}
        >
          <div>
            <h2 className="text-2xl text-center font-bold">Reset Password</h2>
            <p className="text-gray-600 text-center">
              Enter the email address.
            </p>
          </div>
          <label htmlFor="email">Email</label>
          <input
            id="email"
            type="email"
            className=" block border-gray-200 border-2 w-full p-1.5 py-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 disabled:opacity-70 disabled:cursor-not-allowed"
            placeholder="someone@gmail.com"
            disabled={isSubmitted}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          {message && (
            <p className="text-green-500 text-sm text-center">{message}</p>
          )}
          {error && <p className="text-red-500 text-sm text-center">{error}</p>}
          <button
            type="button"
            className="w-full py-3 text-blue-50 mt-5 border-b-white bg-primary-600 rounded-xl mx-auto block hover:bg-primary-700 cursor-pointer disabled:opacity-70 disabled:cursor-not-allowed"
            disabled={isSubmitted}
            onClick={handleResetPassword}
          >
            {isSubmitted ? "Reseting..." : "Reset Password"}
          </button>
        </form>
      </div>
    </div>
  );
}
