import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CalendarClock } from "lucide-react";
import { StatusBadge } from "../components/StatusBadge";
import { SAMPLE_APPLICATIONS } from "../data/sampleApplications";
import { useApplications } from "../hooks/useQueries";

export function CalendarPage() {
  const { data: applications } = useApplications();
  const apps =
    applications && applications.length > 0
      ? applications
      : SAMPLE_APPLICATIONS;

  const withDates = apps
    .filter((a) => a.interviewDate)
    .sort((a, b) => (a.interviewDate! > b.interviewDate! ? 1 : -1));

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">
          Interview Calendar
        </h1>
        <p className="text-sm text-muted-foreground mt-0.5">
          Scheduled interviews and follow-ups
        </p>
      </div>

      <Card className="shadow-card">
        <CardHeader>
          <CardTitle className="text-base font-semibold">
            Upcoming Interviews
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {withDates.length === 0 ? (
            <div className="py-12 text-center" data-ocid="calendar.empty_state">
              <CalendarClock
                size={40}
                className="mx-auto text-muted-foreground/40 mb-3"
              />
              <p className="text-sm text-muted-foreground">
                No interviews scheduled yet.
              </p>
            </div>
          ) : (
            withDates.map((app, i) => (
              <div
                key={app.id.toString()}
                className="flex items-center gap-4 p-3 rounded-lg border border-border bg-card hover:bg-muted/20 transition-colors"
                data-ocid={`calendar.item.${i + 1}`}
              >
                <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
                  <CalendarClock size={20} className="text-primary" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-sm text-foreground">
                    {app.company}
                  </p>
                  <p className="text-xs text-muted-foreground">{app.role}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-medium text-foreground">
                    {app.interviewDate}
                  </p>
                  <StatusBadge status={app.status} />
                </div>
              </div>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
}
