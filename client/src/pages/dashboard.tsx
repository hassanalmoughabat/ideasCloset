import { useAuth } from "@/hooks/use-auth";
import { LayoutShell } from "@/components/layout-shell";
import { Button } from "@/components/ui/button";
import { useCreateMap, useMaps } from "@/hooks/use-maps";
import { Plus, BrainCircuit, ArrowRight, Sparkles } from "lucide-react";
import { Link } from "wouter";
import { motion } from "framer-motion";

export default function Dashboard() {
  const { user } = useAuth();
  const { data: maps, isLoading } = useMaps();
  const createMap = useCreateMap();

  const handleCreate = () => {
    createMap.mutate({ 
      title: "Untitled Mind Map", 
      userId: user?.id || "" 
    });
  };

  return (
    <LayoutShell>
      <div className="h-full w-full overflow-y-auto bg-muted/10 p-8">
        <div className="max-w-6xl mx-auto">
          {/* Welcome Section */}
          <div className="mb-12">
            <h1 className="text-4xl font-display font-bold mb-4 tracking-tight">
              Welcome back, {user?.firstName || 'Creator'}
            </h1>
            <p className="text-xl text-muted-foreground max-w-2xl">
              Ready to brainstorm? Create a new mind map or continue working on your ideas.
            </p>
          </div>

          {/* Quick Actions */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
            <motion.div 
              whileHover={{ y: -4 }}
              className="group cursor-pointer bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl p-6 text-white shadow-xl shadow-indigo-500/20 relative overflow-hidden"
              onClick={handleCreate}
            >
              <div className="absolute top-0 right-0 p-3 opacity-10 group-hover:opacity-20 transition-opacity">
                <BrainCircuit className="w-32 h-32 rotate-12" />
              </div>
              <div className="relative z-10">
                <div className="bg-white/20 w-12 h-12 rounded-xl flex items-center justify-center mb-4 backdrop-blur-sm">
                  <Plus className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-xl font-bold mb-1">New Mind Map</h3>
                <p className="text-indigo-100 text-sm mb-4">Start brainstorming on a fresh canvas</p>
                <div className="flex items-center text-sm font-semibold">
                  Create Now <ArrowRight className="w-4 h-4 ml-2" />
                </div>
              </div>
            </motion.div>

            <motion.div 
              whileHover={{ y: -4 }}
              className="bg-card border border-border rounded-2xl p-6 shadow-sm hover:shadow-md transition-all cursor-pointer group"
            >
              <div className="bg-primary/10 w-12 h-12 rounded-xl flex items-center justify-center mb-4 text-primary">
                <Sparkles className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold mb-1 group-hover:text-primary transition-colors">AI Generator</h3>
              <p className="text-muted-foreground text-sm mb-4">Generate map from a topic prompt</p>
              <div className="flex items-center text-sm font-semibold text-muted-foreground group-hover:text-primary transition-colors">
                Try It <ArrowRight className="w-4 h-4 ml-2" />
              </div>
            </motion.div>

            <motion.div 
              whileHover={{ y: -4 }}
              className="bg-card border border-border rounded-2xl p-6 shadow-sm hover:shadow-md transition-all"
            >
              <div className="bg-orange-500/10 w-12 h-12 rounded-xl flex items-center justify-center mb-4 text-orange-600">
                <BrainCircuit className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold mb-1">Templates</h3>
              <p className="text-muted-foreground text-sm mb-4">Start with pre-built structures</p>
              <div className="text-sm font-semibold text-muted-foreground">Coming Soon</div>
            </motion.div>
          </div>

          {/* Recent Maps */}
          <div>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-display font-bold">Recent Maps</h2>
            </div>
            
            {isLoading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="h-48 rounded-2xl bg-muted animate-pulse" />
                ))}
              </div>
            ) : maps?.length === 0 ? (
              <div className="text-center py-12 bg-card rounded-2xl border border-dashed border-border">
                <p className="text-muted-foreground">No maps found. Create your first one!</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {maps?.map((map) => (
                  <Link key={map.id} href={`/maps/${map.id}`}>
                    <motion.div 
                      whileHover={{ y: -4 }}
                      className="bg-card border border-border hover:border-primary/50 rounded-2xl overflow-hidden shadow-sm hover:shadow-lg transition-all h-full flex flex-col group cursor-pointer"
                    >
                      <div className="h-32 bg-muted/50 p-4 flex items-center justify-center relative overflow-hidden">
                        <div className="absolute inset-0 bg-grid-slate-200/50 [mask-image:linear-gradient(0deg,white,transparent)] dark:bg-grid-slate-800/50" />
                        <BrainCircuit className="w-12 h-12 text-muted-foreground/30 group-hover:text-primary/40 transition-colors relative z-10" />
                      </div>
                      <div className="p-5 flex-1 flex flex-col">
                        <h3 className="font-bold text-lg mb-1 group-hover:text-primary transition-colors truncate">
                          {map.title}
                        </h3>
                        <p className="text-xs text-muted-foreground mt-auto">
                          Updated {new Date(map.updatedAt || map.createdAt || new Date()).toLocaleDateString()}
                        </p>
                      </div>
                    </motion.div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </LayoutShell>
  );
}
