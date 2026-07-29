export function PageHeader({
  title,
  subtitle,
}: {
  title: string;
  subtitle?: string;
}) {
  return (
    <div className="border-b border-rule pb-8">
      <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">{title}</h1>
      {subtitle && (
        <p className="measure mt-3 text-sm leading-relaxed text-dim">
          {subtitle}
        </p>
      )}
    </div>
  );
}
