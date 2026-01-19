import { Button } from "@/components/ui/button";
import { BrainCircuit } from "lucide-react";

export default function AuthPage() {
  return (
    <div className="min-h-screen w-full flex bg-background">
      {/* Left Side - Brand */}
      <div className="hidden lg:flex w-1/2 bg-slate-950 relative overflow-hidden flex-col justify-between p-12 text-white">
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1620641788421-7a1c342ea42e?q=80&w=1974&auto=format&fit=crop')] bg-cover bg-center opacity-40 mix-blend-overlay" />
        <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/30 to-purple-900/30" />
        
        {/* Brand Content */}
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-8">
            <div className="bg-white/10 p-2.5 rounded-xl backdrop-blur-md border border-white/20">
              <BrainCircuit className="w-8 h-8 text-indigo-300" />
            </div>
            <span className="font-display font-bold text-3xl tracking-tight">MindCanvas</span>
          </div>
          
          <h1 className="text-6xl font-display font-bold leading-tight mb-6">
            Visualize your <br/>
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-300 to-purple-300">
              brightest ideas.
            </span>
          </h1>
          <p className="text-lg text-slate-300 max-w-md leading-relaxed">
            The infinite canvas for creative brainstorming, powered by AI. Connect thoughts, generate new perspectives, and organize your mind.
          </p>
        </div>

        <div className="relative z-10 text-sm text-slate-400">
          © 2024 MindCanvas Inc.
        </div>
      </div>

      {/* Right Side - Auth */}
      <div className="flex-1 flex items-center justify-center p-8 bg-background">
        <div className="w-full max-w-md space-y-8 text-center">
          <div className="lg:hidden flex justify-center mb-8">
            <div className="bg-primary/10 p-3 rounded-xl">
              <BrainCircuit className="w-10 h-10 text-primary" />
            </div>
          </div>

          <div className="space-y-2">
            <h2 className="text-3xl font-bold tracking-tight">Welcome Back</h2>
            <p className="text-muted-foreground">Sign in to access your infinite canvas</p>
          </div>

          <div className="pt-8">
            <Button 
              size="lg" 
              className="w-full h-12 text-base font-semibold bg-primary hover:bg-primary/90 shadow-lg shadow-primary/25 transition-all hover:-translate-y-0.5"
              onClick={() => window.location.href = "/api/login"}
            >
              Sign in with Replit
            </Button>
            
            <p className="mt-6 text-xs text-muted-foreground">
              By clicking continue, you agree to our Terms of Service and Privacy Policy.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
