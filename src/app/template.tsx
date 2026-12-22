"use client";

import { usePathname, useRouter } from "next/navigation";

export default function Template({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const router = useRouter();

  return (
    <>
      {children}
      {path !== "/" && (
        <button
          type="button"
          onClick={() => (window.history.length > 1 ? router.back() : router.push("/"))}
          className="fixed top-24 left-4 z-50 flex h-11 w-11 items-center justify-center rounded-full border border-white/30 bg-black/70 text-xl text-white"
        >
          &larr;
        </button>
      )}
    </>
  );
}
