import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useQueryClient } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { useActor } from "../hooks/useActor";
import { useInternetIdentity } from "../hooks/useInternetIdentity";

export function SettingsPage() {
  const { actor } = useActor();
  const { login, loginStatus, clear, identity } = useInternetIdentity();
  const qc = useQueryClient();
  const [name, setName] = useState("");
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    if (!actor || !name.trim()) return;
    setSaving(true);
    try {
      await actor.saveCallerUserProfile({ name });
      qc.invalidateQueries({ queryKey: ["userProfile"] });
      toast.success("Profile saved");
    } catch {
      toast.error("Failed to save profile");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="p-6 space-y-6 max-w-lg">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Settings</h1>
        <p className="text-sm text-muted-foreground mt-0.5">
          Manage your account
        </p>
      </div>

      <Card className="shadow-card">
        <CardHeader>
          <CardTitle className="text-base font-semibold">Profile</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-1">
            <Label htmlFor="displayName">Display Name</Label>
            <Input
              id="displayName"
              data-ocid="settings.name.input"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your full name"
            />
          </div>
          {identity && (
            <div className="space-y-1">
              <Label>Principal ID</Label>
              <p className="text-xs font-mono text-muted-foreground break-all">
                {identity.getPrincipal().toString()}
              </p>
            </div>
          )}
          <Button
            onClick={handleSave}
            disabled={saving}
            data-ocid="settings.save.submit_button"
          >
            {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Save Profile
          </Button>
        </CardContent>
      </Card>

      <Card className="shadow-card">
        <CardHeader>
          <CardTitle className="text-base font-semibold">
            Authentication
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {loginStatus === "success" ? (
            <div className="flex items-center justify-between">
              <p className="text-sm text-foreground">Logged in</p>
              <Button
                variant="outline"
                onClick={clear}
                data-ocid="settings.logout.button"
              >
                Sign out
              </Button>
            </div>
          ) : (
            <Button onClick={login} data-ocid="settings.login.button">
              {loginStatus === "logging-in" ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : null}
              Sign in with Internet Identity
            </Button>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
