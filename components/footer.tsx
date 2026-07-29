const CONTACTS = [
  { label: "email", href: "mailto:johntharian@gmail.com" },
  { label: "github", href: "https://github.com/johntharian" },
  { label: "linkedin", href: "https://linkedin.com/in/johntharian" },
];

export function Footer() {
  return (
    <footer className="mt-24 border-t border-rule">
      <div className="mx-auto flex max-w-5xl flex-col gap-3 px-5 py-6 text-xs text-dim sm:flex-row sm:items-center sm:justify-between sm:px-8">
        <div className="flex gap-5">
          {CONTACTS.map(({ label, href }) => (
            <a
              key={label}
              href={href}
              target={href.startsWith("http") ? "_blank" : undefined}
              rel={href.startsWith("http") ? "noreferrer" : undefined}
              className="transition-colors hover:text-brand"
            >
              [ {label} ]
            </a>
          ))}
        </div>
        <span aria-hidden className="tracking-widest">
          © {new Date().getFullYear()}
        </span>
      </div>
    </footer>
  );
}
