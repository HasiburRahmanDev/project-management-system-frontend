export function AuthHeading({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div className="mb-6 space-y-1.5">
      <h1 className="font-heading text-2xl font-semibold tracking-tight sm:text-3xl">
        <span className="bg-gradient-to-r from-foreground via-foreground to-primary bg-clip-text text-transparent">
          {title}
        </span>
      </h1>
      <p className="text-sm text-muted-foreground">{description}</p>
    </div>
  );
}
