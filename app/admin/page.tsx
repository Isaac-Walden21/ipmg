"use client";

import Link from "next/link";
import Navbar from "@/components/Navbar";
import { employees } from "@/lib/data";
import { Users, TrendingUp, Award, CheckCircle2, Clock, BarChart3 } from "lucide-react";

export default function AdminPage() {
  const totalEmployees = employees.length;
  const avgCompletion = Math.round(employees.reduce((sum, e) => sum + e.progress, 0) / totalEmployees);
  const certCount = employees.filter((e) => e.hasCertificate).length;
  const activeThisWeek = employees.filter((e) => {
    const lastActive = new Date(e.lastActive);
    const sevenDaysAgo = new Date("2026-03-16");
    return lastActive >= sevenDaysAgo;
  }).length;

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar admin />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Training Administration</h1>
              <p className="text-gray-500 mt-1">Monitor employee training progress and compliance</p>
            </div>
            <div className="flex items-center gap-2">
              <span className="flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-full bg-green-100 text-green-700">
                <span className="w-1.5 h-1.5 rounded-full bg-green-500"></span>
                Live Dashboard
              </span>
              <button className="px-4 py-2 rounded-xl text-sm font-semibold text-white hover:opacity-90 transition-opacity shadow-sm"
                style={{ background: "linear-gradient(135deg, #2ea3f2, #974df3)" }}>
                Export Report
              </button>
            </div>
          </div>
        </div>

        {/* Stats cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {[
            {
              label: "Total Employees",
              value: totalEmployees,
              sub: "enrolled in training",
              icon: <Users size={22} />,
              color: "#2ea3f2",
            },
            {
              label: "Avg. Completion",
              value: `${avgCompletion}%`,
              sub: "across all employees",
              icon: <TrendingUp size={22} />,
              color: "#974df3",
            },
            {
              label: "Certificates Issued",
              value: certCount,
              sub: `of ${totalEmployees} employees`,
              icon: <Award size={22} />,
              color: "#f59e0b",
            },
            {
              label: "Active This Week",
              value: activeThisWeek,
              sub: "employees learning",
              icon: <BarChart3 size={22} />,
              color: "#10b981",
            },
          ].map((stat) => (
            <div key={stat.label} className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm">
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm font-medium text-gray-500">{stat.label}</span>
                <div className="p-2 rounded-xl" style={{ background: `${stat.color}15`, color: stat.color }}>
                  {stat.icon}
                </div>
              </div>
              <div className="text-3xl font-bold text-gray-900 mb-1">{stat.value}</div>
              <div className="text-xs text-gray-400">{stat.sub}</div>
            </div>
          ))}
        </div>

        {/* Progress overview bar */}
        <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm mb-6">
          <h3 className="font-semibold text-gray-900 mb-4">Team Completion Overview</h3>
          <div className="space-y-3">
            {[
              { label: "Module 1: Client Intake & Assessment", completed: 6, total: 6 },
              { label: "Module 2: Case Management Best Practices", completed: 4, total: 6 },
              { label: "Module 3: Documentation & Compliance", completed: 2, total: 6 },
            ].map((item) => {
              const pct = Math.round((item.completed / item.total) * 100);
              return (
                <div key={item.label}>
                  <div className="flex justify-between text-sm mb-1.5">
                    <span className="text-gray-700 font-medium">{item.label}</span>
                    <span className="text-gray-500">{item.completed}/{item.total} · {pct}%</span>
                  </div>
                  <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                    <div className="h-full rounded-full transition-all"
                      style={{ width: `${pct}%`, background: "linear-gradient(90deg, #2ea3f2, #974df3)" }}></div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Employee table */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="p-6 border-b border-gray-100 flex items-center justify-between">
            <h3 className="font-bold text-gray-900">Employee Progress</h3>
            <div className="flex items-center gap-2">
              <input
                type="text"
                placeholder="Search employees..."
                className="px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400 text-gray-700"
              />
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-100">
                  <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Employee</th>
                  <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Role</th>
                  <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Modules</th>
                  <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Progress</th>
                  <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Last Active</th>
                  <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Certificate</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {employees.map((emp) => (
                  <tr key={emp.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full flex items-center justify-center text-white text-sm font-bold flex-shrink-0"
                          style={{ background: "linear-gradient(135deg, #2ea3f2, #974df3)" }}>
                          {emp.name.split(" ").map((n) => n[0]).join("")}
                        </div>
                        <div>
                          <div className="font-medium text-gray-900 text-sm">{emp.name}</div>
                          <div className="text-xs text-gray-400">{emp.email}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-sm text-gray-600 bg-gray-100 px-2.5 py-1 rounded-lg">{emp.role}</span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-1">
                        {[1, 2, 3].map((i) => (
                          <div key={i} className={`w-6 h-6 rounded-full flex items-center justify-center text-xs ${
                            i <= emp.modulesCompleted
                              ? "bg-emerald-100 text-emerald-600"
                              : "bg-gray-100 text-gray-400"
                          }`}>
                            {i <= emp.modulesCompleted ? <CheckCircle2 size={12} /> : i}
                          </div>
                        ))}
                        <span className="ml-1 text-xs text-gray-500">{emp.modulesCompleted}/3</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2 min-w-[120px]">
                        <div className="flex-1 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                          <div className="h-full rounded-full" style={{
                            width: `${emp.progress}%`,
                            background: emp.progress === 100 ? "#10b981" : "linear-gradient(90deg, #2ea3f2, #974df3)"
                          }}></div>
                        </div>
                        <span className={`text-xs font-semibold ${emp.progress === 100 ? "text-emerald-600" : "text-gray-600"}`}>
                          {emp.progress}%
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-1.5 text-sm text-gray-500">
                        <Clock size={12} />
                        {new Date(emp.lastActive).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      {emp.hasCertificate ? (
                        <Link
                          href={`/certificate/${emp.id}`}
                          className="flex items-center gap-1.5 text-xs font-semibold text-amber-600 bg-amber-50 px-3 py-1.5 rounded-lg hover:bg-amber-100 transition-colors border border-amber-200"
                        >
                          <Award size={12} />
                          View
                        </Link>
                      ) : (
                        <span className="text-xs text-gray-400 bg-gray-50 px-3 py-1.5 rounded-lg border border-gray-200">
                          Pending
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="px-6 py-4 border-t border-gray-100 bg-gray-50 text-xs text-gray-400 flex items-center justify-between">
            <span>Showing {employees.length} employees</span>
            <span>Last updated: Mar 23, 2026</span>
          </div>
        </div>
      </main>
    </div>
  );
}
