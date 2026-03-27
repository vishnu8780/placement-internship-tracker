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
import { Textarea } from "@/components/ui/textarea";
import {
  Building2,
  CalendarDays,
  IndianRupee,
  Loader2,
  Plus,
  Send,
  Trash2,
} from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import type { Company } from "../backend.d";
import { ApplicationModal } from "../components/ApplicationModal";
import { useAuth } from "../context/AuthContext";
import { SAMPLE_COMPANIES } from "../data/sampleApplications";
import {
  useApplicationsWithUser,
  useCompanies,
  useCreateCompany,
  useDeleteCompany,
  useSendNotification,
} from "../hooks/useQueries";

const EMPTY_FORM = {
  name: "",
  role: "",
  appType: "Full-time",
  ctc: "",
  eligibilityCriteria: "",
  description: "",
  deadline: "",
};

function CompanyCard({
  company,
  isAdmin,
  onApply,
  onDelete,
  onNotify,
  index,
}: {
  company: Company;
  isAdmin: boolean;
  onApply: (c: Company) => void;
  onDelete: (id: bigint) => void;
  onNotify: (c: Company) => void;
  index: number;
}) {
  const isInternship = company.appType === "Internship";
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.06 }}
    >
      <Card className="h-full flex flex-col hover:shadow-md transition-shadow">
        <CardHeader className="pb-2">
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                <Building2 size={17} className="text-primary" />
              </div>
              <div>
                <CardTitle className="text-base">{company.name}</CardTitle>
                <p className="text-sm text-muted-foreground">{company.role}</p>
              </div>
            </div>
            <Badge
              variant={isInternship ? "secondary" : "default"}
              className="text-xs flex-shrink-0"
            >
              {company.appType}
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="flex-1 flex flex-col gap-3">
          <div className="flex flex-wrap gap-3 text-sm">
            <span className="flex items-center gap-1 text-emerald-600 font-medium">
              <IndianRupee size={13} />
              {company.ctc}
            </span>
            <span className="flex items-center gap-1 text-muted-foreground">
              <CalendarDays size={13} />
              Deadline: {company.deadline}
            </span>
          </div>

          {company.eligibilityCriteria && (
            <div className="bg-muted/50 rounded-md px-3 py-2">
              <p className="text-xs font-medium text-muted-foreground mb-0.5">
                Eligibility
              </p>
              <p className="text-xs text-foreground">
                {company.eligibilityCriteria}
              </p>
            </div>
          )}

          {company.description && (
            <p className="text-xs text-muted-foreground line-clamp-2">
              {company.description}
            </p>
          )}

          <div className="mt-auto flex gap-2 pt-1">
            {isAdmin ? (
              <>
                <Button
                  size="sm"
                  variant="outline"
                  className="flex-1 text-xs"
                  onClick={() => onNotify(company)}
                  data-ocid={`companies.notify.button.${index + 1}`}
                >
                  <Send size={13} className="mr-1" />
                  Notify Students
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  className="text-destructive hover:text-destructive h-8 w-8 p-0"
                  onClick={() => onDelete(company.id)}
                  data-ocid={`companies.delete_button.${index + 1}`}
                >
                  <Trash2 size={14} />
                </Button>
              </>
            ) : (
              <Button
                size="sm"
                className="flex-1 text-xs"
                onClick={() => onApply(company)}
                data-ocid={`companies.apply.button.${index + 1}`}
              >
                Apply Now
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}

export function CompaniesPage() {
  const { isAdmin } = useAuth();
  const { data: companies, isLoading } = useCompanies();
  const { data: allApps } = useApplicationsWithUser();
  const createCompany = useCreateCompany();
  const deleteCompany = useDeleteCompany();
  const sendNotification = useSendNotification();

  const [addOpen, setAddOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);

  const [applyCompany, setApplyCompany] = useState<Company | null>(null);

  const [notifyCompany, setNotifyCompany] = useState<Company | null>(null);
  const [notifyMsg, setNotifyMsg] = useState("");
  const [selectedPrincipals, setSelectedPrincipals] = useState<string[]>([]);

  const displayCompanies =
    companies && companies.length > 0 ? companies : SAMPLE_COMPANIES;

  const uniqueStudents = [...new Set((allApps ?? []).map((a) => a.user))];

  const handleAddCompany = async () => {
    if (!form.name.trim() || !form.role.trim()) {
      toast.error("Name and Role are required");
      return;
    }
    try {
      await createCompany.mutateAsync(form);
      toast.success("Company added");
      setAddOpen(false);
      setForm(EMPTY_FORM);
    } catch {
      toast.error("Failed to add company");
    }
  };

  const handleDelete = async (id: bigint) => {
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
      `New placement opportunity at ${company.name} for ${company.role}. CTC: ${company.ctc}. Deadline: ${company.deadline}. Eligibility: ${company.eligibilityCriteria}`,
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
      setNotifyMsg("");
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
        className="mb-6 flex items-center justify-between"
      >
        <div>
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-primary/10 flex items-center justify-center">
              <Building2 size={18} className="text-primary" />
            </div>
            <h1 className="text-2xl font-bold text-foreground">Companies</h1>
          </div>
          <p className="text-sm text-muted-foreground ml-12 mt-0.5">
            {isAdmin
              ? "Manage placement opportunities"
              : "Browse and apply to placement opportunities"}
          </p>
        </div>
        {isAdmin && (
          <Button
            onClick={() => setAddOpen(true)}
            data-ocid="companies.open_modal_button"
          >
            <Plus size={16} className="mr-1.5" />
            Add Company
          </Button>
        )}
      </motion.div>

      {/* Grid */}
      {isLoading ? (
        <div
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"
          data-ocid="companies.loading_state"
        >
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-48" />
          ))}
        </div>
      ) : displayCompanies.length === 0 ? (
        <div
          className="text-center py-20 text-muted-foreground"
          data-ocid="companies.empty_state"
        >
          <Building2 size={40} className="mx-auto mb-3 opacity-30" />
          <p className="font-medium">No companies listed yet</p>
          {isAdmin && (
            <p className="text-sm mt-1">Click "Add Company" to get started</p>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {displayCompanies.map((company, i) => (
            <CompanyCard
              key={company.id.toString()}
              company={company}
              isAdmin={isAdmin}
              onApply={setApplyCompany}
              onDelete={handleDelete}
              onNotify={openNotify}
              index={i}
            />
          ))}
        </div>
      )}

      {/* Add Company Dialog */}
      <Dialog open={addOpen} onOpenChange={setAddOpen}>
        <DialogContent
          className="max-w-lg max-h-[90vh] overflow-y-auto"
          data-ocid="companies.dialog"
        >
          <DialogHeader>
            <DialogTitle>Add Company</DialogTitle>
          </DialogHeader>
          <div className="grid gap-4 py-2">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label>Company Name *</Label>
                <Input
                  data-ocid="companies.name.input"
                  value={form.name}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, name: e.target.value }))
                  }
                  placeholder="e.g. TCS"
                />
              </div>
              <div className="space-y-1">
                <Label>Role *</Label>
                <Input
                  data-ocid="companies.role.input"
                  value={form.role}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, role: e.target.value }))
                  }
                  placeholder="e.g. Software Engineer"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label>Type</Label>
                <Select
                  value={form.appType}
                  onValueChange={(v) => setForm((p) => ({ ...p, appType: v }))}
                >
                  <SelectTrigger data-ocid="companies.type.select">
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
                  data-ocid="companies.ctc.input"
                  value={form.ctc}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, ctc: e.target.value }))
                  }
                  placeholder="e.g. 7 LPA"
                />
              </div>
            </div>
            <div className="space-y-1">
              <Label>Eligibility Criteria</Label>
              <Input
                data-ocid="companies.eligibility.input"
                value={form.eligibilityCriteria}
                onChange={(e) =>
                  setForm((p) => ({
                    ...p,
                    eligibilityCriteria: e.target.value,
                  }))
                }
                placeholder="e.g. CGPA >= 7.0, CSE/IT branches"
              />
            </div>
            <div className="space-y-1">
              <Label>Description</Label>
              <Textarea
                data-ocid="companies.description.textarea"
                value={form.description}
                onChange={(e) =>
                  setForm((p) => ({ ...p, description: e.target.value }))
                }
                placeholder="Brief description of the opportunity"
                rows={2}
              />
            </div>
            <div className="space-y-1">
              <Label>Application Deadline</Label>
              <Input
                type="date"
                data-ocid="companies.deadline.input"
                value={form.deadline}
                onChange={(e) =>
                  setForm((p) => ({ ...p, deadline: e.target.value }))
                }
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setAddOpen(false)}
              data-ocid="companies.cancel_button"
            >
              Cancel
            </Button>
            <Button
              onClick={handleAddCompany}
              disabled={createCompany.isPending}
              data-ocid="companies.submit_button"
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
        <DialogContent className="max-w-md" data-ocid="companies.notify.dialog">
          <DialogHeader>
            <DialogTitle>Notify Students — {notifyCompany?.name}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-1">
              <Label>Message</Label>
              <Textarea
                data-ocid="companies.notify.textarea"
                value={notifyMsg}
                onChange={(e) => setNotifyMsg(e.target.value)}
                rows={4}
                placeholder="Write a message to students..."
              />
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label>Select Recipients</Label>
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-xs h-7"
                  onClick={() =>
                    selectedPrincipals.length === uniqueStudents.length
                      ? setSelectedPrincipals([])
                      : setSelectedPrincipals(uniqueStudents)
                  }
                  data-ocid="companies.notify.toggle"
                >
                  {selectedPrincipals.length === uniqueStudents.length
                    ? "Deselect All"
                    : "Select All"}
                </Button>
              </div>
              {uniqueStudents.length === 0 ? (
                <p className="text-xs text-muted-foreground italic">
                  No students found in applications.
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
                        data-ocid="companies.notify.checkbox"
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
              data-ocid="companies.notify.cancel_button"
            >
              Cancel
            </Button>
            <Button
              onClick={handleSendNotification}
              disabled={sendNotification.isPending}
              data-ocid="companies.notify.confirm_button"
            >
              {sendNotification.isPending && (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              )}
              <Send size={14} className="mr-1.5" />
              Send Notification
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Apply Modal */}
      <ApplicationModal
        open={!!applyCompany}
        onClose={() => setApplyCompany(null)}
        initialCompany={applyCompany?.name}
        initialRole={applyCompany?.role}
      />
    </div>
  );
}
