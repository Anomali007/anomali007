"use client";
import { AnomaliMark } from "@/components/anomali-mark";
import { useScrollVar } from "./scroll-motion";

/** A section break: brass rules open outward from the mark like an iris. */
export function IrisDivider() {
  const ref = useScrollVar<HTMLDivElement>("enter");
  return (
    <div ref={ref} className="iris-divider" aria-hidden="true">
      <i className="iris-line l" />
      <AnomaliMark className="iris-mark" />
      <i className="iris-line r" />
    </div>
  );
}
