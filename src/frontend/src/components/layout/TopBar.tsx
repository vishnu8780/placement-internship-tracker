import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { useNavigate } from "@tanstack/react-router";
import { Bell, ChevronDown, Search } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { useInternetIdentity } from "../../hooks/useInternetIdentity";
import { useUnreadNotificationCount } from "../../hooks/useQueries";

interface TopBarProps {
  userName: string;
  onSearch?: (q: string) => void;
}

export function TopBar({ userName, onSearch }: TopBarProps) {
  const { clear, loginStatus } = useInternetIdentity();
  const { isAdmin, role } = useAuth();
  const navigate = useNavigate();
  const { data: unreadCount } = useUnreadNotificationCount();
  const unread = Number(unreadCount ?? 0n);

  const initials = userName
    .split(" ")
    .map((w) => w[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  return (
    <header className="h-16 bg-card border-b border-border flex items-center px-6 gap-4 flex-shrink-0">
      {/* Greeting */}
      <div className="flex-1">
        <p className="text-sm font-semibold text-foreground">
          Hello, {userName}!
        </p>
        <p className="text-xs text-muted-foreground">Track your journey</p>
      </div>

      {/* Search */}
      <div className="relative hidden sm:block w-56">
        <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          data-ocid="topbar.search_input"
          className="pl-9 h-9 text-sm"
          placeholder="Search applications..."
          onChange={(e) => onSearch?.(e.target.value)}
        />
      </div>

      {/* Notification bell — students only */}
      {!isAdmin && (
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="relative text-muted-foreground"
          onClick={() => navigate({ to: "/notifications" })}
          data-ocid="topbar.bell.button"
        >
          <Bell size={18} />
          {unread > 0 && (
            <span className="absolute -top-0.5 -right-0.5 min-w-[16px] h-4 rounded-full bg-destructive text-destructive-foreground text-[10px] font-bold flex items-center justify-center px-0.5">
              {unread > 99 ? "99+" : unread}
            </span>
          )}
        </Button>
      )}

      {/* Profile chip */}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button
            type="button"
            className="flex items-center gap-2 rounded-full pl-1 pr-2.5 py-1 hover:bg-muted transition-colors"
            data-ocid="topbar.profile.button"
          >
            <Avatar className="h-7 w-7">
              <AvatarFallback className="text-xs font-bold bg-primary text-primary-foreground">
                {initials}
              </AvatarFallback>
            </Avatar>
            <span className="text-sm font-medium hidden md:block">
              {userName}
            </span>
            {role && (
              <Badge
                className={`text-[10px] px-1.5 py-0 h-4 font-semibold border-0 hidden md:inline-flex ${
                  isAdmin
                    ? "bg-violet-100 text-violet-700"
                    : "bg-blue-100 text-blue-700"
                }`}
                data-ocid="topbar.role.toggle"
              >
                {isAdmin ? "Admin" : "Student"}
              </Badge>
            )}
            <ChevronDown size={14} className="text-muted-foreground" />
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent
          align="end"
          data-ocid="topbar.profile.dropdown_menu"
        >
          {loginStatus === "success" && (
            <DropdownMenuItem onClick={clear} data-ocid="topbar.logout.button">
              Sign out
            </DropdownMenuItem>
          )}
        </DropdownMenuContent>
      </DropdownMenu>
    </header>
  );
}
