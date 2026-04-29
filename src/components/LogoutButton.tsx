"use client";

import { LogOut } from "lucide-react";
import { toast } from "sonner";
import { authClient } from "@/utils/auth-client";
import { useRouter } from "next/navigation";

export function LogoutButton({ mobile = false }: { mobile?: boolean }) {
  const router = useRouter();

  const handleLogout = async () => {
    const toastId = toast.loading("Logging out...");
    await authClient.signOut();
    toast.success("Logged out successfully", { id: toastId });
    router.push("/");
    router.refresh();
  };

  if (mobile) {
    return (
      <button 
        onClick={handleLogout}
        className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center text-gray-400 hover:text-white transition-colors"
      >
        <LogOut className="w-4 h-4" />
      </button>
    );
  }

  return (
    <button 
      onClick={handleLogout}
      className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-gray-400 hover:text-white hover:bg-white/5 font-medium transition-colors"
    >
      <LogOut className="w-4 h-4" />
      Logout
    </button>
  );
}
