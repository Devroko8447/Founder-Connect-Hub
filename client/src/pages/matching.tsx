import { Layout } from "@/components/layout";
import { useUsers } from "@/hooks/use-users";
import { useAuth } from "@/hooks/use-auth";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { MessageSquare, Zap, Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { useState } from "react";
import { Link } from "wouter";

export default function MatchingPage() {
  const { user: currentUser } = useAuth();
  const { data: users, isLoading } = useUsers();
  const [search, setSearch] = useState("");

  // Simple client-side filtering. In a real app, this would be a complex backend query
  // prioritizing complimentary skills.
  const filteredUsers = users?.filter(u => 
    u.id !== currentUser?.id && 
    (u.fullName?.toLowerCase().includes(search.toLowerCase()) || 
     u.username.toLowerCase().includes(search.toLowerCase()) ||
     u.skills?.some(s => s.toLowerCase().includes(search.toLowerCase())))
  );

  return (
    <Layout>
      <div className="mb-8">
        <h1 className="text-3xl font-bold font-display text-foreground mb-2 flex items-center gap-3">
          <Zap className="text-accent w-8 h-8" />
          Founder Matching
        </h1>
        <p className="text-muted-foreground">Find co-founders with complementary skills to build your vision.</p>
      </div>

      <div className="relative mb-8 max-w-xl">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground w-5 h-5" />
        <Input 
          placeholder="Search by name or skill (e.g. Marketing, React)..." 
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-10 h-12 rounded-xl bg-card border-border/60 shadow-sm text-base"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {isLoading ? (
          [1, 2, 3].map(i => (
            <Card key={i} className="rounded-2xl overflow-hidden border">
              <div className="p-6">
                <div className="flex items-center gap-4 mb-4">
                  <div className="h-16 w-16 bg-muted rounded-full animate-pulse" />
                  <div className="space-y-2">
                    <div className="h-5 w-32 bg-muted rounded animate-pulse" />
                    <div className="h-4 w-20 bg-muted rounded animate-pulse" />
                  </div>
                </div>
                <div className="h-20 w-full bg-muted rounded mb-4 animate-pulse" />
              </div>
            </Card>
          ))
        ) : filteredUsers?.length === 0 ? (
          <div className="col-span-full text-center py-20 text-muted-foreground">
            <p>No founders found matching your criteria.</p>
          </div>
        ) : (
          filteredUsers?.map(user => (
            <Card key={user.id} className="rounded-2xl overflow-hidden hover-lift flex flex-col h-full border-border/60">
              <CardContent className="p-6 flex-1 flex flex-col">
                <div className="flex items-start gap-4 mb-4">
                  <Avatar className="h-16 w-16 border-2 shadow-sm">
                    <AvatarImage src={user.avatarUrl || ''} />
                    <AvatarFallback className="bg-primary/10 text-primary text-xl font-semibold">
                      {user.fullName?.charAt(0) || user.username.charAt(0).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <h3 className="font-bold text-lg leading-tight">{user.fullName || user.username}</h3>
                    <p className="text-sm text-muted-foreground">@{user.username}</p>
                  </div>
                </div>
                
                <p className="text-sm text-foreground/80 mb-4 line-clamp-3 flex-1">
                  {user.bio || <span className="italic text-muted-foreground">No bio provided.</span>}
                </p>

                <div className="mb-6">
                  <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">Skills</div>
                  <div className="flex flex-wrap gap-1.5">
                    {user.skills?.length ? user.skills.slice(0, 4).map(skill => (
                      <Badge key={skill} variant="secondary" className="font-medium bg-accent/10 text-accent-foreground border-0">
                        {skill}
                      </Badge>
                    )) : <span className="text-xs text-muted-foreground">Not specified</span>}
                    {(user.skills?.length || 0) > 4 && (
                      <Badge variant="outline" className="text-xs border-dashed">+{user.skills!.length - 4}</Badge>
                    )}
                  </div>
                </div>

                <div className="mt-auto pt-4 border-t">
                  <Link href={`/chat?user=${user.id}`} className="w-full">
                    <Button className="w-full rounded-xl bg-secondary hover:bg-primary hover:text-primary-foreground text-foreground transition-colors group">
                      <MessageSquare className="w-4 h-4 mr-2 group-hover:scale-110 transition-transform" />
                      Message Founder
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </Layout>
  );
}
