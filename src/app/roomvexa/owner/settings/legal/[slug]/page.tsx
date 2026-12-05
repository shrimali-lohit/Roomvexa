"use client";

import React from "react";
import { useParams } from "next/navigation";
import { LegalDocumentViewer } from "@/components/legal/legal-document-viewer";

export default function OwnerLegalDocumentPreviewPage() {
  const params = useParams<{ slug: string }>();
  return (
    <LegalDocumentViewer
      slug={params.slug}
      backHref="/roomvexa/owner/settings/legal"
      backLabel="Back to Legal & Compliance"
    />
  );
}
