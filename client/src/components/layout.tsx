import { ReactNode } from "react";
import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { 
  Home, Users, MessageSquare, Bell, LogOut, Shield,
  Search, Settings, Menu
} from "lucide-react";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";

export function Layout({ children }: { children: ReactNode }) {
  const { user, logout } = useAuth();
  const [location] = useLocation();

  if (!user) return <>{children}</>;

  const NavLinks = () => (
    <>
      <Link href="/dashboard" className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${location === '/dashboard' ? 'bg-primary/10 text-primary font-semibold' : 'text-muted-foreground hover:bg-secondary hover:text-foreground'}`}>
        <Home className="w-5 h-5" /> Dashboard
      </Link>
      <Link href="/communities" className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${location === '/communities' ? 'bg-primary/10 text-primary font-semibold' : 'text-muted-foreground hover:bg-secondary hover:text-foreground'}`}>
        <Users className="w-5 h-5" /> Communities
      </Link>
      <Link href="/matching" className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${location === '/matching' ? 'bg-primary/10 text-primary font-semibold' : 'text-muted-foreground hover:bg-secondary hover:text-foreground'}`}>
        <Search className="w-5 h-5" /> Find Founders
      </Link>
      <Link href="/chat" className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${location === '/chat' ? 'bg-primary/10 text-primary font-semibold' : 'text-muted-foreground hover:bg-secondary hover:text-foreground'}`}>
        <MessageSquare className="w-5 h-5" /> Messages
      </Link>
    </>
  );

  return (
    <div className="min-h-screen bg-background flex">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex flex-col w-72 border-r bg-card/50 backdrop-blur-sm fixed h-screen top-0 left-0 z-10">
        <div className="p-6">
          <Link href="/dashboard" className="flex items-center gap-2 text-2xl font-bold font-display text-primary">
            <Shield className="w-8 h-8" />
            FoundersBond
          </Link>
        </div>
        
        <div className="px-4 py-2">
          <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-4 px-4">Menu</div>
          <nav className="flex flex-col gap-1">
            <NavLinks />
          </nav>
        </div>

        <div className="mt-auto p-4 border-t border-border/50">
          <div className="flex items-center gap-3 p-3 rounded-xl bg-secondary/50">
            <Avatar className="h-10 w-10 border-2 border-background shadow-sm">
              <AvatarImage src={user.avatarUrl || ''} />
              <AvatarFallback className="bg-primary/10 text-primary font-semibold">
                {user.fullName?.charAt(0) || user.username.charAt(0).toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold truncate">{user.fullName || user.username}</p>
              <p className="text-xs text-muted-foreground truncate">@{user.username}</p>
            </div>
            <Link href="/profile">
              <Button size="icon" variant="ghost" className="h-8 w-8 text-muted-foreground hover:text-foreground">
                <Settings className="w-4 h-4" />
              </Button>
            </Link>
            <Button size="icon" variant="ghost" onClick={() => logout()} className="h-8 w-8 text-muted-foreground hover:text-destructive">
              <LogOut className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </aside>

      {/* Mobile Header & Content */}
      <div className="flex-1 md:ml-72 flex flex-col min-h-screen">
        <header className="md:hidden flex items-center justify-between p-4 border-b bg-background/80 backdrop-blur-sm sticky top-0 z-20">
          <Link href="/dashboard" className="flex items-center gap-2 text-xl font-bold font-display text-primary">
            <Shield className="w-6 h-6" />
            FoundersBond
          </Link>
          <Sheet>
            <SheetTrigger asChild>
              <Button size="icon" variant="ghost">
                <Menu className="w-5 h-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-72 p-0 flex flex-col">
              <div className="p-6 border-b">
                <div className="flex items-center gap-2 text-xl font-bold font-display text-primary">
                  <Shield className="w-6 h-6" />
                  FoundersBond
                </div>
              </div>
              <nav className="flex flex-col gap-1 p-4">
                <NavLinks />
              </nav>
            </SheetContent>
          </Sheet>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-5xl mx-auto w-full">
          {children}
        </main>
      </div>
    </div>
  );
}
