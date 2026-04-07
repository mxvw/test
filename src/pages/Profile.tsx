import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { getProfile, updateProfile, uploadAvatar, getUserStats } from "@/lib/supabase-helpers";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { Camera, CheckCircle, XCircle, FileText, Save } from "lucide-react";

interface ProfileData {
  display_name: string | null;
  bio: string | null;
  avatar_url: string | null;
}

export default function Profile() {
  const { userId } = useParams<{ userId: string }>();
  const { user } = useAuth();
  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [stats, setStats] = useState({ totalTests: 0, totalCorrect: 0, totalIncorrect: 0 });
  const [editing, setEditing] = useState(false);
  const [displayName, setDisplayName] = useState("");
  const [bio, setBio] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const isOwnProfile = user?.id === userId;

  useEffect(() => {
    async function load() {
      if (!userId) return;
      setLoading(true);
      const [profileRes, statsRes] = await Promise.all([
        getProfile(userId),
        getUserStats(userId),
      ]);
      if (profileRes.data) {
        setProfile(profileRes.data);
        setDisplayName(profileRes.data.display_name || "");
        setBio(profileRes.data.bio || "");
      }
      setStats(statsRes);
      setLoading(false);
    }
    load();
  }, [userId]);

  const handleSave = async () => {
    if (!userId) return;
    setSaving(true);
    const { error } = await updateProfile(userId, { display_name: displayName, bio });
    setSaving(false);
    if (error) {
      toast.error("Failed to update profile");
    } else {
      toast.success("Profile updated!");
      setProfile(prev => prev ? { ...prev, display_name: displayName, bio } : prev);
      setEditing(false);
    }
  };

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !userId) return;
    const { url, error } = await uploadAvatar(userId, file);
    if (error) {
      toast.error("Failed to upload avatar");
    } else if (url) {
      await updateProfile(userId, { avatar_url: url });
      setProfile(prev => prev ? { ...prev, avatar_url: url } : prev);
      toast.success("Avatar updated!");
    }
  };

  if (loading) return <div className="flex min-h-[60vh] items-center justify-center text-muted-foreground">Loading profile...</div>;
  if (!profile) return <div className="flex min-h-[60vh] items-center justify-center text-muted-foreground">Profile not found</div>;

  return (
    <div className="container mx-auto px-4 py-10">
      <div className="mx-auto max-w-2xl">
        {/* Avatar & Name */}
        <div className="flex flex-col items-center rounded-2xl bg-card p-8 shadow-elevated">
          <div className="relative">
            <div className="h-24 w-24 overflow-hidden rounded-full bg-muted">
              {profile.avatar_url ? (
                <img src={profile.avatar_url} alt="Avatar" className="h-full w-full object-cover" />
              ) : (
                <div className="flex h-full w-full items-center justify-center font-display text-3xl font-bold text-muted-foreground">
                  {(profile.display_name || "?")[0].toUpperCase()}
                </div>
              )}
            </div>
            {isOwnProfile && (
              <label className="absolute -bottom-1 -right-1 cursor-pointer rounded-full bg-primary p-2 text-primary-foreground shadow-md hover:opacity-90">
                <Camera className="h-4 w-4" />
                <input type="file" accept="image/*" className="hidden" onChange={handleAvatarUpload} />
              </label>
            )}
          </div>

          {editing ? (
            <div className="mt-4 w-full space-y-3">
              <div>
                <Label>Display Name</Label>
                <Input value={displayName} onChange={e => setDisplayName(e.target.value)} />
              </div>
              <div>
                <Label>About Me</Label>
                <Textarea value={bio} onChange={e => setBio(e.target.value)} placeholder="Tell us about yourself..." rows={3} />
              </div>
              <div className="flex gap-2">
                <Button onClick={handleSave} disabled={saving} className="gap-2">
                  <Save className="h-4 w-4" /> {saving ? "Saving..." : "Save"}
                </Button>
                <Button variant="ghost" onClick={() => setEditing(false)}>Cancel</Button>
              </div>
            </div>
          ) : (
            <>
              <h1 className="mt-4 font-display text-2xl font-bold">{profile.display_name || "Anonymous"}</h1>
              <p className="mt-1 text-center text-muted-foreground">{profile.bio || "No bio yet"}</p>
              {isOwnProfile && (
                <Button variant="outline" size="sm" className="mt-3" onClick={() => setEditing(true)}>
                  Edit Profile
                </Button>
              )}
            </>
          )}
        </div>

        {/* Stats */}
        <div className="mt-6 grid grid-cols-3 gap-4">
          <StatCard icon={<FileText className="h-6 w-6 text-primary" />} value={stats.totalTests} label="Tests Taken" />
          <StatCard icon={<CheckCircle className="h-6 w-6 text-primary" />} value={stats.totalCorrect} label="Correct" />
          <StatCard icon={<XCircle className="h-6 w-6 text-destructive" />} value={stats.totalIncorrect} label="Incorrect" />
        </div>
      </div>
    </div>
  );
}

function StatCard({ icon, value, label }: { icon: React.ReactNode; value: number; label: string }) {
  return (
    <div className="flex flex-col items-center rounded-xl bg-card p-5 shadow-card">
      {icon}
      <p className="mt-2 font-display text-2xl font-bold">{value}</p>
      <p className="text-xs text-muted-foreground">{label}</p>
    </div>
  );
}
