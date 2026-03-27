import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  BarChart3,
  Calendar,
  GraduationCap,
  Kanban,
  KeyRound,
  Loader2,
  ShieldCheck,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { useInternetIdentity } from "../hooks/useInternetIdentity";

const features = [
  {
    icon: BarChart3,
    title: "Dashboard Analytics",
    description:
      "Track your application pipeline with visual insights and progress metrics.",
  },
  {
    icon: Kanban,
    title: "Kanban Pipeline",
    description:
      "Visualize every stage — from applied to offer — in a drag-friendly board.",
  },
  {
    icon: Calendar,
    title: "Interview Scheduling",
    description:
      "Keep track of interview dates, times, and follow-up reminders.",
  },
];

const roles = [
  {
    id: "student" as const,
    icon: GraduationCap,
    label: "Student",
    description:
      "Track your applications, browse companies, and manage your placement pipeline.",
  },
  {
    id: "admin" as const,
    icon: ShieldCheck,
    label: "Admin",
    description:
      "Manage companies, notify students, and oversee placement activities.",
  },
];

type Role = "student" | "admin";

export function LoginPage() {
  const { login, loginStatus } = useInternetIdentity();
  const isLoading = loginStatus === "logging-in";
  const [forgotOpen, setForgotOpen] = useState(false);
  const [selectedRole, setSelectedRole] = useState<Role | null>(null);

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Hero section */}
      <div className="flex-1 flex flex-col items-center justify-center px-6 py-16">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          className="text-center max-w-lg w-full"
        >
          {/* Brand */}
          <div className="flex items-center justify-center gap-3 mb-6">
            <div className="w-14 h-14 rounded-2xl bg-primary flex items-center justify-center shadow-lg">
              <GraduationCap className="w-8 h-8 text-primary-foreground" />
            </div>
            <span className="text-4xl font-bold tracking-tight text-foreground">
              Trackr
            </span>
          </div>

          <h1 className="text-2xl font-semibold text-foreground mb-3">
            Manage your placement pipeline
          </h1>
          <p className="text-muted-foreground text-base mb-8 leading-relaxed">
            Stay on top of every internship and job application — from first
            reach-out to final offer.
          </p>

          {/* Role Selection Cards */}
          <p className="text-sm font-medium text-muted-foreground mb-4 uppercase tracking-wide">
            Sign in as
          </p>
          <div className="grid grid-cols-2 gap-4 mb-6">
            {roles.map((role, i) => (
              <motion.button
                key={role.id}
                type="button"
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.1 + i * 0.1 }}
                onClick={() => setSelectedRole(role.id)}
                data-ocid={`login.${role.id}.button`}
                className={[
                  "relative flex flex-col items-center gap-3 p-6 rounded-2xl border-2 text-center transition-all duration-200 cursor-pointer bg-card hover:bg-accent",
                  selectedRole === role.id
                    ? "border-primary ring-2 ring-primary ring-offset-2 ring-offset-background shadow-md"
                    : "border-border hover:border-primary/50",
                ].join(" ")}
              >
                <div
                  className={[
                    "w-12 h-12 rounded-xl flex items-center justify-center transition-colors",
                    selectedRole === role.id
                      ? "bg-primary text-primary-foreground"
                      : "bg-primary/10 text-primary",
                  ].join(" ")}
                >
                  <role.icon className="w-6 h-6" />
                </div>
                <div>
                  <p className="font-semibold text-foreground text-base">
                    {role.label}
                  </p>
                  <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
                    {role.description}
                  </p>
                </div>
                {selectedRole === role.id && (
                  <motion.div
                    layoutId="role-check"
                    className="absolute top-3 right-3 w-5 h-5 rounded-full bg-primary flex items-center justify-center"
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                  >
                    <svg
                      aria-label="Selected"
                      role="img"
                      className="w-3 h-3 text-primary-foreground"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={3}
                        d="M5 13l4 4L19 7"
                      />
                    </svg>
                  </motion.div>
                )}
              </motion.button>
            ))}
          </div>

          {/* CTA Buttons */}
          <AnimatePresence>
            {selectedRole && (
              <motion.div
                key="signin-btn"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.25 }}
                className="mb-4"
              >
                <Button
                  size="lg"
                  onClick={login}
                  disabled={isLoading}
                  className="w-full font-semibold text-base"
                  data-ocid="login.primary_button"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Signing
                      in…
                    </>
                  ) : (
                    `Sign In as ${selectedRole === "student" ? "Student" : "Admin"}`
                  )}
                </Button>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="flex gap-3 justify-center">
            <Button
              size="default"
              variant="outline"
              onClick={login}
              disabled={isLoading}
              className="px-6 font-semibold"
              data-ocid="signup.button"
            >
              Sign Up
            </Button>
          </div>

          {/* Forgot Password */}
          <div className="mt-5">
            <button
              type="button"
              onClick={() => setForgotOpen(true)}
              className="text-sm text-muted-foreground hover:text-primary underline underline-offset-2 transition-colors"
              data-ocid="login.forgot_password.button"
            >
              Forgot Password?
            </button>
          </div>
        </motion.div>

        {/* Feature Cards */}
        <motion.div
          initial={{ opacity: 0, y: 32 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2, ease: "easeOut" }}
          className="mt-16 grid grid-cols-1 sm:grid-cols-3 gap-6 max-w-3xl w-full"
        >
          {features.map((f, i) => (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.3 + i * 0.1 }}
              className="bg-card border border-border rounded-xl p-6 text-left shadow-sm"
            >
              <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                <f.icon className="w-5 h-5 text-primary" />
              </div>
              <h3 className="font-semibold text-foreground mb-1">{f.title}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                {f.description}
              </p>
            </motion.div>
          ))}
        </motion.div>
      </div>

      {/* Footer */}
      <footer className="py-6 text-center text-sm text-muted-foreground border-t border-border">
        © {new Date().getFullYear()}. Built with love using{" "}
        <a
          href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
          target="_blank"
          rel="noopener noreferrer"
          className="underline underline-offset-2 hover:text-foreground transition-colors"
        >
          caffeine.ai
        </a>
      </footer>

      {/* Forgot Password Dialog */}
      <Dialog open={forgotOpen} onOpenChange={setForgotOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                <KeyRound className="w-5 h-5 text-primary" />
              </div>
              <DialogTitle>Forgot Password?</DialogTitle>
            </div>
            <DialogDescription className="text-left leading-relaxed">
              This app uses <strong>Internet Identity</strong> — a secure,
              passwordless authentication system. There is no password to reset.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3 text-sm text-muted-foreground">
            <p>
              To recover access to your account, open Internet Identity and use
              your registered recovery phrase or a backup device you previously
              set up.
            </p>
            <p>
              If you have not set up recovery options, you may need to create a
              new identity.
            </p>
          </div>
          <div className="mt-4 flex gap-3">
            <Button
              className="flex-1"
              onClick={() => {
                setForgotOpen(false);
                login();
              }}
              data-ocid="login.forgot_password.confirm_button"
            >
              Sign In with Internet Identity
            </Button>
            <Button
              variant="outline"
              onClick={() => setForgotOpen(false)}
              data-ocid="login.forgot_password.close_button"
            >
              Close
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
