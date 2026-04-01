"use client";
import { useAuth } from "@/context/AuthContext";
import Link from "next/link";
import { useRouter } from "next/navigation";
import React, { useState, useEffect } from "react";

export default function Register() {
  const { user, loading, register, googleLogin } = useAuth();
  const router = useRouter();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!loading) {
      if (user) {
        router.push("/");
      }
    }
  }, [user, loading, router]);

  // password rule
  const passwordRule = {
    minLength: password.length >= 8,
    hasUppercase: /[A-Z]/.test(password),
    hasNumber: /[0-9]/.test(password),
    hasSpecial: /[!@#$%^&*(),.?":{}|<>_\-\\[\]\\\/`~+=;]/.test(password),
  };

  // handle the password validation
  const validatePassword = function () {
    if (!passwordRule.minLength) {
      return "Password must be at least 8 characters long.";
    }
    if (!passwordRule.hasUppercase) {
      return "Password must contain at least one uppercase letter.";
    }
    if (!passwordRule.hasNumber) {
      return "Password must contain at least one number.";
    }
    if (!passwordRule.hasSpecial) {
      return "Password must have one special character.";
    }
    return null;
  };

  // handle register
  const handleRegister = async (e) => {
    e.preventDefault();
    setError("");
    const trimmedEmail = email.trim().toLowerCase();

    // check for values
    if (!trimmedEmail || !password || !confirmPassword) {
      setError("Missing input flields.");
      return;
    }

    const passwordErrors = validatePassword();
    if (passwordErrors) {
      setError(passwordErrors);
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords not matched.");
      return;
    }

    try {
      setIsSubmitted(true);
      await register(trimmedEmail, password, name);
    } catch (err) {
      switch (err.code) {
        case "auth/email-already-in-use":
          setError("Email already in use.");
          break;
        case "auth/invalid-email":
          setError("Invalid email.");
          break;
        case "auth/weak-password":
          setError("Weak password.");
          break;
        default:
          setError("Something went wrong. Please try again.");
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
      console.log(err.message);
      setError("Something went wrong. Please try again.");
    } finally {
      setIsSubmitted(false);
    }
  };

  return (
    <div className="bg-gray-200 w-full min-h-screen flex sm:items-center justify-center px-4">
      <div className="w-full max-w-lg">
        <h2 className="bg-white py-3 px-8 rounded-t-xl text-emerald-500 text-3xl font-bold">
          <Link href="/">FREEITEMS.LK</Link>
        </h2>
        <form className="px-8 pb-6 pt-4 bg-white rounded-b-xl text-black">
          <div className="space-y-4">
            <div>
              <h2 className="text-2xl text-center font-bold">Create Account</h2>
              <p className="text-gray-600 text-center">
                Join our free sharing community.
              </p>
            </div>
            <label htmlFor="name">Name</label>
            <input
              type="text"
              id="name"
              name="name"
              required
              autoComplete="name"
              className="block border-gray-200 border-2 w-full p-1.5 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 disabled:opacity-70"
              placeholder="Alice Cooper"
              disabled={isSubmitted}
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
            <label htmlFor="email">Email</label>
            <input
              type="email"
              id="email"
              name="email"
              required
              autoComplete="email"
              className="block border-gray-200 border-2 w-full p-1.5 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 disabled:opacity-70"
              placeholder="someone@gmail.com"
              disabled={isSubmitted}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <label htmlFor="password">Password</label>
            <input
              type="password"
              id="password"
              name="password"
              required
              autoComplete="new-password"
              className="block border-gray-200 border-2 w-full p-1.5 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 disabled:opacity-70"
              placeholder="******"
              disabled={isSubmitted}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />

            {password && (
              <div className="small mt-2">
                <p
                  className={
                    passwordRule.minLength ? "text-green-500" : "text-red-500"
                  }
                >
                  {passwordRule.minLength ? "✓" : "✗"} Minimum 8 characters
                </p>
                <p
                  className={
                    passwordRule.hasUppercase
                      ? "text-green-500"
                      : "text-red-500"
                  }
                >
                  {passwordRule.hasUppercase ? "✓" : "✗"} At least one uppercase
                  letter
                </p>
                <p
                  className={
                    passwordRule.hasNumber ? "text-green-500" : "text-red-500"
                  }
                >
                  {passwordRule.hasNumber ? "✓" : "✗"} At least one number
                </p>
                <p
                  className={
                    passwordRule.hasSpecial ? "text-green-500" : "text-red-500"
                  }
                >
                  {passwordRule.hasSpecial ? "✓" : "✗"} At least one special
                  character
                </p>
              </div>
            )}

            <label htmlFor="confirmPassword">Confirm Password</label>
            <input
              type="password"
              id="confirmPassword"
              name="confirmPassword"
              required
              autoComplete="new-password"
              className="block border-gray-200 border-2 w-full p-1.5 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 disabled:opacity-70"
              placeholder="******"
              disabled={isSubmitted}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
            />
            {error && (
              <p className="text-red-500 text-sm text-center">{error}</p>
            )}
            <button
              type="submit"
              className="w-full py-3 text-white bg-emerald-600 rounded-xl block cursor-pointer hover:bg-emerald-700 transition disabled:opacity-70"
              disabled={isSubmitted}
              onClick={handleRegister}
            >
              {isSubmitted ? "Submiting the data..." : "Register"}
            </button>
            <p className="text-sm text-center my-4">Or continue with</p>
            <button
              type="button"
              className="w-full py-3 text-black border-2 bg-white rounded-xl block cursor-pointer hover:bg-gray-50 transition disabled:opacity-70"
              disabled={isSubmitted}
              onClick={handleGoogleSignin}
            >
              Sign up with Google
            </button>
          </div>
          <p className="text-center mt-3 text-sm">
            Already have an account?{" "}
            <Link href="/login" className="text-blue-500 underline">
              Login
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
}
