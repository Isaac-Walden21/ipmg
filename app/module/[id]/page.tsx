"use client";

import { useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import Navbar from "@/components/Navbar";
import { modules } from "@/lib/data";
import {
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  Clock,
  Play,
  Lock,
  BookOpen,
  Award,
} from "lucide-react";

export default function ModulePage() {
  const params = useParams();
  const router = useRouter();
  const moduleId = parseInt(params.id as string);
  const mod = modules.find((m) => m.id === moduleId);
  const [activeSection, setActiveSection] = useState(0);
  const [marked, setMarked] = useState(false);

  if (!mod) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Module not found</h2>
          <Link href="/dashboard" className="text-blue-500 hover:underline">Back to Dashboard</Link>
        </div>
      </div>
    );
  }

  const prevModule = modules.find((m) => m.id === moduleId - 1);
  const nextModule = modules.find((m) => m.id === moduleId + 1);
  const completedSections = mod.sections.filter((s) => s.completed).length;
  const progress = Math.round((completedSections / mod.sections.length) * 100);
  const currentSection = mod.sections[activeSection];

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      {/* Breadcrumb */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex items-center gap-2 text-sm">
          <Link href="/dashboard" className="text-gray-500 hover:text-gray-700 flex items-center gap-1">
            <ChevronLeft size={14} /> Dashboard
          </Link>
          <span className="text-gray-300">/</span>
          <span className="font-medium text-gray-900">Module {mod.id}: {mod.title}</span>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid lg:grid-cols-3 gap-6">
          {/* Main content */}
          <div className="lg:col-span-2 space-y-5">
            {/* Video player */}
            <div className="bg-gray-900 rounded-2xl overflow-hidden shadow-xl aspect-video relative flex items-center justify-center"
              style={{ minHeight: "320px" }}>
              <div className="absolute inset-0 opacity-30"
                style={{ background: "linear-gradient(135deg, #2ea3f2, #974df3)" }}></div>
              <div className="relative z-10 text-center">
                <button className="w-20 h-20 rounded-full bg-white bg-opacity-20 flex items-center justify-center mb-4 mx-auto backdrop-blur-sm border border-white border-opacity-30 hover:bg-opacity-30 transition-all shadow-2xl">
                  <Play size={36} className="text-white ml-1" fill="white" />
                </button>
                <p className="text-white font-semibold text-lg">{currentSection.title}</p>
                <p className="text-blue-200 text-sm mt-1">{currentSection.duration}</p>
              </div>
              {/* Module badge */}
              <div className="absolute top-4 left-4 px-3 py-1 rounded-full bg-black bg-opacity-40 backdrop-blur-sm text-white text-xs font-medium">
                Module {mod.id} · Section {activeSection + 1}/{mod.sections.length}
              </div>
            </div>

            {/* Module info */}
            <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
              <div className="flex flex-wrap items-start justify-between gap-4 mb-4">
                <div>
                  <div className="text-sm text-gray-400 font-medium mb-1">Module {mod.id}</div>
                  <h1 className="text-2xl font-bold text-gray-900">{mod.title}</h1>
                </div>
                <div className="flex items-center gap-2">
                  <span className="flex items-center gap-1.5 text-sm text-gray-500 bg-gray-100 px-3 py-1.5 rounded-lg">
                    <Clock size={14} /> {mod.duration}
                  </span>
                  <span className="flex items-center gap-1.5 text-sm text-gray-500 bg-gray-100 px-3 py-1.5 rounded-lg">
                    <BookOpen size={14} /> {mod.sections.length} sections
                  </span>
                </div>
              </div>
              <p className="text-gray-600 leading-relaxed">{mod.description}</p>

              {/* Progress */}
              <div className="mt-5 pt-5 border-t border-gray-100">
                <div className="flex justify-between text-sm mb-2">
                  <span className="font-medium text-gray-700">Your Progress</span>
                  <span className="text-gray-500">{completedSections}/{mod.sections.length} sections · {progress}%</span>
                </div>
                <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                  <div className="h-full rounded-full transition-all duration-500" style={{ width: `${progress}%`, background: "linear-gradient(90deg, #2ea3f2, #974df3)" }}></div>
                </div>
              </div>
            </div>

            {/* Mark complete */}
            <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
              <h3 className="font-semibold text-gray-900 mb-3">Current Section</h3>
              <div className="flex items-center gap-3 p-4 rounded-xl bg-gray-50 border border-gray-200 mb-4">
                <div className="w-8 h-8 rounded-full flex items-center justify-center text-white text-sm font-bold"
                  style={{ background: "linear-gradient(135deg, #2ea3f2, #974df3)" }}>
                  {activeSection + 1}
                </div>
                <div className="flex-1">
                  <p className="font-medium text-gray-900">{currentSection.title}</p>
                  <p className="text-sm text-gray-500">{currentSection.duration}</p>
                </div>
                {currentSection.completed && (
                  <CheckCircle2 size={20} className="text-emerald-500" />
                )}
              </div>

              <div className="flex flex-col sm:flex-row gap-3">
                {!marked && !currentSection.completed ? (
                  <button
                    onClick={() => setMarked(true)}
                    className="flex-1 py-3 rounded-xl font-semibold text-white transition-all hover:opacity-90 shadow-md"
                    style={{ background: "linear-gradient(135deg, #2ea3f2, #974df3)" }}
                  >
                    ✓ Mark Section as Complete
                  </button>
                ) : (
                  <div className="flex-1 py-3 rounded-xl font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 flex items-center justify-center gap-2">
                    <CheckCircle2 size={18} />
                    Section Complete!
                  </div>
                )}
                {activeSection < mod.sections.length - 1 && (
                  <button
                    onClick={() => setActiveSection(activeSection + 1)}
                    className="flex items-center gap-2 px-5 py-3 rounded-xl font-semibold text-gray-700 bg-gray-100 hover:bg-gray-200 transition-colors"
                  >
                    Next Section <ChevronRight size={16} />
                  </button>
                )}
              </div>

              {marked && activeSection === mod.sections.length - 1 && (
                <div className="mt-4 p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-center">
                  <Award size={24} className="text-emerald-500 mx-auto mb-2" />
                  <p className="font-semibold text-emerald-800">Module Complete! 🎉</p>
                  <p className="text-sm text-emerald-600 mt-1">Great work. Head back to the dashboard to continue your training.</p>
                  <Link href="/dashboard" className="inline-block mt-3 px-4 py-2 rounded-lg text-sm font-medium text-white"
                    style={{ background: "linear-gradient(135deg, #2ea3f2, #974df3)" }}>
                    Back to Dashboard
                  </Link>
                </div>
              )}
            </div>

            {/* Navigation */}
            <div className="flex gap-4">
              {prevModule ? (
                <Link
                  href={`/module/${prevModule.id}`}
                  className="flex-1 flex items-center gap-2 px-4 py-3 rounded-xl border border-gray-200 bg-white hover:bg-gray-50 transition-colors text-sm font-medium text-gray-700"
                >
                  <ChevronLeft size={16} />
                  <div>
                    <div className="text-xs text-gray-400">Previous</div>
                    {prevModule.title}
                  </div>
                </Link>
              ) : <div className="flex-1"></div>}

              {nextModule ? (
                <Link
                  href={`/module/${nextModule.id}`}
                  className="flex-1 flex items-center justify-end gap-2 px-4 py-3 rounded-xl border border-gray-200 bg-white hover:bg-gray-50 transition-colors text-sm font-medium text-gray-700"
                >
                  <div className="text-right">
                    <div className="text-xs text-gray-400">Next</div>
                    {nextModule.title}
                  </div>
                  <ChevronRight size={16} />
                </Link>
              ) : (
                <Link
                  href="/dashboard"
                  className="flex-1 flex items-center justify-end gap-2 px-4 py-3 rounded-xl text-white text-sm font-medium hover:opacity-90 transition-opacity"
                  style={{ background: "linear-gradient(135deg, #2ea3f2, #974df3)" }}
                >
                  Back to Dashboard <ChevronRight size={16} />
                </Link>
              )}
            </div>
          </div>

          {/* Sidebar — section list */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden sticky top-24">
              <div className="p-5 border-b border-gray-100">
                <h3 className="font-bold text-gray-900">Module Contents</h3>
                <p className="text-sm text-gray-500 mt-0.5">{completedSections} of {mod.sections.length} sections complete</p>
              </div>
              <div className="divide-y divide-gray-50">
                {mod.sections.map((section, idx) => (
                  <button
                    key={section.id}
                    onClick={() => setActiveSection(idx)}
                    className={`w-full flex items-center gap-3 p-4 text-left transition-colors hover:bg-gray-50 ${activeSection === idx ? "bg-blue-50" : ""}`}
                  >
                    <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold ${
                      section.completed
                        ? "bg-emerald-100 text-emerald-600"
                        : activeSection === idx
                        ? "text-white"
                        : "bg-gray-100 text-gray-500"
                    }`}
                      style={activeSection === idx && !section.completed ? { background: "linear-gradient(135deg, #2ea3f2, #974df3)" } : {}}>
                      {section.completed ? <CheckCircle2 size={16} /> : idx + 1}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className={`text-sm font-medium truncate ${activeSection === idx ? "text-blue-700" : "text-gray-700"}`}>
                        {section.title}
                      </p>
                      <p className="text-xs text-gray-400">{section.duration}</p>
                    </div>
                    {!section.completed && idx > completedSections && (
                      <Lock size={12} className="text-gray-300 flex-shrink-0" />
                    )}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
