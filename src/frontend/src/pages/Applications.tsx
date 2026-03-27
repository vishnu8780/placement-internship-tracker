import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Briefcase,
  Filter,
  MoreVertical,
  Pencil,
  Plus,
  Search,
  Trash2,
} from "lucide-react";
import { motion } from "motion/react";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { ApplicationModal } from "../components/ApplicationModal";
import { StatusBadge } from "../components/StatusBadge";
import { SAMPLE_APPLICATIONS } from "../data/sampleApplications";
import {
  useApplications,
  useDeleteApplication,
  useUpdateApplication,
} from "../hooks/useQueries";
import type { AppStatus, ApplicationData } from "../types/application";
import { ALL_STATUSES, STATUS_LABELS } from "../types/application";

const SKELETON_KEYS = ["sk1", "sk2", "sk3", "sk4", "sk5"];

export function Applications() {
  const { data: applications, isLoading } = useApplications();
  const deleteApp = useDeleteApplication();
  const updateApp = useUpdateApplication();

  const [modalOpen, setModalOpen] = useState(false);
  const [editApp, setEditApp] = useState<ApplicationData | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ApplicationData | null>(
    null,
  );

  const [filterStatus, setFilterStatus] = useState("all");
  const [filterCompany, setFilterCompany] = useState("");
  const [filterDateFrom, setFilterDateFrom] = useState("");
  const [filterDateTo, setFilterDateTo] = useState("");

  const apps =
    applications && applications.length > 0
      ? applications
      : SAMPLE_APPLICATIONS;

  const filtered = useMemo(() => {
    return apps.filter((a) => {
      if (filterStatus !== "all" && a.status !== filterStatus) return false;
      if (
        filterCompany &&
        !a.company.toLowerCase().includes(filterCompany.toLowerCase())
      )
        return false;
      if (filterDateFrom && a.appliedDate < filterDateFrom) return false;
      if (filterDateTo && a.appliedDate > filterDateTo) return false;
      return true;
    });
  }, [apps, filterStatus, filterCompany, filterDateFrom, filterDateTo]);

  const handleEdit = (app: ApplicationData) => {
    setEditApp(app);
    setModalOpen(true);
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteApp.mutateAsync(deleteTarget.id);
      toast.success("Application deleted");
    } catch {
      toast.error("Failed to delete");
    } finally {
      setDeleteTarget(null);
    }
  };

  const handleStatusChange = async (
    app: ApplicationData,
    status: AppStatus,
  ) => {
    try {
      await updateApp.mutateAsync({ id: app.id, data: { ...app, status } });
      toast.success("Status updated");
    } catch {
      toast.error("Failed to update status");
    }
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">
            My Applications
          </h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            {filtered.length} application{filtered.length !== 1 ? "s" : ""}
          </p>
        </div>
        <Button
          type="button"
          onClick={() => {
            setEditApp(null);
            setModalOpen(true);
          }}
          data-ocid="apps.add.primary_button"
        >
          <Plus size={16} className="mr-1.5" />
          Add Application
        </Button>
      </div>

      {/* Filter bar */}
      <Card className="shadow-card">
        <CardContent className="p-4">
          <div className="flex flex-wrap gap-3 items-center">
            <Filter size={16} className="text-muted-foreground" />

            <Select value={filterStatus} onValueChange={setFilterStatus}>
              <SelectTrigger
                className="w-36 h-9"
                data-ocid="apps.status_filter.select"
              >
                <SelectValue placeholder="All Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                {ALL_STATUSES.map((s) => (
                  <SelectItem key={s} value={s}>
                    {STATUS_LABELS[s]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <div className="relative">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                data-ocid="apps.company_filter.search_input"
                className="pl-9 h-9 w-44 text-sm"
                placeholder="Search company..."
                value={filterCompany}
                onChange={(e) => setFilterCompany(e.target.value)}
              />
            </div>

            <Input
              data-ocid="apps.date_from.input"
              type="date"
              className="h-9 w-36 text-sm"
              value={filterDateFrom}
              onChange={(e) => setFilterDateFrom(e.target.value)}
            />
            <span className="text-muted-foreground text-sm">to</span>
            <Input
              data-ocid="apps.date_to.input"
              type="date"
              className="h-9 w-36 text-sm"
              value={filterDateTo}
              onChange={(e) => setFilterDateTo(e.target.value)}
            />

            {(filterStatus !== "all" ||
              filterCompany ||
              filterDateFrom ||
              filterDateTo) && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => {
                  setFilterStatus("all");
                  setFilterCompany("");
                  setFilterDateFrom("");
                  setFilterDateTo("");
                }}
                data-ocid="apps.clear_filters.button"
              >
                Clear
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Table */}
      <Card className="shadow-card">
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-semibold">
            Application List
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="p-6 space-y-3" data-ocid="apps.table.loading_state">
              {SKELETON_KEYS.map((k) => (
                <Skeleton key={k} className="h-10 w-full" />
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div
              className="py-16 text-center"
              data-ocid="apps.table.empty_state"
            >
              <Briefcase
                size={40}
                className="mx-auto text-muted-foreground/40 mb-3"
              />
              <p className="text-sm text-muted-foreground font-medium">
                No applications found
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                Try adjusting your filters or add a new application.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto" data-ocid="apps.table">
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted/30">
                    <TableHead className="pl-6">Company</TableHead>
                    <TableHead>Role</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Applied</TableHead>
                    <TableHead>Interview</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead className="w-12" />
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filtered.map((app, i) => (
                    <motion.tr
                      key={app.id.toString()}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: i * 0.03 }}
                      className="border-b hover:bg-muted/20 transition-colors"
                      data-ocid={`apps.item.${i + 1}`}
                    >
                      <TableCell className="pl-6 font-semibold text-sm">
                        {app.company}
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {app.role}
                      </TableCell>
                      <TableCell>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <button
                              type="button"
                              data-ocid={`apps.status.toggle.${i + 1}`}
                            >
                              <StatusBadge
                                status={app.status}
                                className="cursor-pointer hover:opacity-80"
                              />
                            </button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent
                            data-ocid={`apps.status.dropdown_menu.${i + 1}`}
                          >
                            {ALL_STATUSES.map((s) => (
                              <DropdownMenuItem
                                key={s}
                                onClick={() => handleStatusChange(app, s)}
                                className={
                                  app.status === s ? "font-semibold" : ""
                                }
                              >
                                <StatusBadge status={s} />
                              </DropdownMenuItem>
                            ))}
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {app.appliedDate}
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {app.interviewDate ?? "—"}
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {app.appType}
                      </TableCell>
                      <TableCell>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8"
                              data-ocid={`apps.actions.button.${i + 1}`}
                            >
                              <MoreVertical size={16} />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem
                              onClick={() => handleEdit(app)}
                              data-ocid={`apps.edit_button.${i + 1}`}
                            >
                              <Pencil size={14} className="mr-2" /> Edit
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              onClick={() => setDeleteTarget(app)}
                              className="text-destructive"
                              data-ocid={`apps.delete_button.${i + 1}`}
                            >
                              <Trash2 size={14} className="mr-2" /> Delete
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </motion.tr>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Delete confirmation */}
      <AlertDialog
        open={!!deleteTarget}
        onOpenChange={(v) => !v && setDeleteTarget(null)}
      >
        <AlertDialogContent data-ocid="apps.delete.dialog">
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Application</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete the application for{" "}
              <strong>{deleteTarget?.role}</strong> at{" "}
              <strong>{deleteTarget?.company}</strong>? This cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel data-ocid="apps.delete.cancel_button">
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              data-ocid="apps.delete.confirm_button"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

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
