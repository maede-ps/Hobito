"use client";

import { LinksProvider } from "@/contexts/LinksContext";

export default function Providers({ children }: ProvidersProps) {
  return <LinksProvider>{children}</LinksProvider>;
}
