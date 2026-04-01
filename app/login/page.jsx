"use client";
import { useAuth } from "@/context/AuthContext";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isSubmitted, setIsSubmitted] = useState(false);
  const router = useRouter();

  // get the functions from auth
  const { user, loading, login, googleLogin } = useAuth();

  useEffect(() => {
    if (!loading) {
      if (user) {
        router.push("/");
      }
    }
  }, [user, loading, router]);

  // handle login
  const handleLogin = async function (e) {
    e.preventDefault();
    setError("");
    const trimmedEmail = email?.trim().toLowerCase();

    // checks for empty fields
    if (!trimmedEmail || !password) {
      setError("Enter the Email and Password.");
      return;
    }

    try {
      setIsSubmitted(true);
      await login(trimmedEmail, password);
    } catch (err) {
      switch (err.code) {
        case "auth/invalid-email":
          setError("Enter a valid email.");
          break;
        case "auth/user-not-found":
        case "auth/wrong-password":
        case "auth/invalid-credential":
          setError("Invalid credentials.");
          break;
        case "auth/too-many-requests":
          setError("Too many requests. Please try again.");
          break;
        default:
          console.log(err.message);
          setError("Something went wrong. Please try again later.");
          break;
      }
    } finally {
      setIsSubmitted(false);
    }
  };

  // handle google sign in
  const handleGoogleSignin = async function () {
    setError("");
    setIsSubmitted(true);
    try {
      await googleLogin();
      router.push("/");
    } catch (err) {
      setError("Something went wrong. Please try again.");
    } finally {
      setIsSubmitted(false);
    }
  };

  return (
    <div className="bg-gray-100 w-full min-h-screen flex pt-3 sm:pt-0 sm:items-center justify-center">
      <div className="w-full max-w-lg">
        <h2 className="bg-white py-3 px-8 rounded-t-xl text-emerald-500 text-3xl font-bold">
          <Link href="/">FREEITEMS.LK</Link>
        </h2>
        <form
          className="px-8 pb-6 pt-1 bg-white rounded-b-xl text-black space-y-4"
          onSubmit={handleLogin}
        >
          <div>
            <h2 className="text-2xl text-center font-bold">Welcome Back</h2>
            <p className="text-gray-600 text-center">Log in to your account.</p>
          </div>
          <label htmlFor="email">Email</label>
          <input
            id="email"
            type="email"
            className=" block border-gray-200 border-2 w-full p-1.5 py-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 disabled:opacity-70 disabled:cursor-not-allowed"
            placeholder="someone@gmail.com"
            disabled={isSubmitted}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <label htmlFor="password">Password</label>
          <input
            type="password"
            id="password"
            className="block border-gray-200 border-2 w-full p-1.5 py-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 disabled:opacity-70 disabled:cursor-not-allowed"
            placeholder="******"
            disabled={isSubmitted}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          <Link
            href="/forgot-password"
            className="block text-right text-blue-500 text-sm"
          >
            Forgot Password?
          </Link>
          {error && <p className="text-red-500 text-sm text-center">{error}</p>}
          <button
            type="submit"
            className="w-full py-3 text-blue-50 mt-5 border-b-white bg-emerald-600 rounded-xl mx-auto block hover:bg-emerald-700 cursor-pointer disabled:opacity-70 disabled:cursor-not-allowed"
            disabled={isSubmitted}
          >
            {isSubmitted ? "Logging in..." : "Login"}
          </button>
          <p className="text-sm text-center">Or continue with</p>
          <button
            type="button"
            className="w-full py-3 text-black mt-5 border-2 bg-white rounded-xl mx-auto block cursor-pointer disabled:opacity-70 disabled:cursor-not-allowed"
            disabled={isSubmitted}
            onClick={handleGoogleSignin}
          >
            {isSubmitted ? "Signing in..." : "Sign in with Google"}
          </button>
          <p className="text-center mt-3 text-sm">
            Don&apos;t have an account?{" "}
            <Link href="/register" className="text-blue-500 underline">
              Register
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
}
