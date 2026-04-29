"use client";

import { useState, useEffect } from "react";
import { format } from "date-fns";
import { X, Loader2 } from "lucide-react";
import { toast } from "sonner";

type Category = {
  id: string;
  name: string;
  color: string;
};

interface AddExpenseModalProps {
  isOpen: boolean;
  onClose: () => void;
  categories: Category[];
  onSuccess?: () => void;
}

export function AddExpenseModal({ isOpen, onClose, categories, onSuccess }: AddExpenseModalProps) {
  const [amount, setAmount] = useState("");
  const [description, setDescription] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [date, setDate] = useState(format(new Date(), "yyyy-MM-dd"));
  const [isLoading, setIsLoading] = useState(false);

  // Reset form when modal opens/closes and set default category
  useEffect(() => {
    if (isOpen) {
      setAmount("");
      setDescription("");
      setDate(format(new Date(), "yyyy-MM-dd"));
      if (categories.length > 0 && !categoryId) {
        setCategoryId(categories[0].id);
      }
    }
  }, [isOpen, categories]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount || !description || !categoryId || !date) {
      toast.error("Please fill in all fields");
      return;
    }

    const toastId = toast.loading("Adding expense...");
    setIsLoading(true);

    try {
      const response = await fetch("/api/expenses", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          amount: parseFloat(amount),
          description,
          categoryId,
          date,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to add expense");
      }

      toast.success("Expense added successfully!", { id: toastId });

      // Reset form
      setAmount("");
      setDescription("");
      setDate(format(new Date(), "yyyy-MM-dd"));
      onClose();

      // Notify parent to refresh
      if (onSuccess) onSuccess();
    } catch (error: any) {
      toast.error(error.message || "Failed to add expense", { id: toastId });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div
        className="bg-[#121212] border border-white/10 rounded-2xl w-full max-w-md shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200"
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
      >
        <div className="flex items-center justify-between p-6 border-b border-white/5">
          <h2 id="modal-title" className="text-xl font-semibold">Add New Expense</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white transition-colors bg-white/5 p-2 rounded-full hover:bg-white/10"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-300" htmlFor="amount">
              Amount ($)
            </label>
            <input
              id="amount"
              type="number"
              step="0.01"
              min="0.01"
              placeholder="0.00"
              className="w-full h-11 bg-white/5 border border-white/10 rounded-lg px-4 text-sm outline-none focus:border-indigo-500 focus:bg-white/10 transition-colors"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              required
              disabled={isLoading}
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-300" htmlFor="description">
              Description
            </label>
            <input
              id="description"
              type="text"
              placeholder="e.g. Grocery shopping"
              className="w-full h-11 bg-white/5 border border-white/10 rounded-lg px-4 text-sm outline-none focus:border-indigo-500 focus:bg-white/10 transition-colors"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              required
              disabled={isLoading}
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-300" htmlFor="category">
              Category
            </label>
            <select
              id="category"
              className="w-full h-11 bg-[#1a1a1a] border border-white/10 rounded-lg px-4 text-sm outline-none focus:border-indigo-500 transition-colors"
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              required
              disabled={isLoading}
            >
              <option value="" disabled>Select a category</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-300" htmlFor="date">
              Date
            </label>
            <input
              id="date"
              type="date"
              className="w-full h-11 bg-white/5 border border-white/10 rounded-lg px-4 text-sm outline-none focus:border-indigo-500 focus:bg-white/10 transition-colors"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              required
              disabled={isLoading}
              style={{ colorScheme: "dark" }}
            />
          </div>

          <div className="pt-4 flex gap-3 flex-col-reverse sm:flex-row">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-lg font-medium bg-white/5 hover:bg-white/10 transition-colors w-full sm:w-1/3"
              disabled={isLoading}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2.5 rounded-lg font-medium bg-indigo-600 hover:bg-indigo-700 transition-colors w-full sm:w-2/3 flex items-center justify-center gap-2"
              disabled={isLoading}
            >
              {isLoading && <Loader2 className="w-4 h-4 animate-spin" />}
              Save Expense
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
