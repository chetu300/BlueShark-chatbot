import { getCreditPlan, getImageUploadsUsed } from "../../config/creditPlans"
import { assets } from "../../assets/assets"

export default function SidebarAccountFooter({
  user,
  theme,
  onThemeChange,
  onNavigate,
  onClose,
  onLogout,
}) {
  const plan = getCreditPlan(user?.planId)
  const remainingImages = Math.max(
    0,
    plan.monthlyImageLimit - getImageUploadsUsed(user)
  )
  const resetTime =
    user?.planId === "free" && user.freeCreditsPeriodStart
      ? new Date(
          new Date(user.freeCreditsPeriodStart).getTime() + 24 * 60 * 60 * 1000
        ).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })
      : null

  return (
    <div className="mt-3 flex flex-col gap-4 text-sm">
      <button
        type="button"
        onClick={() => {
          onNavigate("/credits")
          onClose()
        }}
        className="flex items-center gap-3 text-left hover:opacity-80"
      >
        <img src={assets.diamond_icon} className="w-5 dark:invert" alt="" />
        <span>
          <span className="block dark:text-white">
            {plan.name} · {user?.credits || 0} credits
          </span>
          {resetTime && (
            <span className="block text-xs text-gray-700 dark:text-gray-400">
              Daily credits reset at {resetTime}
            </span>
          )}
          <span className="block text-xs text-gray-700 dark:text-gray-400">
            {remainingImages} image uploads left this month
          </span>
        </span>
      </button>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <img src={assets.theme_icon} className="w-5" alt="" />
          <p className="dark:text-white">Dark Mode</p>
        </div>
        <label className="relative inline-flex cursor-pointer items-center">
          <input
            type="checkbox"
            checked={theme === "dark"}
            onChange={() => onThemeChange(theme === "dark" ? "light" : "dark")}
            className="peer sr-only"
          />
          <span className="h-5 w-9 rounded-full bg-gray-400 transition-all peer-checked:bg-blue-400" />
          <span className="absolute left-1 top-1 h-3 w-3 rounded-full bg-white transition-transform peer-checked:translate-x-4" />
        </label>
      </div>
      <div className="flex items-center gap-2">
        <img src={assets.user_icon} className="w-7 rounded-full" alt="" />
        <p className="flex-1 truncate dark:text-white">
          {user?.name || "Login your account"}
        </p>
        {user && (
          <button type="button" onClick={onLogout} aria-label="Log out">
            <img src={assets.logout_icon} className="h-5" alt="" />
          </button>
        )}
      </div>
      <button
        type="button"
        onClick={onClose}
        className="absolute right-3 top-3 md:hidden"
        aria-label="Close sidebar"
      >
        <img src={assets.close_icon} className="h-5 w-5 not-dark:invert" alt="" />
      </button>
    </div>
  )
}
