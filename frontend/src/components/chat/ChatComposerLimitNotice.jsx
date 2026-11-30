export default function ChatComposerLimitNotice({
  plan,
  resetCountdown,
  onViewPlans,
}) {
  return (
    <div
      role="status"
      className="mb-3 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-950 shadow-sm dark:border-amber-700/60 dark:bg-amber-950/40 dark:text-amber-100"
    >
      <div>
        <p className="font-semibold">You've reached today's free limit</p>
        <p className="mt-0.5 text-amber-800 dark:text-amber-200">
          {plan.credits} credits refresh in {resetCountdown}.
        </p>
      </div>
      <button
        type="button"
        onClick={onViewPlans}
        className="shrink-0 rounded-lg bg-amber-200 px-3 py-2 font-semibold transition-colors hover:bg-amber-300 dark:bg-amber-800 dark:hover:bg-amber-700"
      >
        View plans
      </button>
    </div>
  )
}
