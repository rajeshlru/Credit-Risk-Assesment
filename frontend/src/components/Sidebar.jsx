import { useState } from "react";
import { HomeIcon, PlusIcon, UploadIcon, ClockIcon, DiamondIcon } from "./UI";

export default function Sidebar({
  page,
  setPage,
  historyCount,
  apiOnline,
  collapsed,
  onToggleCollapse,
}) {
  const [hovered, setHovered] = useState(false);
  const isExpanded = !collapsed || hovered;

  const navItems = [
    { id: "overview", label: "Overview", icon: HomeIcon },
    { id: "assess", label: "New Assessment", icon: PlusIcon },
    { id: "batch", label: "Batch Scoring", icon: UploadIcon },
    { id: "history", label: "History", icon: ClockIcon, badge: historyCount },
    { id: "how", label: "How It Works", icon: DiamondIcon },
  ];

  return (
    <aside
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className={`w-full ${
        isExpanded ? "md:w-64" : "md:w-20"
      } bg-white border-b md:border-b-0 md:border-r border-zinc-200/80 flex flex-col justify-between shrink-0 transition-all duration-300`}
    >
      <div className="p-4">
        <div
          className={`flex items-center ${
            isExpanded ? "justify-between" : "md:justify-center"
          } gap-2 px-1 mb-6`}
        >
          {isExpanded && (
            <div className="flex items-center gap-2.5 overflow-hidden">
              <div className="h-8 w-8 rounded-lg bg-zinc-900 flex items-center justify-center text-white font-bold text-xs shrink-0">
                CR
              </div>
              <div className="truncate">
                <p className="text-sm font-semibold text-zinc-900 leading-tight">
                  Credit Risk
                </p>
                <p className="text-[11px] text-zinc-500">Underwriting Portal</p>
              </div>
            </div>
          )}

          <button
            type="button"
            onClick={onToggleCollapse}
            title={collapsed ? "Pin sidebar open" : "Collapse sidebar"}
            className="hidden md:flex h-8 w-8 items-center justify-center rounded-lg text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900 transition cursor-pointer shrink-0"
          >
            <svg
              className="w-5 h-5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth="1.8"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M4 6h16M4 12h16M4 18h16"
              />
            </svg>
          </button>
        </div>

        <nav className="flex md:flex-col gap-1 overflow-x-auto">
          {navItems.map((item) => {
            const active = page === item.id;
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setPage(item.id)}
                className={`relative flex items-center ${
                  isExpanded
                    ? "justify-between px-3.5"
                    : "md:justify-center md:px-0 px-3.5"
                } gap-3 py-2.5 rounded-xl text-sm font-medium transition-all whitespace-nowrap cursor-pointer ${
                  active
                    ? "bg-zinc-100 text-zinc-900 font-semibold"
                    : "text-zinc-500 hover:bg-zinc-50 hover:text-zinc-900"
                }`}
              >
                <span className="flex items-center gap-3">
                  <Icon
                    className={`w-4 h-4 shrink-0 ${
                      active ? "text-blue-600" : "text-zinc-400"
                    }`}
                  />
                  {isExpanded && <span>{item.label}</span>}
                </span>

                {isExpanded && item.badge > 0 && (
                  <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-zinc-200/70 text-zinc-700">
                    {item.badge}
                  </span>
                )}

                {active && (
                  <span className="hidden md:block absolute right-1 top-2 bottom-2 w-1 rounded-full bg-blue-600" />
                )}
              </button>
            );
          })}
        </nav>
      </div>

      <div className="hidden md:block p-4 border-t border-zinc-100">
        {!isExpanded ? (
          <div
            title={apiOnline ? "API Connected" : "API Offline"}
            className="flex justify-center py-1"
          ></div>
        ) : (
          <div></div>
        )}
      </div>
    </aside>
  );
}
