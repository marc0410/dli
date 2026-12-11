"use client";

import { useEffect } from "react";

export function IconsaxRegistry() {
  useEffect(() => {
    void import("iconsax");
  }, []);
  return null;
}
