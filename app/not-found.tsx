import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-5xl flex-col justify-center px-5 sm:px-8">
      <p className="text-[0.625rem] tracking-[0.3em] text-dim">ERROR</p>
      <h1 className="mt-3 text-4xl font-bold tracking-tight sm:text-6xl">404</h1>
      <p className="mt-4 text-sm text-dim">
        No route resolves here. The page was moved, or never existed.
      </p>
      <Link
        href="/"
        className="bracket mt-8 w-fit border border-rule px-3 py-1.5 text-xs text-dim transition-colors hover:border-brand hover:text-brand"
      >
        [ home ]
      </Link>
    </div>
  );
}
