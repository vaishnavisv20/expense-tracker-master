import { TransactionsContent } from "@/components/TransactionsContent";

export default function TransactionsPage() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Transactions</h1>
        <p className="text-gray-400 mt-1">View and manage all your expenses.</p>
      </div>

      <TransactionsContent />
    </div>
  );
}
