import { assets } from "../../assets/assets"

export default function ChatEmptyState() {
  return (
    <div className="flex min-h-full flex-col items-center justify-center text-black dark:text-white">
      <div className="flex items-center justify-center gap-3">
        <img
          src={assets.blueshark_logo}
          alt=""
          className="h-14 w-14 rounded-full bg-white object-cover"
        />
        <h1 className="text-3xl font-bold text-center">BlueShark</h1>
      </div>
      <p className="mt-4 text-4xl sm:text-5xl text-center text-gray-400">
        Ask me anything
      </p>
    </div>
  )
}
