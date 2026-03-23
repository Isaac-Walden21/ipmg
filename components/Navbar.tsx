"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Bell, LogOut, Settings, ChevronDown } from "lucide-react";
import { useState } from "react";

export default function Navbar({ admin = false }: { admin?: boolean }) {
  const router = useRouter();
  const pathname = usePathname();
  const [showDropdown, setShowDropdown] = useState(false);

  return (
    <nav className="bg-white border-b border-gray-200 sticky top-0 z-50 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div className="flex items-center gap-3">
            <Link href={admin ? "/admin" : "/dashboard"}>
              <Image src="/ipmg-logo.png" alt="IPMG" width={120} height={59} className="object-contain" />
            </Link>
            <div className="hidden sm:block h-6 w-px bg-gray-200"></div>
            <span className="hidden sm:block text-sm font-medium text-gray-500">
              {admin ? "Admin Portal" : "Training Portal"}
            </span>
          </div>

          {/* Nav links */}
          {!admin && (
            <div className="hidden md:flex items-center gap-1">
              <Link
                href="/dashboard"
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  pathname === "/dashboard"
                    ? "text-white"
                    : "text-gray-600 hover:bg-gray-100"
                }`}
                style={pathname === "/dashboard" ? { background: "linear-gradient(135deg, #2ea3f2, #974df3)" } : {}}
              >
                Dashboard
              </Link>
              <Link
                href="/dashboard"
                className="px-4 py-2 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-100 transition-colors"
              >
                My Courses
              </Link>
              <Link
                href="/dashboard"
                className="px-4 py-2 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-100 transition-colors"
              >
                Progress
              </Link>
            </div>
          )}

          {/* Right side */}
          <div className="flex items-center gap-2">
            <button className="relative p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors">
              <Bell size={18} />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-red-500"></span>
            </button>
            {admin && (
              <Link
                href="/dashboard"
                className="hidden sm:flex items-center gap-2 px-3 py-2 text-sm font-medium text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
              >
                Employee View
              </Link>
            )}
            <div className="relative">
              <button
                onClick={() => setShowDropdown(!showDropdown)}
                className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-gray-100 transition-colors"
              >
                <div className="w-8 h-8 rounded-full flex items-center justify-center text-white text-sm font-bold"
                  style={{ background: "linear-gradient(135deg, #2ea3f2, #974df3)" }}>
                  {admin ? "A" : "S"}
                </div>
                <span className="hidden sm:block text-sm font-medium text-gray-700">
                  {admin ? "Admin" : "Sarah J."}
                </span>
                <ChevronDown size={14} className="text-gray-400" />
              </button>
              {showDropdown && (
                <div className="absolute right-0 mt-1 w-48 bg-white rounded-xl shadow-lg border border-gray-100 py-1 z-50">
                  <button className="w-full flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50">
                    <Settings size={14} />
                    Settings
                  </button>
                  <hr className="my-1 border-gray-100" />
                  <button
                    onClick={() => router.push("/")}
                    className="w-full flex items-center gap-2 px-4 py-2 text-sm text-red-500 hover:bg-red-50"
                  >
                    <LogOut size={14} />
                    Sign Out
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
}
