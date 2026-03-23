"use client";

import { useParams, useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { employees } from "@/lib/data";
import { Award, Download, ArrowLeft, CheckCircle2, Star } from "lucide-react";

const fallbackEmployee = {
  name: "Sarah Johnson",
  completionDate: "March 22, 2026",
};

export default function CertificatePage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;

  // Try to find by numeric ID, otherwise treat as name slug
  const employee = employees.find((e) => e.id.toString() === id);
  const name = employee?.name ?? fallbackEmployee.name;
  const completionDate = employee?.lastActive
    ? new Date(employee.lastActive).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })
    : fallbackEmployee.completionDate;

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-100 to-blue-50 flex flex-col">
      {/* Top bar */}
      <div className="bg-white border-b border-gray-200 shadow-sm">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between">
          <button
            onClick={() => router.back()}
            className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-700 transition-colors"
          >
            <ArrowLeft size={16} /> Back
          </button>
          <div className="flex items-center gap-3">
            <button
              className="flex items-center gap-2 px-4 py-2 rounded-xl border border-gray-200 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
            >
              Share
            </button>
            <button
              className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold text-white hover:opacity-90 transition-opacity shadow-md"
              style={{ background: "linear-gradient(135deg, #2ea3f2, #974df3)" }}
            >
              <Download size={15} />
              Download PDF
            </button>
          </div>
        </div>
      </div>

      {/* Certificate */}
      <div className="flex-1 flex items-center justify-center p-6 sm:p-10">
        <div className="w-full max-w-3xl">
          {/* Certificate card */}
          <div className="bg-white rounded-3xl shadow-2xl overflow-hidden border border-gray-200">
            {/* Top gradient strip */}
            <div className="h-3" style={{ background: "linear-gradient(90deg, #2ea3f2, #974df3, #2ea3f2)" }}></div>

            <div className="p-10 sm:p-14 relative overflow-hidden">
              {/* Background watermark */}
              <div className="absolute inset-0 flex items-center justify-center opacity-3 pointer-events-none">
                <Award size={400} className="text-gray-900" />
              </div>

              {/* Corner decorations */}
              <div className="absolute top-6 left-6 w-16 h-16 border-t-2 border-l-2 rounded-tl-2xl opacity-20" style={{ borderColor: "#2ea3f2" }}></div>
              <div className="absolute top-6 right-6 w-16 h-16 border-t-2 border-r-2 rounded-tr-2xl opacity-20" style={{ borderColor: "#974df3" }}></div>
              <div className="absolute bottom-6 left-6 w-16 h-16 border-b-2 border-l-2 rounded-bl-2xl opacity-20" style={{ borderColor: "#974df3" }}></div>
              <div className="absolute bottom-6 right-6 w-16 h-16 border-b-2 border-r-2 rounded-br-2xl opacity-20" style={{ borderColor: "#2ea3f2" }}></div>

              <div className="relative z-10 text-center">
                {/* Logo */}
                <div className="flex justify-center mb-6">
                  <Image src="/ipmg-logo.png" alt="IPMG Logo" width={200} height={98} className="object-contain" />
                </div>

                {/* Stars */}
                <div className="flex justify-center gap-1 mb-5">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} size={18} fill="#f59e0b" className="text-amber-400" />
                  ))}
                </div>

                {/* Title */}
                <div className="mb-2">
                  <p className="text-sm font-semibold uppercase tracking-[0.3em] text-gray-400 mb-3">This is to certify that</p>
                  <div className="relative inline-block">
                    <h1 className="text-5xl sm:text-6xl font-bold mb-1" style={{
                      background: "linear-gradient(135deg, #2ea3f2, #974df3)",
                      WebkitBackgroundClip: "text",
                      WebkitTextFillColor: "transparent",
                    }}>
                      {name}
                    </h1>
                    <div className="h-0.5 w-full rounded-full mt-1" style={{ background: "linear-gradient(90deg, #2ea3f2, #974df3)" }}></div>
                  </div>
                </div>

                {/* Body text */}
                <div className="my-6 space-y-2">
                  <p className="text-xl text-gray-700 font-medium">has successfully completed the</p>
                  <p className="text-2xl sm:text-3xl font-bold text-gray-900">IPMG Employee Training Program</p>
                  <p className="text-gray-500 italic">Empowering &amp; Improving Lives Through Comprehensive Support</p>
                </div>

                {/* Modules completed */}
                <div className="flex flex-wrap justify-center gap-3 my-6">
                  {[
                    "Client Intake & Assessment",
                    "Case Management Best Practices",
                    "Documentation & Compliance",
                  ].map((module) => (
                    <div key={module} className="flex items-center gap-1.5 text-xs font-medium text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-full">
                      <CheckCircle2 size={12} />
                      {module}
                    </div>
                  ))}
                </div>

                {/* Date */}
                <p className="text-gray-500 text-sm mb-10">
                  Awarded on <strong className="text-gray-700">{completionDate}</strong>
                </p>

                {/* Signature lines */}
                <div className="flex flex-col sm:flex-row justify-around gap-8 pt-6 border-t border-dashed border-gray-200">
                  <div className="text-center">
                    <div className="font-bold text-gray-900 text-2xl mb-1" style={{ fontFamily: "cursive" }}>
                      Michael A. Harrison
                    </div>
                    <div className="h-px bg-gray-300 mb-2"></div>
                    <p className="text-xs text-gray-500 font-medium">Executive Director</p>
                    <p className="text-xs text-gray-400">Indiana Professional Management Group</p>
                  </div>
                  <div className="flex flex-col items-center justify-end">
                    <div className="w-16 h-16 rounded-full flex items-center justify-center border-4 border-amber-400 mb-2"
                      style={{ background: "linear-gradient(135deg, #f59e0b20, #f97316" + "20)" }}>
                      <Award size={24} className="text-amber-500" />
                    </div>
                    <p className="text-xs text-gray-400 font-medium">Official Seal</p>
                  </div>
                  <div className="text-center">
                    <div className="font-bold text-gray-900 text-2xl mb-1" style={{ fontFamily: "cursive" }}>
                      Jennifer L. Torres
                    </div>
                    <div className="h-px bg-gray-300 mb-2"></div>
                    <p className="text-xs text-gray-500 font-medium">Training Director</p>
                    <p className="text-xs text-gray-400">Indiana Professional Management Group</p>
                  </div>
                </div>

                {/* Certificate ID */}
                <div className="mt-6 text-center">
                  <p className="text-xs text-gray-300 font-mono">
                    Certificate ID: IPMG-2026-{String(id).toUpperCase().slice(0, 8).padEnd(8, "0")}-TRN
                  </p>
                </div>
              </div>
            </div>

            {/* Bottom gradient strip */}
            <div className="h-3" style={{ background: "linear-gradient(90deg, #974df3, #2ea3f2, #974df3)" }}></div>
          </div>

          {/* Back link */}
          <div className="text-center mt-6">
            <Link href="/dashboard" className="text-sm text-gray-500 hover:text-gray-700 underline">
              Return to Training Dashboard
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
