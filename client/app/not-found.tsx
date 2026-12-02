import Link from "next/link";

export default function NotFound() {
  return (
    <div>
      <h1 className="text-3xl text-ink">That page is not here</h1>
      <p className="mt-2">
        <Link href="/" className="underline">
          Back to Home
        </Link>
      </p>
    </div>
  );
}
