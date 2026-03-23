"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setTimeout(() => {
      router.push("/dashboard");
    }, 800);
  };

  return (
    <div className="min-h-screen flex" style={{ background: "linear-gradient(135deg, #2d3940 0%, #1a2530 100%)" }}>
      {/* Left Panel */}
      <div className="hidden lg:flex lg:w-1/2 flex-col justify-center items-center p-12 relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-20 left-20 w-64 h-64 rounded-full" style={{ background: "#2ea3f2", filter: "blur(80px)" }}></div>
          <div className="absolute bottom-20 right-20 w-80 h-80 rounded-full" style={{ background: "#974df3", filter: "blur(100px)" }}></div>
        </div>
        <div className="relative z-10 text-center max-w-md">
          <div className="bg-white rounded-2xl p-6 inline-block mb-8 shadow-2xl">
            <Image src="/ipmg-logo.png" alt="IPMG Logo" width={220} height={108} className="object-contain" />
          </div>
          <h1 className="text-3xl font-bold text-white mb-4">Indiana Professional Management Group</h1>
          <p className="text-blue-200 text-lg leading-relaxed">
            Empowering &amp; Improving Lives Through Comprehensive Support
          </p>
          <div className="mt-10 grid grid-cols-3 gap-6">
            {[
              { value: "200+", label: "Employees Trained" },
              { value: "95%", label: "Completion Rate" },
              { value: "12", label: "Training Modules" },
            ].map((stat) => (
              <div key={stat.label} className="text-center">
                <div className="text-2xl font-bold" style={{ color: "#2ea3f2" }}>{stat.value}</div>
                <div className="text-blue-300 text-sm mt-1">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right Panel */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 bg-gray-50">
        <div className="w-full max-w-md">
          <div className="lg:hidden flex justify-center mb-8">
            <div className="bg-white rounded-xl p-4 shadow-md">
              <Image src="/ipmg-logo.png" alt="IPMG Logo" width={160} height={78} className="object-contain" />
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-xl p-8 border border-gray-100">
            <div className="mb-8">
              <h2 className="text-2xl font-bold text-gray-900">Employee Training Portal</h2>
              <p className="text-gray-500 mt-2">Sign in to access your training dashboard</p>
            </div>

            <form onSubmit={handleLogin} className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Email Address</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@ipmg.org"
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-400 text-gray-900 bg-gray-50 transition-all"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Password</label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-400 text-gray-900 bg-gray-50 transition-all"
                />
                <div className="flex justify-end mt-1.5">
                  <a href="#" className="text-sm font-medium" style={{ color: "#2ea3f2" }}>Forgot password?</a>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 rounded-xl font-semibold text-white transition-all duration-200 flex items-center justify-center gap-2 shadow-lg hover:opacity-90"
                style={{ background: loading ? "#94c6f8" : "linear-gradient(135deg, #2ea3f2, #974df3)" }}
              >
                {loading ? (
                  <>
                    <svg className="animate-spin h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"></path>
                    </svg>
                    Signing in…
                  </>
                ) : "Sign In"}
              </button>
            </form>

            <div className="mt-6 p-4 rounded-xl bg-blue-50 border border-blue-100">
              <p className="text-xs font-semibold text-blue-700 mb-1">Demo Credentials</p>
              <p className="text-xs text-blue-600">Email: sarah.johnson@ipmg.org</p>
              <p className="text-xs text-blue-600">Password: any password</p>
            </div>
          </div>

          <p className="text-center text-xs text-gray-400 mt-6">
            © 2026 Indiana Professional Management Group. All rights reserved.
          </p>
        </div>
      </div>
    </div>
  );
}
