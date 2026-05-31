"use client";
import Link from "next/link";
import React, { useState } from "react";

export default function Auth() {
  const [error, setError] = useState("");
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [phone, setPhone] = useState("");
  const [step, setStep] = useState("phone");
  const [otp, setOtp] = useState("");
  return (
    <div className="relative flex min-h-screen w-full items-start justify-center overflow-hidden bg-primary-50 px-4 py-8 text-text sm:items-center sm:py-12">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_18%,rgba(26,127,255,0.20),transparent_30rem),radial-gradient(circle_at_82%_72%,rgba(34,197,94,0.15),transparent_26rem)]" />
      <div className="absolute -left-20 top-24 h-52 w-52 rounded-full border border-white/70 bg-white/35 blur-sm" />
      <div className="absolute -right-20 bottom-12 h-64 w-64 rounded-full border border-primary-200/70 bg-white/30 blur-sm" />

      <div className="relative w-full max-w-md">
        <div className="mb-5 text-center">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-full border border-white/80 bg-white/85 px-4 py-2 text-sm font-black tracking-wide text-primary-700 shadow-sm backdrop-blur transition hover:-translate-y-0.5 hover:bg-white hover:shadow-md"
          >
            <span className="grid h-8 w-8 place-items-center rounded-full bg-primary-600 text-white shadow-sm">
              F
            </span>
            FREEITEMS.LK
          </Link>
        </div>

        <form className="relative overflow-hidden rounded-4xl border border-white/80 bg-white/90 p-6 text-text shadow-[0_24px_80px_rgba(15,23,42,0.13)] backdrop-blur sm:p-8">
          <div className="pointer-events-none absolute inset-x-8 top-0 h-1 rounded-full bg-linear-to-r from-primary-400 via-accent to-primary-600" />

          <div className="mb-8 text-center">
            <span className="mb-4 inline-flex rounded-full bg-primary-50 px-3 py-1 text-xs font-bold uppercase tracking-[0.22em] text-primary-700">
              Secure Login
            </span>
            <h2 className="text-3xl font-black tracking-tight text-text">
              Welcome Back
            </h2>
            <p className="mt-2 text-sm leading-6 text-text-muted">
              Sign in using your phone number.
            </p>
          </div>

          {step === "phone" ? (
            <>
              <div className="space-y-2">
                <label htmlFor="" className="text-sm font-bold text-gray-700">
                  Mobile number
                </label>
                <input
                  type="text"
                  placeholder="0712345678"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="h-14 w-full rounded-2xl border border-primary-100 bg-primary-50/50 px-4 text-base font-semibold tracking-wide text-text outline-none transition placeholder:text-gray-400 focus:border-primary-500 focus:bg-white focus:ring-4 focus:ring-primary-100"
                />
                <p className="text-sm leading-6 text-text-muted">
                  we will send a verfication code to your number.
                </p>
              </div>
              <button
                className="mt-5 w-full cursor-pointer rounded-2xl bg-primary-600 px-5 py-3.5 text-base font-bold text-white shadow-lg shadow-primary-500/25 transition hover:-translate-y-0.5 hover:bg-primary-700 hover:shadow-xl hover:shadow-primary-500/30 active:translate-y-0"
                type="button"
                onClick={() => setStep("otp")}
              >
                Send OTP
              </button>
            </>
          ) : (
            <>
              <div className="space-y-2">
                <label htmlFor="" className="text-sm font-bold text-gray-700">
                  Verification Code
                </label>
                <input
                  type="text"
                  className="h-14 w-full rounded-2xl border border-primary-100 bg-primary-50/50 px-4 text-center text-2xl font-black tracking-[0.45em] text-text outline-none transition placeholder:text-gray-400 focus:border-primary-500 focus:bg-white focus:ring-4 focus:ring-primary-100"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                />
              </div>
              <button
                className="mt-5 w-full cursor-pointer rounded-2xl bg-primary-600 px-5 py-3.5 text-base font-bold text-white shadow-lg shadow-primary-500/25 transition hover:-translate-y-0.5 hover:bg-primary-700 hover:shadow-xl hover:shadow-primary-500/30 active:translate-y-0"
                type="button"
              >
                verfy code
              </button>
            </>
          )}

          {error && (
            <p className="mt-4 rounded-2xl border border-danger/20 bg-danger/10 px-4 py-3 text-center text-sm font-semibold text-danger">
              {error}
            </p>
          )}
          <p className="mt-4 cursor-pointer text-center text-sm font-bold text-primary-700 transition hover:text-primary-900">
            change mobile number
          </p>
          <div id="recaptcha-container"></div>
          <div className="my-6 flex items-center gap-3 text-xs font-bold uppercase tracking-[0.18em] text-gray-400">
            <span className="h-px flex-1 bg-border" />
            <span>Or continue with</span>
            <span className="h-px flex-1 bg-border" />
          </div>
          <button
            type="button"
            className="mx-auto flex w-full cursor-pointer items-center justify-center gap-3 rounded-2xl border border-gray-200 bg-white px-5 py-3.5 text-base font-bold text-gray-800 shadow-sm transition hover:-translate-y-0.5 hover:border-primary-200 hover:bg-primary-50 hover:shadow-md active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-70"
          >
            <span className="grid h-6 w-6 place-items-center rounded-full border border-gray-200 bg-white text-sm font-black text-primary-600">
              G
            </span>
            {isSubmitted ? "Signing in..." : "Sign in with Google"}
          </button>
        </form>
      </div>
    </div>
  );
}
