import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Link } from "@tanstack/react-router";
import {
  Briefcase,
  CalendarClock,
  Clock,
  ExternalLink,
  Plus,
  Shield,
  Trophy,
  XCircle,
} from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { ApplicationModal } from "../components/ApplicationModal";
import { DonutChart } from "../components/DonutChart";
import { KanbanBoard } from "../components/KanbanBoard";
import { StatusBadge } from "../components/StatusBadge";
import { useAuth } from "../context/AuthContext";
import { SAMPLE_APPLICATIONS } from "../data/sampleApplications";
import { useApplications, useDashboardStats } from "../hooks/useQueries";
import type { AppStatus, ApplicationData } from "../types/application";

const STAT_CARDS = [
  {
    label: "Total Applications",
    key: "total",
    icon: Briefcase,
    color: "text-blue-500",
    bg: "bg-blue-50",
  },
  {
    label: "Interviews",
    key: "interview",
    icon: CalendarClock,
    color: "text-green-500",
    bg: "bg-green-50",
  },
  {
    label: "Offers",
    key: "offer",
    icon: Trophy,
    color: "text-amber-500",
    bg: "bg-amber-50",
  },
  {
    label: "Rejected",
    key: "rejected",
    icon: XCircle,
    color: "text-red-500",
    bg: "bg-red-50",
  },
];

export function Dashboard() {
  const { data: applications, isLoading: appsLoading } = useApplications();
  const { data: stats, isLoading: statsLoading } = useDashboardStats();
  const [modalOpen, setModalOpen] = useState(false);
  const [editApp, setEditApp] = useState<ApplicationData | null>(null);
  const { isAdmin } = useAuth();

  const apps =
    applications && applications.length > 0
      ? applications
      : SAMPLE_APPLICATIONS;

  const computedStats = {
    total: BigInt(apps.length),
    applied: BigInt(apps.filter((a) => a.status === "applied").length),
    screening: BigInt(apps.filter((a) => a.status === "screening").length),
    interview: BigInt(apps.filter((a) => a.status === "interview").length),
    offer: BigInt(apps.filter((a) => a.status === "offer").length),
    rejected: BigInt(apps.filter((a) => a.status === "rejected").length),
    withdrawn: BigInt(apps.filter((a) => a.status === "withdrawn").length),
  };

  const displayStats = stats ?? computedStats;

  const upcomingInterviews = apps
    .filter((a) => a.interviewDate)
    .sort((a, b) => (a.interviewDate! > b.interviewDate! ? 1 : -1))
    .slice(0, 5);

  const chartData = (
    [
      "applied",
      "screening",
      "interview",
      "offer",
      "rejected",
      "withdrawn",
    ] as AppStatus[]
  ).map((s) => ({
    status: s,
    count: Number(displayStats[s] ?? 0),
  }));

  const handleEdit = (app: ApplicationData) => {
    setEditApp(app);
    setModalOpen(true);
  };

  return (
    <div className="p-6">
      {/* Admin banner */}
      {isAdmin && (
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-5 flex items-center gap-3 rounded-xl border border-violet-200 bg-violet-50 px-4 py-3"
          data-ocid="dashboard.admin.panel"
        >
          <Shield size={16} className="text-violet-600 flex-shrink-0" />
          <p className="text-sm text-violet-700 font-medium flex-1">
            You are viewing as Admin.
          </p>
          <Link
            to="/admin"
            className="flex items-center gap-1.5 text-sm font-semibold text-violet-700 hover:text-violet-900 transition-colors"
            data-ocid="dashboard.admin.link"
          >
            Go to Admin Panel
            <ExternalLink size={13} />
          </Link>
        </motion.div>
      )}

      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground">
            Application Overview
          </h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Track your placement pipeline
          </p>
        </div>
        <Button
          type="button"
          onClick={() => {
            setEditApp(null);
            setModalOpen(true);
          }}
          data-ocid="dashboard.add.primary_button"
        >
          <Plus size={16} className="mr-1.5" />
          Add Application
        </Button>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Left / Center column */}
        <div className="xl:col-span-2 space-y-6">
          {/* Stat cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {STAT_CARDS.map(({ label, key, icon: Icon, color, bg }, i) => (
              <motion.div
                key={key}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.07 }}
              >
                <Card className="shadow-card">
                  <CardContent className="p-4">
                    <div className={`inline-flex p-2 rounded-lg ${bg} mb-3`}>
                      <Icon size={18} className={color} />
                    </div>
                    {statsLoading || appsLoading ? (
                      <Skeleton
                        className="h-7 w-12 mb-1"
                        data-ocid="dashboard.stats.loading_state"
                      />
                    ) : (
                      <p className="text-2xl font-bold text-foreground">
                        {Number(
                          displayStats[key as keyof typeof displayStats] ?? 0,
                        )}
                      </p>
                    )}
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {label}
                    </p>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>

          {/* Kanban */}
          <Card className="shadow-card">
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-semibold">
                Application Pipeline
              </CardTitle>
            </CardHeader>
            <CardContent>
              {appsLoading ? (
                <Skeleton
                  className="h-40 w-full"
                  data-ocid="dashboard.kanban.loading_state"
                />
              ) : (
                <KanbanBoard applications={apps} onEdit={handleEdit} />
              )}
            </CardContent>
          </Card>
        </div>

        {/* Right rail */}
        <div className="space-y-4">
          {/* Donut chart */}
          <Card className="shadow-card">
            <CardHeader className="pb-2">
              <CardTitle className="text-base font-semibold">
                Status Breakdown
              </CardTitle>
            </CardHeader>
            <CardContent>
              <DonutChart data={chartData} />
            </CardContent>
          </Card>

          {/* Upcoming Interviews */}
          <Card className="shadow-card">
            <CardHeader className="pb-2">
              <CardTitle className="text-base font-semibold">
                Upcoming Interviews
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {upcomingInterviews.length === 0 ? (
                <div
                  className="text-sm text-muted-foreground text-center py-4"
                  data-ocid="dashboard.interviews.empty_state"
                >
                  No interviews scheduled
                </div>
              ) : (
                upcomingInterviews.map((app, i) => (
                  <div
                    key={app.id.toString()}
                    className="flex items-start gap-3"
                    data-ocid={`dashboard.interview.item.${i + 1}`}
                  >
                    <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                      <Clock size={14} className="text-primary" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-foreground truncate">
                        {app.company}
                      </p>
                      <p className="text-xs text-muted-foreground truncate">
                        {app.role}
                      </p>
                      <p className="text-xs text-primary mt-0.5">
                        {app.interviewDate}
                      </p>
                    </div>
                    <StatusBadge status={app.status} />
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      <ApplicationModal
        open={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setEditApp(null);
        }}
        editApp={editApp}
      />
    </div>
  );
}
