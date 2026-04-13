import Link from "next/link";

export default function Home() {
  return (
    <main className="flex min-h-dvh items-center justify-center p-6">
      <Link
        href="/docs"
        className="text-sm text-foreground underline underline-offset-4 hover:opacity-80"
      >
        Go to docs
      </Link>
    </main>
  );
}
