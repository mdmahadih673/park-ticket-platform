type StateCopyProps = {
  title: string;
  description?: string;
  className?: string;
};

function classNames(...values: Array<string | undefined>) {
  return values.filter(Boolean).join(" ");
}

type LoadingSkeletonProps = {
  label?: string;
  className?: string;
};

export function LoadingSkeleton({
  label = "Loading content",
  className,
}: LoadingSkeletonProps) {
  return (
    <div
      aria-label={label}
      aria-live="polite"
      className={classNames("state-message state-message--loading", className)}
      role="status"
    >
      <span aria-hidden="true" className="state-skeleton state-skeleton--long" />
      <span aria-hidden="true" className="state-skeleton state-skeleton--short" />
    </div>
  );
}

export function EmptyState({ title, description, className }: StateCopyProps) {
  return (
    <div
      aria-live="polite"
      className={classNames("state-message state-message--empty", className)}
      role="status"
    >
      <p className="state-message__title">{title}</p>
      {description ? <p className="state-message__description">{description}</p> : null}
    </div>
  );
}

export function ErrorBanner({ title, description, className }: StateCopyProps) {
  return (
    <div
      aria-atomic="true"
      aria-live="assertive"
      className={classNames("state-message state-message--error", className)}
      role="alert"
    >
      <p className="state-message__title">{title}</p>
      {description ? <p className="state-message__description">{description}</p> : null}
    </div>
  );
}
