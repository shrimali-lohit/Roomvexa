import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { RentStatus, Tenant } from "@/types/pg";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatINR(amount: number): string {
  const isNegative = amount < 0;
  const formatted = new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Math.abs(amount));
  return isNegative ? `-${formatted}` : formatted;
}

export function formatDateIN(dateStr: string): string {
  if (!dateStr) return "—";
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export function getInitials(name: string): string {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

export function getTenantRentStatus(tenant: Tenant, referenceDay = 26): RentStatus {
  if (tenant.status === "Checked Out" || tenant.status === "Upcoming") {
    return "Paid";
  }
  if (tenant.rentPaidThisMonth >= tenant.monthlyRent) {
    return "Paid";
  }
  if (tenant.rentPaidThisMonth > 0 && tenant.rentPaidThisMonth < tenant.monthlyRent) {
    return "Partial";
  }
  if (referenceDay > tenant.dueDay) {
    return "Overdue";
  }
  return "Pending";
}

export function getTenantBalance(tenant: Tenant): number {
  if (tenant.status === "Checked Out" || tenant.status === "Upcoming") return 0;
  return Math.max(0, tenant.monthlyRent - tenant.rentPaidThisMonth);
}

export function maskDocumentNumber(docNumber?: string): string {
  if (!docNumber) return "Not provided";
  const cleaned = docNumber.trim();
  if (cleaned.length <= 4) return "****";
  return `${"X".repeat(Math.max(4, cleaned.length - 4))}${cleaned.slice(-4)}`;
}

export function isValidPhoneIN(phone: string): boolean {
  const digits = phone.replace(/\D/g, "");
  return digits.length >= 10 && digits.length <= 13;
}

export function isValidEmail(email: string): boolean {
  if (!email.trim()) return true;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}
