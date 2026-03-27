import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import {
  Briefcase,
  Building2,
  CalendarClock,
  Eye,
  Loader2,
  Plus,
  Send,
  Shield,
  Trash2,
  Trophy,
  Users,
} from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import type { Company } from "../backend.d";
import { UserRole } from "../backend.d";
import { StatusBadge } from "../components/StatusBadge";
import {
  SAMPLE_APPLICATIONS,
  SAMPLE_COMPANIES,
} from "../data/sampleApplications";
import {
  useApplicationsWithUser,
  useAssignUserRole,
  useCompanies,
  useCreateCompany,
  useDeleteCompany,
  useSendNotification,
} from "../hooks/useQueries";

function truncatePrincipal(p: string) {
  if (!p || p.length <= 12) return p;
  return `${p.slice(0, 8)}...`;
}

const STAT_DEFS = [
  {
    label: "Total Applications",
    key: "total",
    icon: Briefcase,
    color: "text-blue-500",
    bg: "bg-blue-50",
  },
  {
    label: "Active Students",
    key: "students",
    icon: Users,
    color: "text-violet-500",
    bg: "bg-violet-50",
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
];

const EMPTY_COMPANY_FORM = {
  name: "",
  role: "",
  appType: "Full-time",
  ctc: "",
  eligibilityCriteria: "",
  description: "",
  deadline: "",
};

export function AdminDashboard() {
  const { data: applications, isLoading } = useApplicationsWithUser();
  const { data: companies, isLoading: companiesLoading } = useCompanies();
  const assignRole = useAssignUserRole();
  const createCompany = useCreateCompany();
  const deleteCompany = useDeleteCompany();
  const sendNotification = useSendNotification();

  const [pendingRoles, setPendingRoles] = useState<Record<string, UserRole>>(
    {},
  );
  const [addCompanyOpen, setAddCompanyOpen] = useState(false);
  const [companyForm, setCompanyForm] = useState(EMPTY_COMPANY_FORM);
  const [notifyCompany, setNotifyCompany] = useState<Company | null>(null);
  const [notifyMsg, setNotifyMsg] = useState("");
  const [selectedPrincipals, setSelectedPrincipals] = useState<string[]>([]);

  const apps =
    applications && applications.length > 0
      ? applications
      : SAMPLE_APPLICATIONS.map((a) => ({ ...a, user: "aaaaa-bbbbb-ccccc" }));

  const displayCompanies =
    companies && companies.length > 0 ? companies : SAMPLE_COMPANIES;

  const uniqueStudents = [...new Set(apps.map((a) => a.user))];
  const interviewCount = apps.filter((a) => a.status === "interview").length;
  const offerCount = apps.filter((a) => a.status === "offer").length;

  const statsValues = {
    total: apps.length,
    students: uniqueStudents.length,
    interview: interviewCount,
    offer: offerCount,
  };

  const studentSummary = uniqueStudents.map((user) => ({
    user,
    appCount: apps.filter((a) => a.user === user).length,
  }));

  const handleSaveRole = async (user: string, role: UserRole) => {
    try {
      await assignRole.mutateAsync({ user, role });
      toast.success("Role updated successfully");
    } catch {
      toast.error("Failed to update role");
    }
  };

  const handleAddCompany = async () => {
    if (!companyForm.name.trim() || !companyForm.role.trim()) {
      toast.error("Name and Role are required");
      return;
    }
    try {
      await createCompany.mutateAsync(companyForm);
      toast.success("Company added");
      setAddCompanyOpen(false);
      setCompanyForm(EMPTY_COMPANY_FORM);
    } catch {
      toast.error("Failed to add company");
    }
  };

  const handleDeleteCompany = async (id: bigint) => {
    try {
      await deleteCompany.mutateAsync(id);
      toast.success("Company removed");
    } catch {
      toast.error("Failed to delete company");
    }
  };

  const openNotify = (company: Company) => {
    setNotifyCompany(company);
    setNotifyMsg(
      `New placement opportunity at ${company.name} for ${company.role}. CTC: ${company.ctc}. Deadline: ${company.deadline}.`,
    );
    setSelectedPrincipals(uniqueStudents);
  };

  const handleSendNotification = async () => {
    if (!notifyCompany) return;
    if (!notifyMsg.trim()) {
      toast.error("Message is required");
      return;
    }
    if (selectedPrincipals.length === 0) {
      toast.error("Select at least one student");
      return;
    }
    try {
      await sendNotification.mutateAsync({
        companyId: notifyCompany.id,
        message: notifyMsg,
        recipientPrincipals: selectedPrincipals,
      });
      toast.success(
        `Notification sent to ${selectedPrincipals.length} student(s)`,
      );
      setNotifyCompany(null);
    } catch {
      toast.error("Failed to send notification");
    }
  };

  const togglePrincipal = (p: string) => {
    setSelectedPrincipals((prev) =>
      prev.includes(p) ? prev.filter((x) => x !== p) : [...prev, p],
    );
  };

  return (
    <div className="p-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-6"
      >
        <div className="flex items-center gap-3 mb-1">
          <div className="w-9 h-9 rounded-xl bg-violet-100 flex items-center justify-center">
            <Shield size={18} className="text-violet-600" />
          </div>
          <h1 className="text-2xl font-bold text-foreground">Admin Panel</h1>
        </div>
        <p className="text-sm text-muted-foreground ml-12">
          Manage all student applications, companies, and users
        </p>
      </motion.div>

      <Tabs defaultValue="overview" data-ocid="admin.tabs">
        <TabsList className="mb-6">
          <TabsTrigger value="overview" data-ocid="admin.overview.tab">
            Overview
          </TabsTrigger>
          <TabsTrigger value="companies" data-ocid="admin.companies.tab">
            Companies
          </TabsTrigger>
          <TabsTrigger value="users" data-ocid="admin.users.tab">
            Users
          </TabsTrigger>
        </TabsList>

        {/* ─── Overview Tab ─────────────────────────────────────────── */}
        <TabsContent value="overview">
          {/* Stat cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
            {STAT_DEFS.map(({ label, key, icon: Icon, color, bg }, i) => (
              <motion.div
                key={key}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.07 }}
              >
                <Card>
                  <CardContent className="p-4">
                    <div className={`inline-flex p-2 rounded-lg ${bg} mb-3`}>
                      <Icon size={18} className={color} />
                    </div>
                    {isLoading ? (
                      <Skeleton
                        className="h-7 w-12 mb-1"
                        data-ocid="admin.stats.loading_state"
                      />
                    ) : (
                      <p className="text-2xl font-bold text-foreground">
                        {statsValues[key as keyof typeof statsValues]}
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

          {/* All Applications Table */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-semibold">
                All Applications
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              {isLoading ? (
                <div
                  className="p-6 space-y-3"
                  data-ocid="admin.table.loading_state"
                >
                  {[1, 2, 3].map((i) => (
                    <Skeleton key={i} className="h-10 w-full" />
                  ))}
                </div>
              ) : apps.length === 0 ? (
                <div
                  className="p-10 text-center text-muted-foreground text-sm"
                  data-ocid="admin.applications.empty_state"
                >
                  No applications found.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <Table data-ocid="admin.applications.table">
                    <TableHeader>
                      <TableRow>
                        <TableHead>Company</TableHead>
                        <TableHead>Role</TableHead>
                        <TableHead>Type</TableHead>
                        <TableHead>Student</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Applied</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {apps.map((app, i) => (
                        <TableRow
                          key={app.id.toString()}
                          data-ocid={`admin.applications.item.${i + 1}`}
                        >
                          <TableCell className="font-medium">
                            {app.company}
                          </TableCell>
                          <TableCell className="text-muted-foreground">
                            {app.role}
                          </TableCell>
                          <TableCell>
                            <Badge variant="outline" className="text-xs">
                              {app.appType}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <code className="text-xs bg-muted px-1.5 py-0.5 rounded font-mono">
                              {truncatePrincipal(app.user)}
                            </code>
                          </TableCell>
                          <TableCell>
                            <StatusBadge status={app.status} />
                          </TableCell>
                          <TableCell className="text-muted-foreground text-sm">
                            {app.appliedDate}
                          </TableCell>
                          <TableCell className="text-right">
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-7 px-2"
                              data-ocid={`admin.applications.edit_button.${i + 1}`}
                            >
                              <Eye size={14} />
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* ─── Companies Tab ────────────────────────────────────────── */}
        <TabsContent value="companies">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold">Companies</h2>
            <Button
              onClick={() => setAddCompanyOpen(true)}
              data-ocid="admin.companies.open_modal_button"
            >
              <Plus size={16} className="mr-1.5" />
              Add Company
            </Button>
          </div>

          {companiesLoading ? (
            <div
              className="space-y-3"
              data-ocid="admin.companies.loading_state"
            >
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-14 w-full" />
              ))}
            </div>
          ) : displayCompanies.length === 0 ? (
            <div
              className="text-center py-16 text-muted-foreground"
              data-ocid="admin.companies.empty_state"
            >
              <Building2 size={36} className="mx-auto mb-2 opacity-25" />
              <p>No companies yet. Add one above.</p>
            </div>
          ) : (
            <Card>
              <CardContent className="p-0">
                <div className="overflow-x-auto">
                  <Table data-ocid="admin.companies.table">
                    <TableHeader>
                      <TableRow>
                        <TableHead>Company</TableHead>
                        <TableHead>Role</TableHead>
                        <TableHead>Type</TableHead>
                        <TableHead>CTC</TableHead>
                        <TableHead>Deadline</TableHead>
                        <TableHead>Eligibility</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {displayCompanies.map((company, i) => (
                        <TableRow
                          key={company.id.toString()}
                          data-ocid={`admin.companies.item.${i + 1}`}
                        >
                          <TableCell className="font-medium">
                            {company.name}
                          </TableCell>
                          <TableCell className="text-muted-foreground">
                            {company.role}
                          </TableCell>
                          <TableCell>
                            <Badge variant="outline" className="text-xs">
                              {company.appType}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-emerald-600 font-medium">
                            {company.ctc}
                          </TableCell>
                          <TableCell className="text-muted-foreground text-sm">
                            {company.deadline}
                          </TableCell>
                          <TableCell className="text-xs text-muted-foreground max-w-[180px] truncate">
                            {company.eligibilityCriteria}
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex items-center justify-end gap-1">
                              <Button
                                variant="ghost"
                                size="sm"
                                className="h-7 px-2 text-xs"
                                onClick={() => openNotify(company)}
                                data-ocid={`admin.companies.notify.button.${i + 1}`}
                              >
                                <Send size={13} className="mr-1" />
                                Notify
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                className="h-7 w-7 p-0 text-destructive hover:text-destructive"
                                onClick={() => handleDeleteCompany(company.id)}
                                data-ocid={`admin.companies.delete_button.${i + 1}`}
                              >
                                <Trash2 size={13} />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        {/* ─── Users Tab ────────────────────────────────────────────── */}
        <TabsContent value="users">
          <div className="mb-4">
            <h2 className="text-lg font-semibold">User Management</h2>
            <p className="text-sm text-muted-foreground">
              Assign roles to students. Changes take effect immediately.
            </p>
          </div>
          <Card>
            <CardContent className="p-0">
              {studentSummary.length === 0 ? (
                <div
                  className="p-10 text-center text-muted-foreground text-sm"
                  data-ocid="admin.users.empty_state"
                >
                  No users found.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <Table data-ocid="admin.users.table">
                    <TableHeader>
                      <TableRow>
                        <TableHead>Principal</TableHead>
                        <TableHead>Applications</TableHead>
                        <TableHead>Role</TableHead>
                        <TableHead className="text-right">Action</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {studentSummary.map(({ user, appCount }, i) => (
                        <TableRow
                          key={user}
                          data-ocid={`admin.users.item.${i + 1}`}
                        >
                          <TableCell>
                            <code className="text-xs bg-muted px-1.5 py-0.5 rounded font-mono">
                              {truncatePrincipal(user)}
                            </code>
                          </TableCell>
                          <TableCell>
                            <Badge variant="secondary">{appCount}</Badge>
                          </TableCell>
                          <TableCell>
                            <Select
                              value={pendingRoles[user] ?? UserRole.user}
                              onValueChange={(v) =>
                                setPendingRoles((prev) => ({
                                  ...prev,
                                  [user]: v as UserRole,
                                }))
                              }
                            >
                              <SelectTrigger
                                className="h-8 w-28 text-xs"
                                data-ocid={`admin.users.select.${i + 1}`}
                              >
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value={UserRole.user}>
                                  Student
                                </SelectItem>
                                <SelectItem value={UserRole.admin}>
                                  Admin
                                </SelectItem>
                              </SelectContent>
                            </Select>
                          </TableCell>
                          <TableCell className="text-right">
                            <Button
                              size="sm"
                              variant="outline"
                              className="h-8 text-xs"
                              disabled={assignRole.isPending}
                              onClick={() =>
                                handleSaveRole(
                                  user,
                                  pendingRoles[user] ?? UserRole.user,
                                )
                              }
                              data-ocid={`admin.users.save_button.${i + 1}`}
                            >
                              Save
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Add Company Dialog */}
      <Dialog open={addCompanyOpen} onOpenChange={setAddCompanyOpen}>
        <DialogContent
          className="max-w-lg max-h-[90vh] overflow-y-auto"
          data-ocid="admin.companies.dialog"
        >
          <DialogHeader>
            <DialogTitle>Add Company</DialogTitle>
          </DialogHeader>
          <div className="grid gap-4 py-2">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label>Company Name *</Label>
                <Input
                  data-ocid="admin.companies.name.input"
                  value={companyForm.name}
                  onChange={(e) =>
                    setCompanyForm((p) => ({ ...p, name: e.target.value }))
                  }
                  placeholder="e.g. TCS"
                />
              </div>
              <div className="space-y-1">
                <Label>Role *</Label>
                <Input
                  data-ocid="admin.companies.role.input"
                  value={companyForm.role}
                  onChange={(e) =>
                    setCompanyForm((p) => ({ ...p, role: e.target.value }))
                  }
                  placeholder="e.g. Software Engineer"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label>Type</Label>
                <Select
                  value={companyForm.appType}
                  onValueChange={(v) =>
                    setCompanyForm((p) => ({ ...p, appType: v }))
                  }
                >
                  <SelectTrigger data-ocid="admin.companies.type.select">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Full-time">Full-time</SelectItem>
                    <SelectItem value="Internship">Internship</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1">
                <Label>CTC</Label>
                <Input
                  data-ocid="admin.companies.ctc.input"
                  value={companyForm.ctc}
                  onChange={(e) =>
                    setCompanyForm((p) => ({ ...p, ctc: e.target.value }))
                  }
                  placeholder="e.g. 7 LPA"
                />
              </div>
            </div>
            <div className="space-y-1">
              <Label>Eligibility Criteria</Label>
              <Input
                data-ocid="admin.companies.eligibility.input"
                value={companyForm.eligibilityCriteria}
                onChange={(e) =>
                  setCompanyForm((p) => ({
                    ...p,
                    eligibilityCriteria: e.target.value,
                  }))
                }
                placeholder="e.g. CGPA >= 7.0"
              />
            </div>
            <div className="space-y-1">
              <Label>Description</Label>
              <Textarea
                data-ocid="admin.companies.description.textarea"
                value={companyForm.description}
                onChange={(e) =>
                  setCompanyForm((p) => ({ ...p, description: e.target.value }))
                }
                rows={2}
                placeholder="Brief description"
              />
            </div>
            <div className="space-y-1">
              <Label>Application Deadline</Label>
              <Input
                type="date"
                data-ocid="admin.companies.deadline.input"
                value={companyForm.deadline}
                onChange={(e) =>
                  setCompanyForm((p) => ({ ...p, deadline: e.target.value }))
                }
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setAddCompanyOpen(false)}
              data-ocid="admin.companies.cancel_button"
            >
              Cancel
            </Button>
            <Button
              onClick={handleAddCompany}
              disabled={createCompany.isPending}
              data-ocid="admin.companies.submit_button"
            >
              {createCompany.isPending && (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              )}
              Add Company
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Notify Students Dialog */}
      <Dialog
        open={!!notifyCompany}
        onOpenChange={(v) => !v && setNotifyCompany(null)}
      >
        <DialogContent className="max-w-md" data-ocid="admin.notify.dialog">
          <DialogHeader>
            <DialogTitle>Notify Students — {notifyCompany?.name}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-1">
              <Label>Message</Label>
              <Textarea
                data-ocid="admin.notify.textarea"
                value={notifyMsg}
                onChange={(e) => setNotifyMsg(e.target.value)}
                rows={4}
              />
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label>Recipients</Label>
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-xs h-7"
                  onClick={() =>
                    selectedPrincipals.length === uniqueStudents.length
                      ? setSelectedPrincipals([])
                      : setSelectedPrincipals(uniqueStudents)
                  }
                  data-ocid="admin.notify.toggle"
                >
                  {selectedPrincipals.length === uniqueStudents.length
                    ? "Deselect All"
                    : "Select All"}
                </Button>
              </div>
              {uniqueStudents.length === 0 ? (
                <p className="text-xs text-muted-foreground italic">
                  No students found.
                </p>
              ) : (
                <div className="space-y-2 max-h-40 overflow-y-auto border rounded-md p-2">
                  {uniqueStudents.map((p) => (
                    <div
                      key={p}
                      className="flex items-center gap-2 cursor-pointer"
                    >
                      <Checkbox
                        checked={selectedPrincipals.includes(p)}
                        onCheckedChange={() => togglePrincipal(p)}
                        data-ocid="admin.notify.checkbox"
                      />
                      <code className="text-xs text-muted-foreground">
                        {p.length > 16 ? `${p.slice(0, 12)}...` : p}
                      </code>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setNotifyCompany(null)}
              data-ocid="admin.notify.cancel_button"
            >
              Cancel
            </Button>
            <Button
              onClick={handleSendNotification}
              disabled={sendNotification.isPending}
              data-ocid="admin.notify.confirm_button"
            >
              {sendNotification.isPending && (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              )}
              <Send size={14} className="mr-1.5" />
              Send
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
