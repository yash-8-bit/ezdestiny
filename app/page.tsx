import { Button } from "@/components/ui/button";
import { Metadata } from "next";
import { Bricolage_Grotesque, JetBrains_Mono } from "next/font/google";
import Link from "next/link";

const display = Bricolage_Grotesque({
  subsets: ["latin"],
  weight: ["600", "700"],
  display: "swap",
});

const mono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400"],
  display: "swap",
});

export default function Home() {
  return (
    <main className="relative flex min-h-screen w-full flex-col items-center justify-center overflow-hidden bg-[#050607] px-6 text-center">
      
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 70% 50% at 50% 0%, rgba(34, 211, 238, 0.18), transparent 70%)",
        }}
      />

      <div className="relative flex flex-col items-center">
        <h1
          className={`${display.className} text-6xl font-bold tracking-tight text-white sm:text-8xl`}
        >
          EzDestiny
        </h1>

        <p className="mt-5 max-w-sm text-balance text-base text-zinc-400 sm:text-lg">
          Send a request. Read the response.
        </p>

        <Button
          asChild
          size="lg"
          className="mt-10 cursor-pointer"
        >
          <Link href="/request">Start testing</Link>
        </Button>

        <p className="mt-1 text-sm text-zinc-500">Free to use</p>
      </div>

      <div
        className={`${mono.className} absolute bottom-10 flex items-center gap-3 rounded-full border border-white/10 px-4 py-2 text-xs text-zinc-400 sm:text-sm`}
      >
        <span className="size-1.5 rounded-full bg-emerald-400" />
        <span>GET /api/destiny</span>
        <span className="text-emerald-400">200 OK</span>
        <span className="text-zinc-600">21 ms</span>
      </div>
    </main>
  );
}

export const metadata: Metadata = {
  title: "EzDestiny API Testing Platform",
  description:
    "Test and debug your APIs with EzDestiny—an easy API tester built for fast request sending and clear responses.",
};