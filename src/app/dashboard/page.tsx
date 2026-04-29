import { DashboardContent } from "@/components/DashboardContent";

export default function DashboardPage() {
  return (
    <div className="max-w-6xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-gray-400 mt-1">Here is an overview of your finances.</p>
      </div>

      <DashboardContent />
    </div>
  );
}
