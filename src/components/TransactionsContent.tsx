"use client";

import { useState, useEffect } from "react";
import { format } from "date-fns";
import {
  Search,
  Filter,
  ChevronLeft,
  ChevronRight,
  Trash2,
  Loader2,
  Calendar,
  X,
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

type PaginationData = {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNext: boolean;
  hasPrev: boolean;
};

export function TransactionsContent() {
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [transactions, setTransactions] = useState<Expense[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [pagination, setPagination] = useState<PaginationData>({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 0,
    hasNext: false,
    hasPrev: false,
  });

  // Filters
  const [search, setSearch] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [showFilters, setShowFilters] = useState(false);
  const [debouncedSearch, setDebouncedSearch] = useState("");

  // Debounce search
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
    }, 500);
    return () => clearTimeout(timer);
  }, [search]);

  const fetchData = async (page = 1) => {
    try {
      setIsLoading(true);
      const params = new URLSearchParams({
        page: page.toString(),
        limit: pagination.limit.toString(),
      });

      if (debouncedSearch) params.append("search", debouncedSearch);
      if (categoryId) params.append("categoryId", categoryId);
      if (startDate) params.append("startDate", startDate);
      if (endDate) params.append("endDate", endDate);

      const [transactionsRes, categoriesRes] = await Promise.all([
        fetch(`/api/transactions?${params.toString()}`),
        fetch("/api/categories"),
      ]);

      if (transactionsRes.ok) {
        const data = await transactionsRes.json();
        setTransactions(data.transactions);
        setPagination(data.pagination);
      }

      if (categoriesRes.ok) {
        setCategories(await categoriesRes.json());
      }
    } catch (error) {
      toast.error("Failed to fetch transactions");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData(1);
  }, [debouncedSearch, categoryId, startDate, endDate]);

  const handleDelete = async (id: string) => {
    if (!window.confirm("Are you sure you want to delete this expense?")) return;

    const toastId = toast.loading("Deleting expense...");
    try {
      const res = await fetch(`/api/expenses/${id}`, {
        method: "DELETE"
      });

      if (!res.ok) throw new Error("Failed to delete expense");

      toast.success("Expense deleted successfully", { id: toastId });
      fetchData(pagination.page);
    } catch (error: any) {
      toast.error(error.message || "Failed to delete expense", { id: toastId });
    }
  };

  const handlePageChange = (newPage: number) => {
    fetchData(newPage);
  };

  const clearFilters = () => {
    setSearch("");
    setCategoryId("");
    setStartDate("");
    setEndDate("");
  };

  const hasActiveFilters = search || categoryId || startDate || endDate;

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(amount);
  };

  return (
    <div className="space-y-6">
      {/* Search and Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            placeholder="Search transactions..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full h-11 bg-[#121212] border border-white/10 rounded-lg pl-10 pr-4 text-sm outline-none focus:border-indigo-500 transition-colors"
          />
        </div>
        <button
          onClick={() => setShowFilters(!showFilters)}
          className={`h-11 px-4 rounded-lg font-medium transition-colors flex items-center gap-2 ${
            hasActiveFilters
              ? "bg-indigo-600 text-white hover:bg-indigo-700"
              : "bg-[#121212] text-gray-400 hover:text-white border border-white/10"
          }`}
        >
          <Filter className="w-4 h-4" />
          Filters
          {hasActiveFilters && (
            <span className="ml-1 px-1.5 py-0.5 text-xs bg-white/20 rounded-full">
              {[search, categoryId, startDate, endDate].filter(Boolean).length}
            </span>
          )}
        </button>
        <button
          onClick={() => setIsAddModalOpen(true)}
          className="h-11 px-4 rounded-lg font-medium bg-indigo-600 text-white hover:bg-indigo-700 transition-colors flex items-center gap-2"
        >
          Add Expense
        </button>
      </div>

      {/* Filter Panel */}
      {showFilters && (
        <div className="p-6 rounded-2xl bg-[#121212]/80 backdrop-blur-md border border-white/5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold">Filters</h3>
            {hasActiveFilters && (
              <button
                onClick={clearFilters}
                className="text-sm text-gray-400 hover:text-white flex items-center gap-1 transition-colors"
              >
                <X className="w-4 h-4" />
                Clear all
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Category Filter */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-300">Category</label>
              <select
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="w-full h-11 bg-[#1a1a1a] border border-white/10 rounded-lg px-4 text-sm outline-none focus:border-indigo-500 transition-colors"
              >
                <option value="">All Categories</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Start Date */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-300">From Date</label>
              <div className="relative">
                <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="w-full h-11 bg-[#1a1a1a] border border-white/10 rounded-lg pl-10 pr-4 text-sm outline-none focus:border-indigo-500 transition-colors"
                  style={{ colorScheme: "dark" }}
                />
              </div>
            </div>

            {/* End Date */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-300">To Date</label>
              <div className="relative">
                <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="w-full h-11 bg-[#1a1a1a] border border-white/10 rounded-lg pl-10 pr-4 text-sm outline-none focus:border-indigo-500 transition-colors"
                  style={{ colorScheme: "dark" }}
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Results Summary */}
      <div className="text-sm text-gray-400">
        {pagination.total > 0 ? (
          <span>
            Showing <span className="text-white font-medium">{(pagination.page - 1) * pagination.limit + 1}</span> to{" "}
            <span className="text-white font-medium">
              {Math.min(pagination.page * pagination.limit, pagination.total)}
            </span>{" "}
            of <span className="text-white font-medium">{pagination.total}</span> transactions
          </span>
        ) : (
          <span>No transactions found</span>
        )}
      </div>

      {/* Transactions Table */}
      <div className="rounded-2xl bg-[#121212]/80 backdrop-blur-md border border-white/5 shadow-xl overflow-hidden">
        {isLoading ? (
          <div className="flex items-center justify-center py-20 text-gray-400">
            <Loader2 className="w-8 h-8 animate-spin" />
          </div>
        ) : transactions.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-white/10 text-gray-400 text-sm">
                  <th className="px-6 py-4 font-medium">Description</th>
                  <th className="px-6 py-4 font-medium">Category</th>
                  <th className="px-6 py-4 font-medium">Date</th>
                  <th className="px-6 py-4 font-medium text-right">Amount</th>
                  <th className="px-6 py-4 font-medium text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {transactions.map((expense) => (
                  <tr key={expense.id} className="hover:bg-white/[0.02] transition-colors group">
                    <td className="px-6 py-4 truncate max-w-[300px]">{expense.description}</td>
                    <td className="px-6 py-4">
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
                    <td className="px-6 py-4 text-sm text-gray-400">
                      {expense.date ? format(new Date(expense.date), "MMM d, yyyy") : "N/A"}
                    </td>
                    <td className="px-6 py-4 font-medium text-right">
                      {formatCurrency(expense.amount)}
                    </td>
                    <td className="px-6 py-4 text-center">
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
          <div className="text-center py-20 text-gray-500 border border-dashed border-white/10">
            <p className="mb-2">No transactions found.</p>
            <p className="text-sm">
              {hasActiveFilters
                ? "Try adjusting your filters or search query."
                : "Click the Add Expense button to track your first expense."}
            </p>
          </div>
        )}
      </div>

      {/* Pagination */}
      {pagination.totalPages > 1 && (
        <div className="flex items-center justify-between">
          <div className="text-sm text-gray-400">
            Page <span className="text-white font-medium">{pagination.page}</span> of{" "}
            <span className="text-white font-medium">{pagination.totalPages}</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => handlePageChange(pagination.page - 1)}
              disabled={!pagination.hasPrev || isLoading}
              className="h-10 px-4 rounded-lg font-medium bg-[#121212] text-gray-400 hover:text-white border border-white/10 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center gap-2"
            >
              <ChevronLeft className="w-4 h-4" />
              Previous
            </button>
            <button
              onClick={() => handlePageChange(pagination.page + 1)}
              disabled={!pagination.hasNext || isLoading}
              className="h-10 px-4 rounded-lg font-medium bg-[#121212] text-gray-400 hover:text-white border border-white/10 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center gap-2"
            >
              Next
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      <AddExpenseModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        categories={categories}
        onSuccess={() => fetchData(pagination.page)}
      />
    </div>
  );
}
