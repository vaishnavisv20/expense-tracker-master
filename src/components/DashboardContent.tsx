"use client";

import { useState, useEffect } from "react";
import { format } from "date-fns";
import Link from "next/link";
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
  Legend
} from "recharts";
import {
  CreditCard,
  Wallet,
  TrendingDown,
  Plus,
  Trash2,
  Loader2,
  ArrowRight
} from "lucide-react";
import { toast } from "sonner";
import { AddExpenseModal } from "./AddExpenseModal";

type Category = {
  id: string;
  name: string;
  color: string;
};

type Expense = {
  id: string;
  amount: number;
  description: string;
  date: string | Date;
  category: Category | null;
};

type Stats = {
  totalSpent: number;
  currentMonthTotal: number;
  transactionCount: number;
  chartData: Array<{ name: string; value: number; fill: string }>;
};

export function DashboardContent() {
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const fetchData = async () => {
    try {
      const [statsRes, expensesRes, categoriesRes] = await Promise.all([
        fetch("/api/expenses/stats"),
        fetch("/api/transactions?limit=5"),
        fetch("/api/categories")
      ]);

      if (statsRes.ok) setStats(await statsRes.json());
      if (expensesRes.ok) {
        const data = await expensesRes.json();
        setExpenses(data.transactions);
      }
      if (categoriesRes.ok) setCategories(await categoriesRes.json());
    } catch (error) {
      toast.error("Failed to fetch dashboard data");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleDelete = async (id: string) => {
    if (!window.confirm("Are you sure you want to delete this expense?")) return;
    
    const toastId = toast.loading("Deleting expense...");
    try {
      const res = await fetch(`/api/expenses/${id}`, {
        method: "DELETE"
      });

      if (!res.ok) throw new Error("Failed to delete expense");

      toast.success("Expense deleted successfully", { id: toastId });
      // Refresh data
      fetchData();
    } catch (error: any) {
      toast.error(error.message || "Failed to delete expense", { id: toastId });
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(amount);
  };

  if (isLoading || !stats) {
    return (
      <div className="flex items-center justify-center p-20 text-gray-400">
        <Loader2 className="w-8 h-8 animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Stats Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="p-6 rounded-2xl bg-[#121212]/80 backdrop-blur-md border border-white/5 shadow-xl">
          <div className="flex items-center gap-4 mb-4">
            <div className="w-12 h-12 rounded-xl bg-indigo-500/20 text-indigo-400 flex items-center justify-center">
              <Wallet className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm text-gray-400 font-medium">Total Spent</p>
              <h3 className="text-2xl font-bold">{formatCurrency(stats.totalSpent)}</h3>
            </div>
          </div>
        </div>

        <div className="p-6 rounded-2xl bg-[#121212]/80 backdrop-blur-md border border-white/5 shadow-xl">
          <div className="flex items-center gap-4 mb-4">
            <div className="w-12 h-12 rounded-xl bg-purple-500/20 text-purple-400 flex items-center justify-center">
              <TrendingDown className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm text-gray-400 font-medium">This Month</p>
              <h3 className="text-2xl font-bold">{formatCurrency(stats.currentMonthTotal)}</h3>
            </div>
          </div>
        </div>

        <div className="p-6 rounded-2xl bg-[#121212]/80 backdrop-blur-md border border-white/5 shadow-xl">
          <div className="flex items-center gap-4 mb-4">
            <div className="w-12 h-12 rounded-xl bg-blue-500/20 text-blue-400 flex items-center justify-center">
              <CreditCard className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm text-gray-400 font-medium">Transactions</p>
              <h3 className="text-2xl font-bold">{stats.transactionCount}</h3>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Chart Section */}
        <div className="lg:col-span-1 p-6 rounded-2xl bg-[#121212]/80 backdrop-blur-md border border-white/5 shadow-xl flex flex-col min-h-[400px]">
          <h3 className="text-lg font-semibold mb-6">Spending by Category</h3>
          {stats.chartData.length > 0 ? (
            <div className="flex-1 w-full relative">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={stats.chartData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={100}
                    paddingAngle={5}
                    dataKey="value"
                    stroke="none"
                  >
                    {stats.chartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.fill} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(value: unknown) => {
                      const num = typeof value === 'number' ? value : typeof value === 'string' ? parseFloat(value) : 0;
                      return formatCurrency(isNaN(num) ? 0 : num);
                    }}
                    contentStyle={{ backgroundColor: "#1f2937", border: "none", borderRadius: "8px", color: "#fff" }}
                    itemStyle={{ color: "#fff" }}
                  />
                  <Legend verticalAlign="bottom" height={36} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="flex-1 flex items-center justify-center text-gray-500">
              <p>No data to display yet.</p>
            </div>
          )}
        </div>

        {/* Recent Transactions List */}
        <div className="lg:col-span-2 p-6 rounded-2xl bg-[#121212]/80 backdrop-blur-md border border-white/5 shadow-xl">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold">Recent Transactions</h3>
            <div className="flex items-center gap-3">
              <Link
                href="/dashboard/transactions"
                className="flex items-center gap-1 text-sm text-gray-400 hover:text-white transition-colors"
              >
                View All <ArrowRight className="w-4 h-4" />
              </Link>
              <button
                onClick={() => setIsAddModalOpen(true)}
                className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
              >
                <Plus className="w-4 h-4" />
                Add Expense
              </button>
            </div>
          </div>

          {expenses.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b border-white/10 text-gray-400 text-sm">
                    <th className="pb-3 font-medium">Description</th>
                    <th className="pb-3 font-medium">Category</th>
                    <th className="pb-3 font-medium">Date</th>
                    <th className="pb-3 font-medium text-right">Amount</th>
                    <th className="pb-3 font-medium text-center">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {expenses.map((expense) => (
                    <tr key={expense.id} className="hover:bg-white/[0.02] transition-colors group">
                      <td className="py-4 truncate max-w-[200px]">{expense.description}</td>
                      <td className="py-4">
                        {expense.category ? (
                          <span 
                            className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium"
                            style={{ 
                              backgroundColor: `${expense.category.color}20`,
                              color: expense.category.color,
                              border: `1px solid ${expense.category.color}40`
                            }}
                          >
                            {expense.category.name}
                          </span>
                        ) : (
                          <span className="text-gray-500 text-sm">Uncategorized</span>
                        )}
                      </td>
                      <td className="py-4 text-sm text-gray-400">
                        {expense.date ? format(new Date(expense.date), "MMM d, yyyy") : "N/A"}
                      </td>
                      <td className="py-4 font-medium text-right">
                        {formatCurrency(expense.amount)}
                      </td>
                      <td className="py-4 text-center">
                        <button
                          onClick={() => handleDelete(expense.id)}
                          className="p-2 text-gray-400 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-all rounded-md hover:bg-red-400/10"
                          title="Delete"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="text-center py-12 text-gray-500 border border-dashed border-white/10 rounded-xl bg-white/[0.02]">
              <p className="mb-2">No expenses found.</p>
              <p className="text-sm">Click the Add Expense button to track your first expense.</p>
            </div>
          )}
        </div>
      </div>

      <AddExpenseModal 
        isOpen={isAddModalOpen} 
        onClose={() => setIsAddModalOpen(false)} 
        categories={categories}
        onSuccess={fetchData}
      />
    </div>
  );
}
