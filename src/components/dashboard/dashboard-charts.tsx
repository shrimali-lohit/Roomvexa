"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { usePGStore } from "@/context/pg-store";
import { formatINR } from "@/lib/utils";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export function DashboardCharts() {
  const {
    properties,
    beds,
    rentRecords,
    expenses,
    metrics,
    selectedPropertyId,
  } = usePGStore();

  const visibleProperties =
    selectedPropertyId === "all"
      ? properties
      : properties.filter((p) => p.id === selectedPropertyId);

  const occupancyData = visibleProperties.map((p) => {
    const pBeds = beds.filter((b) => b.propertyId === p.id);
    return {
      name: p.name.split(" ").slice(0, 2).join(" "),
      Occupied: pBeds.filter((b) => b.status === "Occupied").length,
      Reserved: pBeds.filter((b) => b.status === "Reserved").length,
      Vacant: pBeds.filter((b) => b.status === "Vacant").length,
    };
  });

  const rentSplitData = [
    { name: "Collected", value: metrics.rentCollected, color: "#059669" },
    {
      name: "Pending",
      value: Math.max(0, metrics.rentPending - metrics.overdueRent),
      color: "#d97706",
    },
    { name: "Overdue", value: metrics.overdueRent, color: "#dc2626" },
  ].filter((d) => d.value > 0);

  const propertyFinancialData = visibleProperties.map((p) => {
    const pRent = rentRecords.filter(
      (r) => r.propertyId === p.id && r.billingMonth === "2026-11"
    );
    const collected = pRent.reduce((sum, r) => sum + r.paidAmount, 0);
    const expTotal = expenses
      .filter((e) => e.propertyId === p.id)
      .reduce((sum, e) => sum + e.amount, 0);
    return {
      name: p.name.split(" ").slice(0, 2).join(" "),
      Collected: collected,
      Expenses: expTotal,
    };
  });

  const expenseCategoryMap = new Map<string, number>();
  expenses
    .filter((e) =>
      selectedPropertyId === "all" ? true : e.propertyId === selectedPropertyId
    )
    .forEach((e) => {
      expenseCategoryMap.set(
        e.category,
        (expenseCategoryMap.get(e.category) ?? 0) + e.amount
      );
    });

  const expenseCategoryData = Array.from(expenseCategoryMap.entries())
    .map(([category, amount]) => ({ category, amount }))
    .sort((a, b) => b.amount - a.amount)
    .slice(0, 6);

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
      {/* Occupancy Chart */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle>Bed Occupancy</CardTitle>
          <CardDescription>
            Live occupied, reserved & vacant beds by property
          </CardDescription>
        </CardHeader>
        <CardContent className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={occupancyData}
              margin={{ top: 8, right: 8, left: -20, bottom: 0 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="name" tick={{ fontSize: 11, fill: "#64748b" }} />
              <YAxis
                tick={{ fontSize: 11, fill: "#64748b" }}
                allowDecimals={false}
              />
              <Tooltip />
              <Legend wrapperStyle={{ fontSize: 11 }} />
              <Bar dataKey="Occupied" stackId="a" fill="#1D4ED8" />
              <Bar dataKey="Reserved" stackId="a" fill="#d97706" />
              <Bar
                dataKey="Vacant"
                stackId="a"
                fill="#64748b"
                radius={[4, 4, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Rent Collection Chart */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle>Rent Collection (Nov 2026)</CardTitle>
          <CardDescription>
            {formatINR(metrics.rentCollected)} of{" "}
            {formatINR(metrics.rentExpected)} collected
          </CardDescription>
        </CardHeader>
        <CardContent className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={rentSplitData}
                dataKey="value"
                nameKey="name"
                innerRadius={52}
                outerRadius={78}
                paddingAngle={3}
              >
                {rentSplitData.map((entry) => (
                  <Cell key={entry.name} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip formatter={(value) => formatINR(Number(value ?? 0))} />
              <Legend wrapperStyle={{ fontSize: 11 }} />
            </PieChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Revenue vs Expenses by Property */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle>Revenue vs Expenses by Property</CardTitle>
          <CardDescription>
            Actual collected rent vs recorded expenses (Nov 2026)
          </CardDescription>
        </CardHeader>
        <CardContent className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={propertyFinancialData}
              margin={{ top: 8, right: 8, left: -12, bottom: 0 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="name" tick={{ fontSize: 11, fill: "#64748b" }} />
              <YAxis
                tick={{ fontSize: 11, fill: "#64748b" }}
                tickFormatter={(v) => `₹${Math.round(v / 1000)}k`}
              />
              <Tooltip formatter={(value) => formatINR(Number(value ?? 0))} />
              <Legend wrapperStyle={{ fontSize: 11 }} />
              <Bar
                dataKey="Collected"
                name="Rent Collected"
                fill="#059669"
                radius={[4, 4, 0, 0]}
              />
              <Bar
                dataKey="Expenses"
                name="Expenses"
                fill="#94a3b8"
                radius={[4, 4, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Expense Breakdown */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle>Expense Breakdown</CardTitle>
          <CardDescription>
            Top categories totaling {formatINR(metrics.monthlyExpenses)}
          </CardDescription>
        </CardHeader>
        <CardContent className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={expenseCategoryData}
              layout="vertical"
              margin={{ top: 4, right: 16, left: 16, bottom: 0 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis
                type="number"
                tick={{ fontSize: 11, fill: "#64748b" }}
                tickFormatter={(v) => `₹${Math.round(v / 1000)}k`}
              />
              <YAxis
                type="category"
                dataKey="category"
                width={85}
                tick={{ fontSize: 11, fill: "#475569" }}
              />
              <Tooltip formatter={(value) => formatINR(Number(value ?? 0))} />
              <Bar
                dataKey="amount"
                name="Amount"
                fill="#1D4ED8"
                radius={[0, 4, 4, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  );
}
