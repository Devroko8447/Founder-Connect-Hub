import { useState } from "react";
import { Layout } from "@/components/layout";
import { PostCard } from "@/components/post-card";
import { usePosts, useCreatePost } from "@/hooks/use-posts";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Shield, Sparkles, Image as ImageIcon } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

export default function Dashboard() {
  const { user } = useAuth();
  const { data: posts, isLoading } = usePosts();
  const { mutate: createPost, isPending: isCreating } = useCreatePost();
  
  const [content, setContent] = useState("");

  const handleCreatePost = () => {
    if (!content.trim() || !user) return;
    createPost({ 
      content, 
      authorId: user.id,
      privacy: "public" // Default for main feed
    }, {
      onSuccess: () => setContent("")
    });
  };

  return (
    <Layout>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-card border rounded-2xl p-4 shadow-sm">
            <div className="flex gap-4">
              <Avatar className="h-12 w-12 border shadow-sm">
                <AvatarImage src={user?.avatarUrl || ''} />
                <AvatarFallback className="bg-primary/10 text-primary">
                  {user?.fullName?.charAt(0) || user?.username.charAt(0).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1 space-y-3">
                <Textarea 
                  placeholder="Share a startup idea safely. You'll be marked as the Original Creator..." 
                  className="resize-none border-0 bg-secondary/50 rounded-xl p-4 min-h-[100px] focus-visible:ring-1 text-base"
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                />
                <div className="flex items-center justify-between pt-2 border-t">
                  <div className="flex gap-2 text-muted-foreground">
                    <Button variant="ghost" size="sm" className="rounded-full px-3 text-xs font-medium">
                      <ImageIcon className="w-4 h-4 mr-2" /> Add Image
                    </Button>
                    <div className="flex items-center text-xs text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/30 px-3 py-1.5 rounded-full font-medium">
                      <Shield className="w-3 h-3 mr-1.5" /> Idea Protected
                    </div>
                  </div>
                  <Button 
                    className="rounded-full px-6 shadow-md shadow-primary/20 hover:shadow-lg transition-all"
                    onClick={handleCreatePost}
                    disabled={isCreating || !content.trim()}
                  >
                    {isCreating ? "Posting..." : "Share Idea"}
                  </Button>
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-6">
            {isLoading ? (
              [1, 2, 3].map(i => (
                <div key={i} className="bg-card border rounded-2xl p-5 space-y-4">
                  <div className="flex items-center gap-3">
                    <Skeleton className="h-10 w-10 rounded-full" />
                    <div className="space-y-2">
                      <Skeleton className="h-4 w-32" />
                      <Skeleton className="h-3 w-24" />
                    </div>
                  </div>
                  <Skeleton className="h-24 w-full" />
                </div>
              ))
            ) : posts?.length === 0 ? (
              <div className="text-center py-20 text-muted-foreground bg-card border rounded-2xl border-dashed">
                <Sparkles className="w-12 h-12 mx-auto mb-4 opacity-20" />
                <h3 className="text-lg font-semibold text-foreground mb-1">No ideas yet</h3>
                <p>Be the first to share an innovative thought securely.</p>
              </div>
            ) : (
              posts?.map((post) => (
                <PostCard key={post.id} post={post} />
              ))
            )}
          </div>
        </div>

        <div className="hidden lg:block space-y-6">
          <div className="bg-card border rounded-2xl p-5 shadow-sm sticky top-6">
            <h3 className="font-bold font-display mb-4 text-lg">Your Profile Strength</h3>
            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-sm mb-2">
                  <span className="text-muted-foreground">Completeness</span>
                  <span className="font-semibold text-primary">60%</span>
                </div>
                <div className="h-2 bg-secondary rounded-full overflow-hidden">
                  <div className="h-full bg-primary w-[60%] rounded-full" />
                </div>
              </div>
              <ul className="text-sm space-y-2 text-muted-foreground">
                <li className="flex items-center gap-2 text-foreground"><span className="text-emerald-500">✓</span> Added Avatar</li>
                <li className="flex items-center gap-2">○ List your skills</li>
                <li className="flex items-center gap-2">○ Add a bio</li>
              </ul>
              <Button variant="outline" className="w-full rounded-xl mt-2" asChild>
                <a href="/profile">Complete Profile</a>
              </Button>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
