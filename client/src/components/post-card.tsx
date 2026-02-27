import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { formatDistanceToNow } from "date-fns";
import { Heart, MessageCircle, Share2, MoreHorizontal } from "lucide-react";
import { IdeaBadge } from "./idea-badge";
import { useLikePost, usePostComments, useAddComment } from "@/hooks/use-posts";
import { useState } from "react";
import { Textarea } from "./ui/textarea";

interface PostCardProps {
  post: any; // Using any here to accommodate the joined author data
}

export function PostCard({ post }: PostCardProps) {
  const { mutate: likePost } = useLikePost();
  const { data: comments = [] } = usePostComments(post.id);
  const { mutate: addComment, isPending: isAddingComment } = useAddComment();
  
  const [showComments, setShowComments] = useState(false);
  const [commentText, setCommentText] = useState("");

  const authorName = post.author?.fullName || post.author?.username || 'Unknown User';
  const authorInitial = authorName.charAt(0).toUpperCase();

  const handleAddComment = () => {
    if (!commentText.trim()) return;
    addComment({ postId: post.id, content: commentText }, {
      onSuccess: () => setCommentText("")
    });
  };

  return (
    <div className={`rounded-2xl p-5 mb-6 transition-all duration-300 shadow-sm border border-border/50 bg-card hover:shadow-md ${post.originalCreator ? 'idea-protected-bg' : ''}`}>
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <Avatar className="h-10 w-10 border shadow-sm">
            <AvatarImage src={post.author?.avatarUrl || ''} />
            <AvatarFallback className="bg-primary/10 text-primary">{authorInitial}</AvatarFallback>
          </Avatar>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-semibold text-foreground">{authorName}</span>
              {post.originalCreator && (
                <IdeaBadge 
                  authorName={authorName} 
                  createdAt={post.createdAt} 
                  isOriginalCreator={post.originalCreator} 
                />
              )}
            </div>
            <div className="text-xs text-muted-foreground flex items-center gap-1">
              @{post.author?.username} • {formatDistanceToNow(new Date(post.createdAt), { addSuffix: true })}
              {post.communityId && <span className="bg-secondary px-1.5 py-0.5 rounded text-[10px]">Community Post</span>}
            </div>
          </div>
        </div>
        <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground -mt-1 -mr-2">
          <MoreHorizontal className="w-5 h-5" />
        </Button>
      </div>

      <div className="mb-4">
        <p className="text-[15px] leading-relaxed text-foreground/90 whitespace-pre-wrap">{post.content}</p>
        {post.imageUrl && (
          <div className="mt-4 rounded-xl overflow-hidden border">
            <img src={post.imageUrl} alt="Post attachment" className="w-full h-auto object-cover max-h-96" />
          </div>
        )}
      </div>

      <div className="flex items-center gap-1 border-t pt-3 -mx-2">
        <Button 
          variant="ghost" 
          size="sm" 
          className="text-muted-foreground hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/30 flex-1 justify-center rounded-lg"
          onClick={() => likePost(post.id)}
        >
          <Heart className="w-4 h-4 mr-2" />
          Like
        </Button>
        <Button 
          variant="ghost" 
          size="sm" 
          className="text-muted-foreground hover:text-blue-500 hover:bg-blue-50 dark:hover:bg-blue-950/30 flex-1 justify-center rounded-lg"
          onClick={() => setShowComments(!showComments)}
        >
          <MessageCircle className="w-4 h-4 mr-2" />
          {comments.length > 0 ? comments.length : 'Comment'}
        </Button>
        <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-green-500 hover:bg-green-50 dark:hover:bg-green-950/30 flex-1 justify-center rounded-lg">
          <Share2 className="w-4 h-4 mr-2" />
          Share
        </Button>
      </div>

      {showComments && (
        <div className="mt-4 pt-4 border-t animate-in fade-in slide-in-from-top-2 duration-200">
          <div className="flex gap-3 mb-4">
            <Avatar className="h-8 w-8">
              <AvatarFallback className="text-xs">Me</AvatarFallback>
            </Avatar>
            <div className="flex-1 flex gap-2">
              <Textarea 
                placeholder="Add a thought..." 
                className="min-h-[40px] h-10 resize-none py-2 rounded-xl"
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
              />
              <Button 
                onClick={handleAddComment} 
                disabled={isAddingComment || !commentText.trim()}
                className="rounded-xl h-10 px-4"
              >
                Post
              </Button>
            </div>
          </div>
          
          <div className="space-y-4 pl-11">
            {comments.map((comment: any) => (
              <div key={comment.id} className="group">
                <div className="flex items-baseline gap-2 bg-secondary/50 p-3 rounded-2xl rounded-tl-sm inline-block max-w-[90%]">
                  <div>
                    <span className="font-semibold text-sm mr-2">User {comment.authorId}</span>
                    <span className="text-foreground/80 text-sm">{comment.content}</span>
                  </div>
                </div>
                <div className="text-[11px] text-muted-foreground mt-1 ml-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  {formatDistanceToNow(new Date(comment.createdAt), { addSuffix: true })}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
