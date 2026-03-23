"use client";

import Link from "next/link";
import Navbar from "@/components/Navbar";
import { modules } from "@/lib/data";
import {
  CheckCircle2,
  Clock,
  PlayCircle,
  Award,
  BookOpen,
  ClipboardList,
  Users,
  Shield,
  ChevronRight,
} from "lucide-react";

const iconMap: Record<string, React.ReactNode> = {
  clipboard: <ClipboardList size={28} />,
  users: <Users size={28} />,
  shield: <Shield size={28} />,
};

const statusColors: Record<string, { bg: string; text: string; label: string }> = {
  completed: { bg: "bg-emerald-100", text: "text-emerald-700", label: "Completed" },
  "in-progress": { bg: "bg-blue-100", text: "text-blue-700", label: "In Progress" },
  locked: { bg: "bg-gray-100", text: "text-gray-500", label: "Not Started" },
};

export default function DashboardPage() {
  const completedCount = modules.filter((m) => m.status === "completed").length;
  const totalModules = modules.length;
  const overallProgress = Math.round((completedCount / totalModules) * 100);
  const allComplete = completedCount === totalModules;

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Welcome banner */}
        <div className="relative rounded-2xl overflow-hidden mb-8 p-8 text-white"
          style={{ background: "linear-gradient(135deg, #2d3940 0%, #2ea3f2 60%, #974df3 100%)" }}>
          <div className="absolute inset-0 opacity-5">
            <div className="absolute top-0 right-0 w-96 h-96 rounded-full bg-white" style={{ transform: "translate(30%, -30%)" }}></div>
          </div>
          <div className="relative z-10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <p className="text-blue-200 text-sm font-medium mb-1">Welcome back 👋</p>
              <h1 className="text-3xl font-bold mb-2">Sarah Johnson</h1>
              <p className="text-blue-100">Case Manager · Indiana Professional Management Group</p>
            </div>
            <div className="flex items-center gap-4">
              <div className="bg-white bg-opacity-10 rounded-2xl p-5 text-center backdrop-blur-sm border border-white border-opacity-20">
                <div className="text-4xl font-bold">{overallProgress}%</div>
                <div className="text-blue-200 text-sm mt-1">Overall Progress</div>
              </div>
            </div>
          </div>

          {/* Progress bar */}
          <div className="relative z-10 mt-6">
            <div className="flex justify-between text-sm text-blue-200 mb-2">
              <span>{completedCount} of {totalModules} modules complete</span>
              <span>{overallProgress}%</span>
            </div>
            <div className="h-2.5 bg-white bg-opacity-20 rounded-full overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-700"
                style={{ width: `${overallProgress}%`, background: "linear-gradient(90deg, #2ea3f2, #974df3)" }}
              ></div>
            </div>
          </div>
        </div>

        {/* Stats row */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
          {[
            { label: "Modules Completed", value: `${completedCount}/${totalModules}`, icon: <BookOpen size={20} />, color: "#2ea3f2" },
            { label: "Hours Learned", value: "1.7 hrs", icon: <Clock size={20} />, color: "#974df3" },
            { label: "Current Streak", value: "5 days", icon: <CheckCircle2 size={20} />, color: "#10b981" },
            { label: "Certificate", value: allComplete ? "Ready" : "Pending", icon: <Award size={20} />, color: allComplete ? "#f59e0b" : "#9ca3af" },
          ].map((stat) => (
            <div key={stat.label} className="bg-white rounded-xl p-4 border border-gray-100 shadow-sm">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg" style={{ background: `${stat.color}15`, color: stat.color }}>
                  {stat.icon}
                </div>
                <div>
                  <div className="text-xl font-bold text-gray-900">{stat.value}</div>
                  <div className="text-xs text-gray-500">{stat.label}</div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Course modules */}
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold text-gray-900">Training Modules</h2>
          {allComplete && (
            <Link
              href="/certificate/sarah-johnson"
              className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold text-white shadow-md hover:opacity-90 transition-opacity"
              style={{ background: "linear-gradient(135deg, #f59e0b, #f97316)" }}
            >
              <Award size={16} />
              View Certificate
            </Link>
          )}
          {!allComplete && (
            <button
              disabled
              className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold text-gray-400 bg-gray-100 cursor-not-allowed border border-gray-200"
            >
              <Award size={16} />
              View Certificate
            </button>
          )}
        </div>

        <div className="grid gap-4">
          {modules.map((mod, index) => {
            const status = statusColors[mod.status];
            return (
              <div key={mod.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow overflow-hidden group">
                <div className="flex items-center gap-0">
                  {/* Color stripe */}
                  <div className="w-1.5 self-stretch rounded-l-2xl" style={{
                    background: mod.status === "completed"
                      ? "#10b981"
                      : mod.status === "in-progress"
                      ? "linear-gradient(180deg, #2ea3f2, #974df3)"
                      : "#e5e7eb"
                  }}></div>

                  <div className="flex-1 flex flex-col sm:flex-row sm:items-center gap-4 p-5 pl-6">
                    {/* Icon */}
                    <div className="flex-shrink-0 w-14 h-14 rounded-xl flex items-center justify-center text-white shadow-md"
                      style={{ background: mod.status === "completed" ? "#10b981" : "linear-gradient(135deg, #2ea3f2, #974df3)" }}>
                      {iconMap[mod.icon]}
                    </div>

                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2 mb-1">
                        <span className="text-xs font-medium text-gray-400">Module {mod.id}</span>
                        <span className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${status.bg} ${status.text}`}>
                          {mod.status === "completed" && "✓ "}
                          {status.label}
                        </span>
                      </div>
                      <h3 className="font-bold text-gray-900 text-lg leading-tight mb-1">{mod.title}</h3>
                      <p className="text-sm text-gray-500 line-clamp-2">{mod.description}</p>
                      <div className="flex items-center gap-4 mt-2 text-xs text-gray-400">
                        <span className="flex items-center gap-1"><Clock size={12} />{mod.duration}</span>
                        <span>{mod.sections.length} sections</span>
                      </div>
                    </div>

                    {/* Progress & CTA */}
                    <div className="flex-shrink-0 flex flex-col items-end gap-3 min-w-[140px]">
                      {mod.status !== "completed" && (
                        <div className="w-full">
                          <div className="flex justify-between text-xs text-gray-500 mb-1">
                            <span>Progress</span>
                            <span>{mod.progress}%</span>
                          </div>
                          <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden w-full">
                            <div className="h-full rounded-full" style={{ width: `${mod.progress}%`, background: "linear-gradient(90deg, #2ea3f2, #974df3)" }}></div>
                          </div>
                        </div>
                      )}
                      {mod.status === "completed" && (
                        <div className="flex items-center gap-1 text-emerald-600 text-sm font-medium">
                          <CheckCircle2 size={16} />
                          Complete
                        </div>
                      )}
                      <Link
                        href={`/module/${mod.id}`}
                        className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold text-white transition-all hover:opacity-90 shadow-sm"
                        style={{ background: mod.status === "completed" ? "#6b7280" : "linear-gradient(135deg, #2ea3f2, #974df3)" }}
                      >
                        {mod.status === "completed" ? (
                          <><BookOpen size={14} />Review</>
                        ) : mod.status === "in-progress" ? (
                          <><PlayCircle size={14} />Continue</>
                        ) : (
                          <><PlayCircle size={14} />Start</>
                        )}
                        <ChevronRight size={14} />
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Bottom note */}
        <div className="mt-6 p-4 rounded-xl bg-blue-50 border border-blue-100 flex items-start gap-3">
          <div className="text-blue-500 mt-0.5"><BookOpen size={16} /></div>
          <div>
            <p className="text-sm font-medium text-blue-800">Keep going, Sarah!</p>
            <p className="text-sm text-blue-600 mt-0.5">You&apos;re 67% through your required training. Complete Module 3 to earn your certificate of completion.</p>
          </div>
        </div>
      </main>
    </div>
  );
}
