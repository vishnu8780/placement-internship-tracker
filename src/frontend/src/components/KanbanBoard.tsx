import { Building2, Calendar } from "lucide-react";
import { motion } from "motion/react";
import type { AppStatus, ApplicationData } from "../types/application";
import { ALL_STATUSES, STATUS_HEX, STATUS_LABELS } from "../types/application";
import { StatusBadge } from "./StatusBadge";

interface KanbanBoardProps {
  applications: ApplicationData[];
  onEdit: (app: ApplicationData) => void;
}

export function KanbanBoard({ applications, onEdit }: KanbanBoardProps) {
  const byStatus = (status: AppStatus) =>
    applications.filter((a) => a.status === status);

  return (
    <div className="flex gap-3 overflow-x-auto pb-2">
      {ALL_STATUSES.map((status) => {
        const items = byStatus(status);
        const color = STATUS_HEX[status];
        return (
          <div
            key={status}
            className="flex-shrink-0 w-52 bg-secondary/50 rounded-xl overflow-hidden"
          >
            {/* Column header */}
            <div
              className="px-3 py-2.5 flex items-center justify-between"
              style={{ borderTop: `3px solid ${color}` }}
            >
              <span className="text-xs font-semibold text-foreground">
                {STATUS_LABELS[status]}
              </span>
              <span
                className="text-xs font-bold px-1.5 py-0.5 rounded-full text-white"
                style={{ backgroundColor: color }}
              >
                {items.length}
              </span>
            </div>

            {/* Cards */}
            <div className="p-2 space-y-2 min-h-[80px]">
              {items.length === 0 && (
                <p className="text-xs text-muted-foreground text-center py-4">
                  No applications
                </p>
              )}
              {items.map((app, i) => (
                <motion.div
                  key={app.id.toString()}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                  onClick={() => onEdit(app)}
                  className="bg-card rounded-lg p-2.5 shadow-xs cursor-pointer hover:shadow-card transition-shadow border border-border"
                  data-ocid={`kanban.item.${i + 1}`}
                >
                  <p className="text-xs font-semibold text-foreground truncate">
                    {app.company}
                  </p>
                  <p className="text-xs text-muted-foreground truncate mt-0.5">
                    {app.role}
                  </p>
                  <div className="mt-2 flex items-center gap-1 text-xs text-muted-foreground">
                    <Calendar className="h-3 w-3" />
                    <span>{app.appliedDate}</span>
                  </div>
                  {app.appType && (
                    <div className="mt-1 flex items-center gap-1 text-xs text-muted-foreground">
                      <Building2 className="h-3 w-3" />
                      <span>{app.appType}</span>
                    </div>
                  )}
                </motion.div>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}
