"use client";

import React, { useState } from "react";
import { Pencil, Plus, Receipt, Search, Trash2 } from "lucide-react";
import { usePGStore } from "@/context/pg-store";
import { OwnerOnlyGuard } from "@/components/auth/owner-only-guard";
import { formatDateIN, formatINR } from "@/lib/utils";
import { Expense, ExpenseCategory, PaymentMethod } from "@/types/pg";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { EmptyState } from "@/components/ui/empty-state";
import { FormField, Input, Select } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";

const EXPENSE_CATEGORIES: ExpenseCategory[] = [
  "Electricity",
  "Water",
  "Internet",
  "Wi-Fi",
  "Food",
  "Staff Salary",
  "Cleaning",
  "Maintenance",
  "Rent",
  "Repairs",
  "Other",
];

function ExpenseForm({
  editing,
  onClose,
}: {
  editing: Expense | null;
  onClose: () => void;
}) {
  const { properties, addExpense, updateExpense } = usePGStore();

  const [propertyId, setPropertyId] = useState(
    editing?.propertyId ?? properties[0]?.id ?? ""
  );
  const [category, setCategory] = useState<ExpenseCategory>(
    editing?.category ?? "Electricity"
  );
  const [amount, setAmount] = useState(editing ? String(editing.amount) : "");
  const [date, setDate] = useState(editing?.date ?? "2026-11-26");
  const [paymentMode, setPaymentMode] = useState<PaymentMethod>(
    editing?.paymentMode ?? "UPI"
  );
  const [vendorName, setVendorName] = useState(editing?.vendorName ?? "");
  const [notes, setNotes] = useState(editing?.notes ?? "");

  return (
    <form
      className="space-y-3"
      onSubmit={(e) => {
        e.preventDefault();
        const ok = editing
          ? updateExpense(editing.id, {
              propertyId,
              category,
              amount: Number(amount),
              date,
              paymentMode,
              vendorName,
              notes,
            })
          : addExpense({
              propertyId,
              category,
              amount: Number(amount),
              date,
              paymentMode,
              vendorName,
              notes,
            });
        if (ok) onClose();
      }}
    >
      <FormField label="Property" required>
        <Select
          value={propertyId}
          onChange={(e) => setPropertyId(e.target.value)}
        >
          {properties.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </Select>
      </FormField>

      <div className="grid grid-cols-2 gap-3">
        <FormField label="Category" required>
          <Select
            value={category}
            onChange={(e) => setCategory(e.target.value as ExpenseCategory)}
          >
            {EXPENSE_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </Select>
        </FormField>
        <FormField label="Amount (₹)" required>
          <Input
            type="number"
            min={1}
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="2500"
            required
          />
        </FormField>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <FormField label="Expense Date" required>
          <Input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            required
          />
        </FormField>
        <FormField label="Payment Method" required>
          <Select
            value={paymentMode}
            onChange={(e) => setPaymentMode(e.target.value as PaymentMethod)}
          >
            <option value="UPI">UPI</option>
            <option value="Cash">Cash</option>
            <option value="Bank Transfer">Bank Transfer</option>
            <option value="Other">Other</option>
          </Select>
        </FormField>
      </div>

      <FormField label="Vendor Name (Optional)">
        <Input
          value={vendorName}
          onChange={(e) => setVendorName(e.target.value)}
          placeholder="e.g. BESCOM / FreshMart"
        />
      </FormField>

      <FormField label="Notes">
        <Input
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Bill details or remarks"
        />
      </FormField>

      <div className="flex justify-end gap-2 pt-2">
        <Button type="button" variant="outline" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit">{editing ? "Save Changes" : "Add Expense"}</Button>
      </div>
    </form>
  );
}

function ExpensesContent() {
  const { expenses, properties, selectedPropertyId, deleteExpense } =
    usePGStore();

  const [monthFilter, setMonthFilter] = useState("2026-11");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Expense | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Expense | null>(null);

  const list = expenses
    .filter((e) =>
      selectedPropertyId === "all" ? true : e.propertyId === selectedPropertyId
    )
    .filter((e) => (monthFilter ? e.date.startsWith(monthFilter) : true))
    .filter((e) =>
      categoryFilter === "all" ? true : e.category === categoryFilter
    )
    .filter((e) => {
      const q = search.trim().toLowerCase();
      if (!q) return true;
      return (
        e.category.toLowerCase().includes(q) ||
        e.notes.toLowerCase().includes(q) ||
        (e.vendorName ?? "").toLowerCase().includes(q)
      );
    });

  const totalAmount = list.reduce((sum, e) => sum + e.amount, 0);

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900">
            Expense Management
          </h1>
          <p className="mt-0.5 text-xs sm:text-sm text-slate-500">
            Track property utilities, food, staff salaries, repairs, and vendors
          </p>
        </div>

        <Button
          size="sm"
          onClick={() => {
            setEditing(null);
            setModalOpen(true);
          }}
        >
          <Plus className="h-4 w-4" /> Add Expense
        </Button>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <Card>
          <CardContent className="p-4">
            <p className="text-xs text-slate-500">Filtered Expenses</p>
            <p className="mt-1 text-xl font-bold text-slate-900">
              {formatINR(totalAmount)}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-xs text-slate-500">Entries</p>
            <p className="mt-1 text-xl font-bold text-slate-900">
              {list.length}
            </p>
          </CardContent>
        </Card>
        <Card className="col-span-2 sm:col-span-1">
          <CardContent className="p-4">
            <p className="text-xs text-slate-500">Billing Month</p>
            <p className="mt-1 text-xl font-bold text-[#1D4ED8]">
              {monthFilter || "All Months"}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
        <div className="relative flex-1 max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <Input
            aria-label="Search expenses"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search vendor, notes, category..."
            className="pl-9 h-9"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          <Input
            aria-label="Filter by month"
            type="month"
            value={monthFilter}
            onChange={(e) => setMonthFilter(e.target.value)}
            className="h-9 w-40"
          />
          <Select
            aria-label="Filter by category"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="h-9 w-40"
          >
            <option value="all">All Categories</option>
            {EXPENSE_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </Select>
        </div>
      </div>

      {list.length === 0 ? (
        <EmptyState
          icon={Receipt}
          title="No expenses found"
          description="Adjust your month/category filters or add a new expense."
        />
      ) : (
        <div className="space-y-2.5">
          {list.map((e) => {
            const prop = properties.find((p) => p.id === e.propertyId);
            return (
              <Card key={e.id}>
                <CardContent className="p-4 flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-sm font-semibold text-slate-900">
                        {e.category}
                      </p>
                      <Badge>{e.paymentMode}</Badge>
                      {e.vendorName && (
                        <Badge variant="info">{e.vendorName}</Badge>
                      )}
                    </div>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {prop?.name} • {formatDateIN(e.date)} • {e.notes}
                    </p>
                  </div>
                  <div className="flex items-center justify-between gap-2 sm:justify-end">
                    <span className="text-sm font-bold text-slate-900">
                      {formatINR(e.amount)}
                    </span>
                    <div className="flex gap-1">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          setEditing(e);
                          setModalOpen(true);
                        }}
                        aria-label={`Edit ${e.category} expense`}
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        className="text-red-600 hover:bg-red-50"
                        onClick={() => setDeleteTarget(e)}
                        aria-label={`Delete ${e.category} expense`}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setEditing(null);
        }}
        title={editing ? "Edit Expense" : "Add Expense"}
      >
        {modalOpen && (
          <ExpenseForm
            key={editing?.id ?? "new"}
            editing={editing}
            onClose={() => {
              setModalOpen(false);
              setEditing(null);
            }}
          />
        )}
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) deleteExpense(deleteTarget.id);
        }}
        title="Delete Expense"
        description={`Delete ₹${deleteTarget?.amount.toLocaleString("en-IN") ?? 0} (${deleteTarget?.category ?? ""})? Dashboard surplus will recalculate immediately.`}
        confirmLabel="Delete Expense"
      />
    </div>
  );
}

export default function ExpensesPage() {
  return (
    <OwnerOnlyGuard>
      <ExpensesContent />
    </OwnerOnlyGuard>
  );
}
