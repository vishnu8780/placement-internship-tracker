import { Link, useRouterState } from "@tanstack/react-router";
import {
  Bell,
  Briefcase,
  Building2,
  Calendar,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  Settings,
  Shield,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { useInternetIdentity } from "../../hooks/useInternetIdentity";
import { useUnreadNotificationCount } from "../../hooks/useQueries";

const BASE_NAV_ITEMS = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard },
  { to: "/applications", label: "Applications", icon: Briefcase },
  { to: "/companies", label: "Companies", icon: Building2 },
  { to: "/calendar", label: "Calendar", icon: Calendar },
  { to: "/settings", label: "Settings", icon: Settings },
];

export function Sidebar() {
  const { location } = useRouterState();
  const { isAdmin } = useAuth();
  const { data: unreadCount } = useUnreadNotificationCount();
  const { identity, clear } = useInternetIdentity();
  const unread = Number(unreadCount ?? 0n);

  const navItems = isAdmin
    ? [...BASE_NAV_ITEMS, { to: "/admin", label: "Admin", icon: Shield }]
    : [
        ...BASE_NAV_ITEMS,
        { to: "/notifications", label: "Notifications", icon: Bell },
      ];

  return (
    <aside className="sidebar-gradient flex flex-col h-full w-56 lg:w-60 flex-shrink-0">
      {/* Logo */}
      <div className="flex items-center gap-2.5 px-5 py-6">
        <div className="w-8 h-8 rounded-lg bg-white/15 flex items-center justify-center">
          <GraduationCap className="h-4.5 w-4.5 text-white" size={18} />
        </div>
        <span className="text-white font-bold text-lg tracking-tight">
          Trackr
        </span>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 space-y-1">
        {navItems.map(({ to, label, icon: Icon }) => {
          const isActive =
            to === "/"
              ? location.pathname === "/"
              : location.pathname.startsWith(to);
          const showBadge = label === "Notifications" && unread > 0;
          return (
            <Link
              key={to}
              to={to}
              data-ocid={`nav.${label.toLowerCase()}.link`}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                isActive
                  ? "bg-white/15 text-white"
                  : "text-white/60 hover:text-white hover:bg-white/10"
              }`}
            >
              <Icon size={18} />
              <span className="flex-1">{label}</span>
              {showBadge && (
                <span className="min-w-[18px] h-[18px] rounded-full bg-destructive text-destructive-foreground text-[10px] font-bold flex items-center justify-center px-1">
                  {unread > 99 ? "99+" : unread}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="px-3 py-4 space-y-2">
        {identity && (
          <button
            type="button"
            onClick={clear}
            data-ocid="sidebar.logout.button"
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-white/60 hover:text-white hover:bg-white/10 transition-colors"
          >
            <LogOut size={18} />
            <span>Log Out</span>
          </button>
        )}
        <p className="text-white/30 text-xs px-3">Placement Tracker v1.0</p>
      </div>
    </aside>
  );
}
