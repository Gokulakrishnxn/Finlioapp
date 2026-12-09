import Link from "next/link";

export default function Logo({ className = "" }: { className?: string }) {
  return (
    <Link
      href="/"
      aria-label="Finlio home"
      className={`inline-flex h-[21px] w-[72px] items-center text-[25px] font-semibold leading-none tracking-[-0.05em] text-foreground ${className}`}
    >
      finlio
    </Link>
  );
}
