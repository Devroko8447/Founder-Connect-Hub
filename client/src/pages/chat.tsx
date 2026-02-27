import { useState, useRef, useEffect } from "react";
import { Layout } from "@/components/layout";
import { useMessages, useSendMessage } from "@/hooks/use-messages";
import { useAuth } from "@/hooks/use-auth";
import { useUsers } from "@/hooks/use-users";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Send, User as UserIcon } from "lucide-react";
import { useLocation } from "wouter";

export default function ChatPage() {
  const { user: currentUser } = useAuth();
  const { data: users } = useUsers();

  // Parse query params manually for wouter
  const searchParams = new URLSearchParams(window.location.search);
  const initialReceiverId = searchParams.get("user");

  const [activeUserId, setActiveUserId] = useState<string | null>(
    initialReceiverId,
  );
  const [message, setMessage] = useState("");

  const { data: messages, isLoading: isLoadingMessages } = useMessages(
    activeUserId || undefined,
  );
  const { mutate: sendMessage, isPending: isSending } = useSendMessage();

  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim() || !activeUserId || !currentUser) return;

    sendMessage(
      {
        content: message,
        senderId: currentUser.id,
        receiverId: parseInt(activeUserId),
      },
      {
        onSuccess: () => setMessage(""),
      },
    );
  };

  const otherUsers = users?.filter((u) => u.id !== currentUser?.id) || [];
  const activeUser = users?.find((u) => u.id.toString() === activeUserId);

  return (
    <Layout>
      <div className="bg-card border rounded-2xl shadow-sm h-[calc(100vh-8rem)] min-h-[500px] flex overflow-hidden">
        {/* Chat Sidebar */}
        <div className="w-1/3 border-r flex flex-col bg-background/50">
          <div className="p-4 border-b">
            <h2 className="font-bold font-display text-lg">Conversations</h2>
          </div>
          <div className="flex-1 overflow-y-auto p-2 space-y-1">
            {otherUsers.map((u) => (
              <button
                key={u.id}
                onClick={() => setActiveUserId(u.id.toString())}
                className={`w-full flex items-center gap-3 p-3 rounded-xl transition-all text-left ${activeUserId === u.id.toString() ? "bg-primary/10 text-primary" : "hover:bg-secondary text-foreground"}`}
              >
                <Avatar className="h-10 w-10 border bg-background">
                  <AvatarFallback
                    className={
                      activeUserId === u.id.toString()
                        ? "bg-primary/20 text-primary"
                        : ""
                    }
                  >
                    {u.username.charAt(0).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1 min-w-0">
                  <div className="font-semibold truncate text-sm">
                    {u.fullName || u.username}
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Chat Area */}
        <div className="flex-1 flex flex-col bg-background">
          {activeUserId ? (
            <>
              {/* Header */}
              <div className="p-4 border-b flex items-center gap-3 bg-card/50 backdrop-blur-sm z-10 shadow-sm">
                <Avatar className="h-10 w-10 border shadow-sm">
                  <AvatarFallback className="bg-primary/10 text-primary font-bold">
                    {activeUser?.username.charAt(0).toUpperCase() || (
                      <UserIcon />
                    )}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <h3 className="font-bold text-foreground">
                    {activeUser?.fullName || activeUser?.username}
                  </h3>
                  <p className="text-xs text-muted-foreground">
                    @{activeUser?.username}
                  </p>
                </div>
              </div>

              {/* Messages list */}
              <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {isLoadingMessages ? (
                  <div className="flex justify-center items-center h-full text-muted-foreground">
                    Loading messages...
                  </div>
                ) : messages?.length === 0 ? (
                  <div className="flex flex-col justify-center items-center h-full text-muted-foreground space-y-2">
                    <MessageSquare className="w-12 h-12 opacity-20" />
                    <p>Start the conversation securely.</p>
                  </div>
                ) : (
                  messages?.map((msg) => {
                    const isMine = msg.senderId === currentUser?.id;
                    return (
                      <div
                        key={msg.id}
                        className={`flex ${isMine ? "justify-end" : "justify-start"}`}
                      >
                        <div
                          className={`max-w-[75%] rounded-2xl px-4 py-2.5 shadow-sm ${isMine ? "bg-primary text-primary-foreground rounded-tr-sm" : "bg-secondary text-foreground border rounded-tl-sm"}`}
                        >
                          <p className="text-[15px] leading-relaxed break-words">
                            {msg.content}
                          </p>
                        </div>
                      </div>
                    );
                  })
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Input Area */}
              <div className="p-4 border-t bg-card">
                <form onSubmit={handleSend} className="flex gap-2">
                  <Input
                    placeholder="Type a message..."
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    className="flex-1 rounded-full h-12 bg-secondary/50 border-transparent focus-visible:bg-background"
                  />
                  <Button
                    type="submit"
                    size="icon"
                    className="h-12 w-12 rounded-full shrink-0 shadow-md"
                    disabled={!message.trim() || isSending}
                  >
                    <Send className="w-5 h-5 -ml-0.5" />
                  </Button>
                </form>
              </div>
            </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-muted-foreground h-full">
              <MessageSquare className="w-16 h-16 mb-4 opacity-20" />
              <p className="text-lg font-medium text-foreground">
                Select a conversation
              </p>
              <p>
                Choose a founder from the sidebar to start chatting securely.
              </p>
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}
