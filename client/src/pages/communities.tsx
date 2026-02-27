import { useState } from "react";
import { Layout } from "@/components/layout";
import { useCommunities, useCreateCommunity, useJoinCommunity } from "@/hooks/use-communities";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card";
import { Users, Plus, Shield, Globe } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/hooks/use-auth";
import { Link } from "wouter";

export default function CommunitiesPage() {
  const { user } = useAuth();
  const { data: communities, isLoading } = useCommunities();
  const { mutate: createCommunity, isPending: isCreating } = useCreateCommunity();
  const { mutate: joinCommunity } = useJoinCommunity();

  const [isOpen, setIsOpen] = useState(false);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [isPrivate, setIsPrivate] = useState(false);

  const handleCreate = () => {
    if (!name || !description || !user) return;
    createCommunity({ name, description, isPrivate, creatorId: user.id }, {
      onSuccess: () => {
        setIsOpen(false);
        setName("");
        setDescription("");
      }
    });
  };

  return (
    <Layout>
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-bold font-display text-foreground mb-2">Communities</h1>
          <p className="text-muted-foreground">Join hubs of innovation or create your own safe space.</p>
        </div>

        <Dialog open={isOpen} onOpenChange={setIsOpen}>
          <DialogTrigger asChild>
            <Button className="rounded-xl shadow-md">
              <Plus className="w-4 h-4 mr-2" /> Create Community
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px] rounded-2xl">
            <DialogHeader>
              <DialogTitle>Create a Community</DialogTitle>
              <DialogDescription>Start a new hub for founders. You can make it private for stealth ideas.</DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="name">Name</Label>
                <Input id="name" value={name} onChange={e => setName(e.target.value)} placeholder="e.g. AI SaaS Builders" className="rounded-xl" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="desc">Description</Label>
                <Textarea id="desc" value={description} onChange={e => setDescription(e.target.value)} placeholder="What is this community about?" className="resize-none rounded-xl" />
              </div>
              <div className="flex items-center space-x-2 bg-secondary/50 p-4 rounded-xl border border-border/50">
                <Switch id="private" checked={isPrivate} onCheckedChange={setIsPrivate} />
                <div className="flex-1 space-y-1">
                  <Label htmlFor="private" className="font-semibold flex items-center gap-2">
                    <Shield className="w-4 h-4 text-primary" /> Private Community
                  </Label>
                  <p className="text-xs text-muted-foreground">Only invited members can view posts and participate.</p>
                </div>
              </div>
            </div>
            <Button onClick={handleCreate} disabled={isCreating || !name || !description} className="w-full rounded-xl h-12">
              {isCreating ? "Creating..." : "Create Community"}
            </Button>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {isLoading ? (
           [1, 2, 3, 4].map(i => (
             <Card key={i} className="rounded-2xl overflow-hidden border">
               <div className="h-24 bg-muted animate-pulse" />
               <CardContent className="pt-6">
                 <div className="h-6 w-2/3 bg-muted rounded mb-2 animate-pulse" />
                 <div className="h-4 w-full bg-muted rounded animate-pulse" />
               </CardContent>
             </Card>
           ))
        ) : communities?.length === 0 ? (
          <div className="col-span-full text-center py-20 text-muted-foreground border border-dashed rounded-2xl bg-card">
            <Users className="w-12 h-12 mx-auto mb-4 opacity-20" />
            <p>No communities found. Be the first to create one!</p>
          </div>
        ) : (
          communities?.map(community => (
            <Card key={community.id} className="rounded-2xl overflow-hidden hover-lift flex flex-col h-full">
              <div className="h-24 bg-gradient-to-r from-primary/20 to-accent/20 border-b relative">
                <div className="absolute -bottom-5 left-6 w-12 h-12 bg-background rounded-xl border flex items-center justify-center shadow-sm">
                  {community.isPrivate ? <Shield className="text-indigo-500 w-6 h-6" /> : <Globe className="text-emerald-500 w-6 h-6" />}
                </div>
              </div>
              <CardHeader className="pt-8 pb-3">
                <CardTitle className="text-xl line-clamp-1">{community.name}</CardTitle>
                <CardDescription className="flex items-center gap-1 text-xs font-medium">
                  {community.isPrivate ? "Private Hub" : "Public Community"}
                </CardDescription>
              </CardHeader>
              <CardContent className="flex-1">
                <p className="text-sm text-muted-foreground line-clamp-3">{community.description}</p>
              </CardContent>
              <CardFooter className="pt-4 border-t bg-secondary/20 flex gap-2">
                <Button className="w-full rounded-xl" variant="secondary" onClick={() => joinCommunity(community.id)}>
                  Join
                </Button>
                <Link href={`/communities/${community.id}`} className="w-full">
                  <Button className="w-full rounded-xl" variant="outline">
                    View
                  </Button>
                </Link>
              </CardFooter>
            </Card>
          ))
        )}
      </div>
    </Layout>
  );
}
