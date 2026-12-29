"use client";

import { useEffect } from "react";
import { startFlow } from "@/lib/flow";

export default function Flow() {
  useEffect(() => startFlow(), []);
  return null;
}
