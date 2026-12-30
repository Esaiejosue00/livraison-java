import Link from "next/link";

/** Une cigogne qui porte un colis, dessinée en quelques traits. */
export function Logo() {
  return (
    <Link href="/" className="flex items-center gap-2 text-2xl font-extrabold tracking-tight">
      <svg viewBox="0 0 48 40" className="h-9 w-11" aria-hidden="true">
        <path d="M46 6c-9 0-13 3-16 8L4 4c3 10 10 17 21 19 8 1 13-3 13-9 0-3 3-5 8-8Z" fill="currentColor" />
        <path d="M38 8 47 12l-8 1Z" fill="#d32d1b" />
        <path d="M27 23v5" stroke="#d32d1b" strokeWidth="2" />
        <rect x="21" y="28" width="12" height="10" rx="1" fill="#d09c63" />
        <path d="M27 28v10" stroke="#fff" strokeWidth="2" />
      </svg>
      Cigogne
    </Link>
  );
}
