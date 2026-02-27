import { Layout } from "@/components/layout";
import { useCommunity, useCommunityMembers } from "@/hooks/use-communities";
import { usePosts, useCreatePost } from "@/hooks/use-posts";
import { useAuth } from "@/hooks/use-auth";
import { useParams } from "wouter";
import { Button } from "@/components/ui/button";
import { PostCard } from "@/components/post-card";
import { Textarea } from "@/components/ui/textarea";
import { Shield, Users, Lock, Unlock } from "lucide-react";
import { useState } from "react";

export default function CommunityDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  
  const { data: community, isLoading: isCommLoading } = useCommunity(id || "");
  const { data: members, isLoading: isMembersLoading } = useCommunityMembers(id || "");
  const { data: posts, isLoading: isPostsLoading } = usePosts(id);
  
  const { mutate: createPost, isPending: isCreating } = useCreatePost();
  const [content, setContent] = useState("");

  const isMember = members?.some(m => m.userId === user?.id);

  const handleCreatePost = () => {
    if (!content.trim() || !user || !id) return;
    createPost({ 
      content, 
      authorId: user.id,
      communityId: parseInt(id),
      privacy: community?.isPrivate ? "private" : "public"
    }, {
      onSuccess: () => setContent("")
    });
  };

  if (isCommLoading) return <Layout><div className="animate-pulse h-40 bg-muted rounded-2xl"></div></Layout>;
  if (!community) return <Layout><div className="text-center py-20">Community not found</div></Layout>;

  return (
    <Layout>
      <div className="bg-card border rounded-3xl overflow-hidden shadow-sm mb-8">
        <div className="h-32 bg-gradient-to-r from-primary/10 via-accent/10 to-primary/10 relative">
           <div className="absolute -bottom-6 left-8 w-16 h-16 bg-background rounded-2xl border-2 flex items-center justify-center shadow-sm text-primary">
             {community.isPrivate ? <Lock className="w-8 h-8" /> : <Unlock className="w-8 h-8" />}
           </div>
        </div>
        <div className="pt-10 px-8 pb-8">
          <div className="flex justify-between items-start">
            <div>
              <h1 className="text-3xl font-bold font-display text-foreground mb-2">{community.name}</h1>
              <p className="text-muted-foreground max-w-2xl text-lg leading-relaxed">{community.description}</p>
            </div>
            {!isMember && (
              <Button size="lg" className="rounded-xl shadow-md">Join Community</Button>
            )}
          </div>
          
          <div className="flex gap-6 mt-6 pt-6 border-t text-sm font-medium">
            <div className="flex items-center gap-2 text-muted-foreground">
              <Users className="w-4 h-4" /> {members?.length || 0} Members
            </div>
            <div className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400">
              <Shield className="w-4 h-4" /> {community.isPrivate ? "Private & Secure" : "Public Hub"}
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          {isMember ? (
            <div className="bg-card border rounded-2xl p-5 shadow-sm">
              <Textarea 
                placeholder={`Share an idea in ${community.name}...`}
                className="resize-none border-0 bg-secondary/50 rounded-xl p-4 min-h-[100px] mb-4 text-base"
                value={content}
                onChange={(e) => setContent(e.target.value)}
              />
              <div className="flex justify-between items-center">
                <div className="text-xs text-muted-foreground flex items-center gap-2">
                  <Shield className="w-4 h-4 text-primary" /> Idea will be timestamped
                </div>
                <Button 
                  onClick={handleCreatePost} 
                  disabled={isCreating || !content.trim()}
                  className="rounded-full px-6"
                >
                  Post to Community
                </Button>
              </div>
            </div>
          ) : (
            <div className="bg-secondary/50 border rounded-2xl p-8 text-center text-muted-foreground">
              <Lock className="w-12 h-12 mx-auto mb-4 opacity-20" />
              <h3 className="text-lg font-semibold text-foreground mb-1">Join to post</h3>
              <p>You must be a member of this community to share ideas here.</p>
            </div>
          )}

          <div className="space-y-6">
            <h2 className="font-bold text-xl font-display mt-8 mb-4">Community Feed</h2>
            {isPostsLoading ? (
              <div className="animate-pulse h-32 bg-muted rounded-2xl"></div>
            ) : posts?.length === 0 ? (
              <div className="text-center py-10 text-muted-foreground border border-dashed rounded-2xl bg-card">
                No posts in this community yet.
              </div>
            ) : (
              posts?.map((post) => <PostCard key={post.id} post={post} />)
            )}
          </div>
        </div>

        <div className="hidden lg:block space-y-6">
           <div className="bg-card border rounded-2xl p-5 shadow-sm">
             <h3 className="font-bold font-display mb-4 text-lg flex items-center gap-2">
               <Users className="w-5 h-5 text-primary" /> Members
             </h3>
             <div className="space-y-3">
               {isMembersLoading ? (
                 <div className="animate-pulse h-10 bg-muted rounded-xl"></div>
               ) : (
                 members?.map(member => (
                   <div key={member.id} className="flex items-center gap-3 p-2 rounded-xl hover:bg-secondary transition-colors">
                     <div className="w-8 h-8 rounded-full bg-primary/20 text-primary flex items-center justify-center font-bold text-xs">
                       {member.user?.username?.charAt(0).toUpperCase() || 'U'}
                     </div>
                     <div className="flex-1 min-w-0">
                       <p className="text-sm font-semibold truncate">{member.user?.username || 'User'}</p>
                       <p className="text-[10px] text-muted-foreground capitalize">{member.role}</p>
                     </div>
                   </div>
                 ))
               )}
             </div>
           </div>
        </div>
      </div>
    </Layout>
  );
}
