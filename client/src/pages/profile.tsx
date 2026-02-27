import { useState, useEffect } from "react";
import { Layout } from "@/components/layout";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { ShieldAlert, X } from "lucide-react";

export default function ProfilePage() {
  const { user, updateProfile, isUpdatingProfile } = useAuth();
  
  const [fullName, setFullName] = useState("");
  const [bio, setBio] = useState("");
  const [skills, setSkills] = useState<string[]>([]);
  const [newSkill, setNewSkill] = useState("");
  const [startupIdea, setStartupIdea] = useState("");
  const [ideaPrivacy, setIdeaPrivacy] = useState(false); // false = public, true = private

  useEffect(() => {
    if (user) {
      setFullName(user.fullName || "");
      setBio(user.bio || "");
      setSkills(user.skills || []);
      setStartupIdea(user.startupIdea || "");
      setIdeaPrivacy(user.ideaPrivacy === "private");
    }
  }, [user]);

  const handleAddSkill = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && newSkill.trim()) {
      e.preventDefault();
      if (!skills.includes(newSkill.trim())) {
        setSkills([...skills, newSkill.trim()]);
      }
      setNewSkill("");
    }
  };

  const removeSkill = (skillToRemove: string) => {
    setSkills(skills.filter(s => s !== skillToRemove));
  };

  const handleSave = () => {
    updateProfile({
      fullName,
      bio,
      skills,
      startupIdea,
      ideaPrivacy: ideaPrivacy ? "private" : "public"
    });
  };

  if (!user) return null;

  return (
    <Layout>
      <div className="max-w-3xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
        <div>
          <h1 className="text-3xl font-bold font-display text-foreground mb-2">Your Profile</h1>
          <p className="text-muted-foreground">Manage your identity and what you share with the network.</p>
        </div>

        <div className="flex items-center gap-6 p-6 bg-card border rounded-2xl shadow-sm">
          <Avatar className="h-24 w-24 border-4 border-background shadow-md">
            <AvatarImage src={user.avatarUrl || ''} />
            <AvatarFallback className="text-2xl bg-primary/10 text-primary">
              {user.fullName?.charAt(0) || user.username.charAt(0).toUpperCase()}
            </AvatarFallback>
          </Avatar>
          <div className="space-y-1">
            <h2 className="text-2xl font-bold">{user.fullName || user.username}</h2>
            <p className="text-muted-foreground">@{user.username}</p>
            <Button variant="outline" size="sm" className="mt-2 rounded-full">Change Photo</Button>
          </div>
        </div>

        <Card className="rounded-2xl border shadow-sm">
          <CardHeader>
            <CardTitle>Basic Information</CardTitle>
            <CardDescription>Tell founders who you are.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Full Name</Label>
                <Input value={fullName} onChange={e => setFullName(e.target.value)} className="rounded-xl" />
              </div>
              <div className="space-y-2">
                <Label>Username</Label>
                <Input value={user.username} disabled className="rounded-xl bg-muted/50 text-muted-foreground" />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Bio</Label>
              <Textarea value={bio} onChange={e => setBio(e.target.value)} className="resize-none rounded-xl" rows={3} placeholder="I'm a full-stack developer looking for a business co-founder..." />
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-2xl border shadow-sm">
          <CardHeader>
            <CardTitle>Skills & Matching</CardTitle>
            <CardDescription>Add skills to help others find you as a co-founder.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Skills (Press Enter to add)</Label>
              <Input 
                value={newSkill} 
                onChange={e => setNewSkill(e.target.value)} 
                onKeyDown={handleAddSkill}
                placeholder="e.g. React, Marketing, Sales" 
                className="rounded-xl" 
              />
              <div className="flex flex-wrap gap-2 mt-3 pt-2">
                {skills.map(skill => (
                  <Badge key={skill} variant="secondary" className="px-3 py-1 text-sm rounded-full bg-primary/10 text-primary hover:bg-primary/20 border-0">
                    {skill}
                    <button onClick={() => removeSkill(skill)} className="ml-2 hover:text-destructive text-primary/70 focus:outline-none">
                      <X className="w-3 h-3" />
                    </button>
                  </Badge>
                ))}
                {skills.length === 0 && <span className="text-sm text-muted-foreground italic">No skills added yet.</span>}
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-2xl border border-indigo-100 dark:border-indigo-900/50 shadow-sm overflow-hidden">
          <div className="h-1 bg-gradient-to-r from-indigo-500 to-blue-500" />
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <ShieldAlert className="w-5 h-5 text-indigo-500" />
                  Your Main Startup Idea
                </CardTitle>
                <CardDescription className="mt-1">Define your core mission. You can keep this private.</CardDescription>
              </div>
              <div className="flex items-center gap-2 bg-secondary/50 p-2 px-3 rounded-full border">
                <Switch id="idea-privacy" checked={ideaPrivacy} onCheckedChange={setIdeaPrivacy} />
                <Label htmlFor="idea-privacy" className="text-xs font-semibold cursor-pointer">
                  {ideaPrivacy ? "Private (Hidden)" : "Public (Visible)"}
                </Label>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <Textarea 
              value={startupIdea} 
              onChange={e => setStartupIdea(e.target.value)} 
              className="resize-none rounded-xl min-h-[120px] bg-secondary/20" 
              placeholder="Describe your startup idea. Be as detailed as you feel comfortable with." 
            />
          </CardContent>
        </Card>

        <div className="flex justify-end pt-4 border-t">
          <Button size="lg" onClick={handleSave} disabled={isUpdatingProfile} className="rounded-xl px-8 shadow-lg">
            {isUpdatingProfile ? "Saving..." : "Save Changes"}
          </Button>
        </div>
      </div>
    </Layout>
  );
}
