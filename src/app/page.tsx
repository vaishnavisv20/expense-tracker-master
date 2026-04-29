"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, BarChart3, PieChart, Shield, LogOut, Zap } from "lucide-react";
import { toast } from "sonner";
import { authClient } from "@/utils/auth-client";

export default function LandingPage() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const user = session?.user;

  const handleLogout = async () => {
    const toastId = toast.loading("Logging out...");
    await authClient.signOut();
    toast.success("Logged out successfully", { id: toastId });
    router.refresh();
  };

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white selection:bg-indigo-500/30">
      {/* Navigation */}
      <nav className="fixed top-0 w-full z-50 bg-[#0a0a0a]/80 backdrop-blur-md border-b border-white/5">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
              <PieChart className="w-5 h-5 text-white" />
            </div>
            <span className="font-semibold text-xl tracking-tight">Expensify</span>
          </div>
          <div className="flex items-center gap-4">
            {isPending ? (
              <div className="w-20 h-4 rounded bg-white/10 animate-pulse"></div>
            ) : user ? (
              <div className="flex items-center gap-4">
                <span className="text-sm font-medium text-gray-300">
                  {user.name || user.email}
                </span>
                <button 
                  onClick={handleLogout}
                  className="text-sm font-medium bg-white/10 text-white border border-white/10 px-4 py-2 rounded-full hover:bg-white/20 transition-colors flex items-center gap-2"
                >
                  <LogOut className="w-4 h-4" />
                  Logout
                </button>
              </div>
            ) : (
              <>
                <Link href="/login" className="text-sm font-medium text-gray-300 hover:text-white transition-colors">
                  Sign In
                </Link>
                <Link href="/signup" className="text-sm font-medium bg-white text-black px-4 py-2 rounded-full hover:bg-gray-200 transition-colors">
                  Get Started
                </Link>
              </>
            )}
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <main className="pt-32 pb-16 px-6">
        <div className="max-w-7xl mx-auto text-center mt-12 mb-20">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/10 mb-8 backdrop-blur-sm">
            <span className="flex h-2 w-2 rounded-full bg-indigo-500"></span>
            <span className="text-sm font-medium text-gray-300">New: AI Powered Insights</span>
          </div>
          <h1 className="text-5xl md:text-7xl font-bold tracking-tighter mb-8 bg-clip-text text-transparent bg-gradient-to-b from-white to-gray-400">
            Master your money,<br />
            effortlessly.
          </h1>
          <p className="text-lg md:text-xl text-gray-400 max-w-2xl mx-auto mb-10 leading-relaxed">
            Track expenses, analyze spending habits, and reach your financial goals faster with our beautifully designed intuitive platform.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            {user ? (
              <Link href="/dashboard" className="group flex items-center gap-2 bg-white text-black px-8 py-3.5 rounded-full text-base font-medium hover:bg-gray-100 transition-all w-full sm:w-auto">
                Go to Dashboard
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </Link>
            ) : (
              <Link href="/signup" className="group flex items-center gap-2 bg-white text-black px-8 py-3.5 rounded-full text-base font-medium hover:bg-gray-100 transition-all w-full sm:w-auto">
                Start Tracking Free
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </Link>
            )}
            <Link href="#features" className="flex items-center gap-2 bg-white/5 text-white border border-white/10 px-8 py-3.5 rounded-full text-base font-medium hover:bg-white/10 transition-all w-full sm:w-auto">
              View Features
            </Link>
          </div>
        </div>

        {/* Glowing Background Blob */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-indigo-600/20 blur-[120px] rounded-full pointer-events-none -z-10 animate-pulse"></div>

        {/* App Mockup / Dashboard Preview */}
        <div className="max-w-5xl mx-auto rounded-2xl border border-white/10 bg-white/5 backdrop-blur-sm p-4 md:p-8 relative mt-16 shadow-2xl overflow-hidden group">
          <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a0a] via-transparent to-transparent z-10"></div>
          <div className="rounded-xl overflow-hidden border border-white/10 bg-[#121212] shadow-2xl relative">
            {/* Mock Header */}
            <div className="h-12 border-b border-white/10 flex items-center px-4 gap-2 bg-white/[0.02]">
              <div className="flex gap-1.5">
                <div className="w-3 h-3 rounded-full bg-red-500/80"></div>
                <div className="w-3 h-3 rounded-full bg-yellow-500/80"></div>
                <div className="w-3 h-3 rounded-full bg-green-500/80"></div>
              </div>
            </div>
            {/* Mock Content */}
            <div className="p-8 grid grid-cols-1 md:grid-cols-3 gap-6 opacity-60 group-hover:opacity-100 transition-opacity duration-700">
              <div className="col-span-2 space-y-6">
                <div className="h-32 rounded-xl bg-gradient-to-r from-indigo-500/20 to-purple-500/20 border border-white/5 flex items-end p-4">
                  <div className="w-full flex items-end gap-2 h-16">
                    {[40, 70, 45, 90, 65, 85, 40].map((h, i) => (
                      <div key={i} className="flex-1 rounded-t-sm bg-indigo-500/50 transition-all hover:bg-indigo-400" style={{ height: `${h}%` }}></div>
                    ))}
                  </div>
                </div>
                <div className="flex gap-4">
                  <div className="flex-1 h-24 rounded-xl bg-white/5 border border-white/5 p-4 flex flex-col justify-between">
                    <span className="text-xs text-gray-500">Total Balance</span>
                    <span className="text-2xl font-semibold">$12,450.00</span>
                  </div>
                  <div className="flex-1 h-24 rounded-xl bg-white/5 border border-white/5 p-4 flex flex-col justify-between">
                    <span className="text-xs text-gray-500">Monthly Spending</span>
                    <span className="text-2xl font-semibold">$3,240.50</span>
                  </div>
                </div>
              </div>
              <div className="space-y-4">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="h-14 rounded-lg bg-white/5 border border-white/5 flex items-center px-4 justify-between">
                   <div className="flex items-center gap-3">
                     <div className="w-8 h-8 rounded-full bg-white/10"></div>
                     <div className="space-y-1">
                       <div className="h-2 w-20 bg-white/20 rounded"></div>
                       <div className="h-1.5 w-12 bg-white/10 rounded"></div>
                     </div>
                   </div>
                   <div className="h-2 w-10 bg-white/20 rounded"></div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Features Section */}
        <div id="features" className="max-w-7xl mx-auto py-32">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-5xl font-bold tracking-tight mb-4">Everything you need</h2>
            <p className="text-gray-400">Powerful features to help you take control of your finances.</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="p-6 rounded-2xl bg-white/5 border border-white/10 hover:bg-white/10 transition-colors">
              <div className="w-12 h-12 rounded-xl bg-indigo-500/20 text-indigo-400 flex items-center justify-center mb-6">
                <BarChart3 className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Detailed Analytics</h3>
              <p className="text-gray-400 text-sm leading-relaxed">Visualize your spending patterns with beautiful, interactive charts and insights that help you understand where your money goes.</p>
            </div>
            
            <div className="p-6 rounded-2xl bg-white/5 border border-white/10 hover:bg-white/10 transition-colors">
              <div className="w-12 h-12 rounded-xl bg-purple-500/20 text-purple-400 flex items-center justify-center mb-6">
                <Zap className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Lightning Fast</h3>
              <p className="text-gray-400 text-sm leading-relaxed">Built on modern architecture, adding expenses and viewing your reports happens instantly, without any annoying loading states.</p>
            </div>
            
            <div className="p-6 rounded-2xl bg-white/5 border border-white/10 hover:bg-white/10 transition-colors">
              <div className="w-12 h-12 rounded-xl bg-green-500/20 text-green-400 flex items-center justify-center mb-6">
                <Shield className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Secure by Default</h3>
              <p className="text-gray-400 text-sm leading-relaxed">Your data is encrypted and secure. We use enterprise-grade security protocols so you can track your money with peace of mind.</p>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-white/5 py-12 px-6">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <PieChart className="w-5 h-5 text-indigo-500" />
            <span className="font-semibold text-lg">Expensify</span>
          </div>
          <p className="text-sm text-gray-500">&copy; {new Date().getFullYear()} Expensify. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
