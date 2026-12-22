import Link from "next/link";

export default function NotFound() {
  return (
    <main className="grid flex-1 place-items-center bg-charcoal px-6 py-24 text-center">
      <div>
        <p className="font-display text-7xl font-extrabold text-aqua">404</p>
        <h1 className="mt-4 text-3xl font-extrabold text-white">Page not found</h1>
        <p className="mt-3 text-white/70">The page you are looking for does not exist or has moved.</p>
        <Link href="/" className="btn-primary mt-8">Back to Home</Link>
      </div>
    </main>
  );
}
