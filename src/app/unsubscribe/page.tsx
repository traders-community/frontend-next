import React from "react";
import type { Metadata } from "next";
import { constructMetadata } from "@/lib/seo/metadata";
import { UnsubscribeView } from "./unsubscribe-view";

export const metadata: Metadata = constructMetadata({
  title: "Newsletter Unsubscribe",
  description: "Manage your Trader's Community newsletter subscription status.",
  noIndex: true,
});

interface UnsubscribePageProps {
  searchParams: Promise<{ status?: string }>;
}

export default async function UnsubscribePage({ searchParams }: UnsubscribePageProps) {
  const { status } = await searchParams;
  return <UnsubscribeView status={status} />;
}
