const STEPS = ["Service", "Dentist", "Date & Time", "Your Details", "Done"];

export default function StepIndicator({ current }: { current: number }) {
  return (
    <ol className="mb-8 flex flex-wrap items-center gap-2 text-sm">
      {STEPS.map((label, i) => {
        const state =
          i < current ? "done" : i === current ? "active" : "upcoming";
        return (
          <li key={label} className="flex items-center gap-2">
            <span
              className={[
                "flex h-7 w-7 items-center justify-center rounded-full text-xs font-semibold",
                state === "done" && "bg-brand-600 text-white",
                state === "active" &&
                  "border-2 border-brand-600 text-brand-700",
                state === "upcoming" && "border border-slate-200 text-slate-400",
              ]
                .filter(Boolean)
                .join(" ")}
            >
              {state === "done" ? "✓" : i + 1}
            </span>
            <span
              className={
                state === "upcoming"
                  ? "text-slate-400"
                  : "font-medium text-slate-700"
              }
            >
              {label}
            </span>
            {i < STEPS.length - 1 && (
              <span className="mx-1 hidden h-px w-6 bg-slate-200 sm:block" />
            )}
          </li>
        );
      })}
    </ol>
  );
}
