import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Bell, BellOff, CheckCheck } from "lucide-react";
import { motion } from "motion/react";
import { toast } from "sonner";
import {
  useMarkNotificationRead,
  useMyNotifications,
} from "../hooks/useQueries";

function formatDate(ts: bigint) {
  const ms = Number(ts / 1_000_000n);
  return new Date(ms).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function NotificationsPage() {
  const { data: notifications, isLoading } = useMyNotifications();
  const markRead = useMarkNotificationRead();

  const unread = (notifications ?? []).filter((n) => !n.read);

  const handleMarkRead = async (id: bigint) => {
    try {
      await markRead.mutateAsync(id);
    } catch {
      toast.error("Failed to mark as read");
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await Promise.all(unread.map((n) => markRead.mutateAsync(n.id)));
      toast.success("All notifications marked as read");
    } catch {
      toast.error("Failed to mark all as read");
    }
  };

  return (
    <div className="p-6 max-w-2xl mx-auto">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-6 flex items-center justify-between"
      >
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-primary/10 flex items-center justify-center">
            <Bell size={18} className="text-primary" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-foreground">
              Notifications
            </h1>
            {unread.length > 0 && (
              <p className="text-xs text-muted-foreground">
                {unread.length} unread
              </p>
            )}
          </div>
        </div>
        {unread.length > 0 && (
          <Button
            variant="outline"
            size="sm"
            onClick={handleMarkAllRead}
            disabled={markRead.isPending}
            data-ocid="notifications.mark_all.button"
          >
            <CheckCheck size={14} className="mr-1.5" />
            Mark all read
          </Button>
        )}
      </motion.div>

      {/* List */}
      {isLoading ? (
        <div className="space-y-3" data-ocid="notifications.loading_state">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-20" />
          ))}
        </div>
      ) : !notifications || notifications.length === 0 ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-center py-24 text-muted-foreground"
          data-ocid="notifications.empty_state"
        >
          <BellOff size={44} className="mx-auto mb-4 opacity-25" />
          <p className="font-medium text-base">No notifications yet</p>
          <p className="text-sm mt-1">
            You'll be notified when new companies are added.
          </p>
        </motion.div>
      ) : (
        <div className="space-y-2">
          {notifications.map((notif, i) => (
            <motion.div
              key={notif.id.toString()}
              initial={{ opacity: 0, x: -12 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.05 }}
              className={`relative rounded-xl border p-4 cursor-pointer transition-colors ${
                !notif.read
                  ? "bg-primary/5 border-primary/20 hover:bg-primary/10"
                  : "bg-card border-border hover:bg-muted/40"
              }`}
              onClick={() => !notif.read && handleMarkRead(notif.id)}
              data-ocid={`notifications.item.${i + 1}`}
            >
              {!notif.read && (
                <span className="absolute top-3 right-3 w-2 h-2 rounded-full bg-primary" />
              )}
              <div className="flex items-start gap-3">
                <div
                  className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${
                    notif.read ? "bg-muted" : "bg-primary/15"
                  }`}
                >
                  <Bell
                    size={15}
                    className={
                      notif.read ? "text-muted-foreground" : "text-primary"
                    }
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-semibold text-sm text-foreground">
                      {notif.companyName}
                    </span>
                    {!notif.read && (
                      <Badge className="text-[10px] px-1.5 py-0 h-4 bg-primary/15 text-primary border-0">
                        New
                      </Badge>
                    )}
                  </div>
                  <p className="text-sm text-muted-foreground mt-0.5 leading-snug">
                    {notif.message}
                  </p>
                  <p className="text-xs text-muted-foreground/70 mt-1.5">
                    {formatDate(notif.createdAt)}
                  </p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
