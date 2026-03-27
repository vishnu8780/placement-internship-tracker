import { Button } from "@/components/ui/button";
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
import { Textarea } from "@/components/ui/textarea";
import { Loader2 } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import {
  useCreateApplication,
  useUpdateApplication,
} from "../hooks/useQueries";
import type { AppStatus, ApplicationData } from "../types/application";
import { ALL_STATUSES, STATUS_LABELS } from "../types/application";

interface ApplicationModalProps {
  open: boolean;
  onClose: () => void;
  editApp?: ApplicationData | null;
  initialCompany?: string;
  initialRole?: string;
}

const DEFAULT_FORM = {
  company: "",
  role: "",
  appType: "Internship",
  status: "applied" as AppStatus,
  appliedDate: new Date().toISOString().slice(0, 10),
  interviewDate: "",
  contactName: "",
  contactEmail: "",
  notes: "",
};

export function ApplicationModal({
  open,
  onClose,
  editApp,
  initialCompany,
  initialRole,
}: ApplicationModalProps) {
  const [form, setForm] = useState(DEFAULT_FORM);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const create = useCreateApplication();
  const update = useUpdateApplication();

  useEffect(() => {
    if (!open) return;
    if (editApp) {
      setForm({
        company: editApp.company,
        role: editApp.role,
        appType: editApp.appType,
        status: editApp.status,
        appliedDate: editApp.appliedDate,
        interviewDate: editApp.interviewDate ?? "",
        contactName: editApp.contactName,
        contactEmail: editApp.contactEmail,
        notes: editApp.notes,
      });
    } else {
      setForm({
        ...DEFAULT_FORM,
        company: initialCompany ?? "",
        role: initialRole ?? "",
      });
    }
    setErrors({});
  }, [editApp, open, initialCompany, initialRole]);

  const validate = () => {
    const e: Record<string, string> = {};
    if (!form.company.trim()) e.company = "Company name is required";
    if (!form.role.trim()) e.role = "Role is required";
    return e;
  };

  const handleSubmit = async () => {
    const e = validate();
    if (Object.keys(e).length) {
      setErrors(e);
      return;
    }
    try {
      const payload = {
        ...form,
        interviewDate: form.interviewDate || undefined,
      };
      if (editApp) {
        await update.mutateAsync({ id: editApp.id, data: payload });
        toast.success("Application updated");
      } else {
        await create.mutateAsync(payload);
        toast.success("Application added");
      }
      onClose();
    } catch {
      toast.error("Something went wrong");
    }
  };

  const isPending = create.isPending || update.isPending;

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent
        className="max-w-lg max-h-[90vh] overflow-y-auto"
        data-ocid="app.modal"
      >
        <DialogHeader>
          <DialogTitle>
            {editApp ? "Edit Application" : "Add Application"}
          </DialogTitle>
        </DialogHeader>

        <div className="grid gap-4 py-2">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label htmlFor="company">Company *</Label>
              <Input
                id="company"
                data-ocid="app.company.input"
                value={form.company}
                onChange={(e) =>
                  setForm((p) => ({ ...p, company: e.target.value }))
                }
                placeholder="e.g. Google"
              />
              {errors.company && (
                <p
                  className="text-xs text-destructive"
                  data-ocid="app.company.error_state"
                >
                  {errors.company}
                </p>
              )}
            </div>
            <div className="space-y-1">
              <Label htmlFor="role">Role *</Label>
              <Input
                id="role"
                data-ocid="app.role.input"
                value={form.role}
                onChange={(e) =>
                  setForm((p) => ({ ...p, role: e.target.value }))
                }
                placeholder="e.g. SWE Intern"
              />
              {errors.role && (
                <p
                  className="text-xs text-destructive"
                  data-ocid="app.role.error_state"
                >
                  {errors.role}
                </p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label>Type</Label>
              <Select
                value={form.appType}
                onValueChange={(v) => setForm((p) => ({ ...p, appType: v }))}
              >
                <SelectTrigger data-ocid="app.type.select">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Internship">Internship</SelectItem>
                  <SelectItem value="Full-time">Full-time</SelectItem>
                  <SelectItem value="Part-time">Part-time</SelectItem>
                  <SelectItem value="Contract">Contract</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <Label>Status</Label>
              <Select
                value={form.status}
                onValueChange={(v) =>
                  setForm((p) => ({ ...p, status: v as AppStatus }))
                }
              >
                <SelectTrigger data-ocid="app.status.select">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {ALL_STATUSES.map((s) => (
                    <SelectItem key={s} value={s}>
                      {STATUS_LABELS[s]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label htmlFor="appliedDate">Applied Date</Label>
              <Input
                id="appliedDate"
                data-ocid="app.applied_date.input"
                type="date"
                value={form.appliedDate}
                onChange={(e) =>
                  setForm((p) => ({ ...p, appliedDate: e.target.value }))
                }
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="interviewDate">Interview Date</Label>
              <Input
                id="interviewDate"
                data-ocid="app.interview_date.input"
                type="date"
                value={form.interviewDate}
                onChange={(e) =>
                  setForm((p) => ({ ...p, interviewDate: e.target.value }))
                }
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label htmlFor="contactName">Contact Name</Label>
              <Input
                id="contactName"
                data-ocid="app.contact_name.input"
                value={form.contactName}
                onChange={(e) =>
                  setForm((p) => ({ ...p, contactName: e.target.value }))
                }
                placeholder="Recruiter name"
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="contactEmail">Contact Email</Label>
              <Input
                id="contactEmail"
                data-ocid="app.contact_email.input"
                type="email"
                value={form.contactEmail}
                onChange={(e) =>
                  setForm((p) => ({ ...p, contactEmail: e.target.value }))
                }
                placeholder="recruiter@company.com"
              />
            </div>
          </div>

          <div className="space-y-1">
            <Label htmlFor="notes">Notes</Label>
            <Textarea
              id="notes"
              data-ocid="app.notes.textarea"
              value={form.notes}
              onChange={(e) =>
                setForm((p) => ({ ...p, notes: e.target.value }))
              }
              placeholder="Any notes about this application..."
              rows={3}
            />
          </div>
        </div>

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            data-ocid="app.cancel_button"
          >
            Cancel
          </Button>
          <Button
            type="button"
            onClick={handleSubmit}
            disabled={isPending}
            data-ocid="app.submit_button"
          >
            {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {editApp ? "Update" : "Add Application"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
