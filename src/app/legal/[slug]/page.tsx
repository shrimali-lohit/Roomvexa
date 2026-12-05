"use client";

import React from "react";
import { useParams } from "next/navigation";
import { LegalDocumentViewer } from "@/components/legal/legal-document-viewer";

export default function PublicLegalDocumentPage() {
  const params = useParams<{ slug: string }>();
  return (
    <div className="min-h-screen bg-slate-50 px-4 py-6 sm:py-10">
      <LegalDocumentViewer
        slug={params.slug}
        backHref="/signup"
        backLabel="Back to Sign Up"
      />
    </div>
  );
}
