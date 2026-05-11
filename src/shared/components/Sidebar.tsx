"use client";

import { useState } from "react";
import { logout } from "@/modules/auth/actions/logout";
import { Avatar } from "./Avatar";

interface SidebarProps {
  user: { id: string; name: string; email: string };
}

const NAV_ITEMS = [
  {
    label: "Board",
    href: "/",
    icon: (
      <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={1.5}
          d="M9 17V7m0 10a2 2 0 01-2 2H5a2 2 0 01-2-2V7a2 2 0 012-2h2a2 2 0 012 2m0 10a2 2 0 002 2h2a2 2 0 002-2M9 7a2 2 0 012-2h2a2 2 0 012 2m0 10V7m0 10a2 2 0 002 2h2a2 2 0 002-2V7a2 2 0 00-2-2h-2a2 2 0 00-2 2"
        />
      </svg>
    ),
  },
];

export function Sidebar({ user }: SidebarProps) {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <>
      {/* Mobile overlay trigger (hamburger) */}
      <button
        className="fixed top-4 left-4 z-30 flex h-9 w-9 items-center justify-center rounded-lg bg-white shadow-md border border-gray-200 lg:hidden"
        onClick={() => setCollapsed((c) => !c)}
        aria-label="Toggle sidebar"
      >
        <svg className="h-5 w-5 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
        </svg>
      </button>

      {/* Sidebar panel */}
      <aside
        className={[
          "fixed inset-y-0 left-0 z-20 flex flex-col bg-white border-r border-gray-100 transition-all duration-200",
          collapsed ? "w-16" : "w-60",
          "lg:relative lg:flex",
        ].join(" ")}
      >
        {/* Logo */}
        <div className="flex h-16 items-center gap-2 px-4 border-b border-gray-100">
          <div className="h-7 w-7 rounded-lg bg-violet-600 flex items-center justify-center text-white text-xs font-bold">
            M
          </div>
          {!collapsed && (
            <span className="font-semibold text-gray-900">MiniTask</span>
          )}
        </div>

        {/* Nav */}
        <nav className="flex-1 px-2 py-4">
          {NAV_ITEMS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-violet-700 bg-violet-50 transition-colors"
            >
              {item.icon}
              {!collapsed && <span>{item.label}</span>}
            </a>
          ))}
        </nav>

        {/* User + Logout */}
        <div className="border-t border-gray-100 p-3">
          <div className="flex items-center gap-2 rounded-lg p-2">
            <Avatar name={user.name} size="sm" />
            {!collapsed && (
              <div className="flex-1 min-w-0">
                <p className="truncate text-xs font-medium text-gray-900">
                  {user.name}
                </p>
                <p className="truncate text-xs text-gray-500">{user.email}</p>
              </div>
            )}
          </div>
          <form action={logout} className="mt-1">
            <button
              type="submit"
              className={[
                "flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs text-gray-500 hover:bg-gray-50 hover:text-red-500 transition-colors",
                collapsed ? "justify-center" : "",
              ].join(" ")}
            >
              <svg className="h-4 w-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.5}
                  d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
                />
              </svg>
              {!collapsed && <span>Sign out</span>}
            </button>
          </form>
        </div>
      </aside>
    </>
  );
}
