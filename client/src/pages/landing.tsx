import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { Shield, Users, Lock, Zap, ArrowRight } from "lucide-react";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-background flex flex-col">
      <header className="px-6 lg:px-12 py-6 flex items-center justify-between fixed w-full top-0 bg-background/80 backdrop-blur-md z-50 border-b">
        <div className="flex items-center gap-2 text-2xl font-bold font-display text-primary">
          <Shield className="w-8 h-8" />
          FoundersBond
        </div>
        <div className="flex items-center gap-4">
          <Link href="/auth">
            <Button variant="ghost" className="font-semibold">Log in</Button>
          </Link>
          <Link href="/auth">
            <Button className="rounded-full shadow-lg shadow-primary/20 hover:shadow-primary/30 transition-all hover:-translate-y-0.5">
              Get Started
            </Button>
          </Link>
        </div>
      </header>

      <main className="flex-1 flex flex-col items-center justify-center text-center px-4 pt-32 pb-20">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/10 text-primary font-medium text-sm mb-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
          <Zap className="w-4 h-4" />
          The secure network for visionaries
        </div>
        
        <h1 className="text-5xl md:text-7xl font-extrabold font-display tracking-tight max-w-4xl leading-[1.1] mb-6 animate-in fade-in slide-in-from-bottom-6 duration-700 delay-100 fill-mode-both">
          Share your startup ideas <br/>
          <span className="gradient-text">without the fear</span> of theft.
        </h1>
        
        <p className="text-xl text-muted-foreground max-w-2xl mb-10 animate-in fade-in slide-in-from-bottom-6 duration-700 delay-200 fill-mode-both leading-relaxed">
          FoundersBond is an exclusive community where entrepreneurs connect, validate concepts, and find co-founders in a trusted, protected environment.
        </p>

        <div className="flex flex-col sm:flex-row items-center gap-4 mb-20 animate-in fade-in slide-in-from-bottom-6 duration-700 delay-300 fill-mode-both">
          <Link href="/auth">
            <Button size="lg" className="rounded-full px-8 h-14 text-lg shadow-xl shadow-primary/25 hover:shadow-2xl hover:shadow-primary/30 hover:-translate-y-1 transition-all group">
              Join the Community
              <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </Button>
          </Link>
        </div>

        <div className="grid md:grid-cols-3 gap-8 max-w-6xl w-full animate-in fade-in slide-in-from-bottom-8 duration-1000 delay-500 fill-mode-both">
          <div className="p-8 rounded-3xl bg-card border shadow-sm text-left hover-lift">
            <div className="w-12 h-12 rounded-2xl bg-indigo-100 dark:bg-indigo-900/50 text-indigo-600 dark:text-indigo-400 flex items-center justify-center mb-6">
              <Lock className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold mb-3">Idea Protection</h3>
            <p className="text-muted-foreground leading-relaxed">Every post is immutably timestamped. Your "Original Creator" badge proves you were first, building trust securely.</p>
          </div>
          
          <div className="p-8 rounded-3xl bg-card border shadow-sm text-left hover-lift">
            <div className="w-12 h-12 rounded-2xl bg-emerald-100 dark:bg-emerald-900/50 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mb-6">
              <Users className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold mb-3">Founder Matching</h3>
            <p className="text-muted-foreground leading-relaxed">Find your missing piece. Our algorithm connects technical founders with business visionaries based on complementary skills.</p>
          </div>
          
          <div className="p-8 rounded-3xl bg-card border shadow-sm text-left hover-lift">
            <div className="w-12 h-12 rounded-2xl bg-rose-100 dark:bg-rose-900/50 text-rose-600 dark:text-rose-400 flex items-center justify-center mb-6">
              <Shield className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold mb-3">Private Communities</h3>
            <p className="text-muted-foreground leading-relaxed">Create invite-only spaces to discuss sensitive concepts before taking them public. Control exactly who sees what.</p>
          </div>
        </div>
      </main>
    </div>
  );
}
