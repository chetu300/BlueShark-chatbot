import moment from "moment"
import { assets } from "../../assets/assets"

export default function SidebarChatList({ chats, search, onDelete, onSelect }) {
  const normalizedSearch = search.trim().toLowerCase()
  const filteredChats = chats.filter((chat) =>
    (chat.messages[0]?.content || chat.name)
      .toLowerCase()
      .includes(normalizedSearch)
  )

  return (
    <>
      {chats.length > 0 && (
        <p className="mb-3 mt-6 w-full shrink-0 self-start text-sm uppercase tracking-wide text-white">
          Recent Chats
        </p>
      )}
      <div
        aria-label="Recent chats"
        className="min-h-0 w-full flex-1 space-y-2 overflow-y-auto overscroll-contain pr-1"
      >
        {chats.length === 0 && (
          <p className="mt-4 text-sm text-gray-700 dark:text-gray-300">
            No chats yet
          </p>
        )}
        {normalizedSearch && filteredChats.length === 0 && (
          <p className="mt-4 text-sm text-gray-700 dark:text-gray-300">
            No search results found
          </p>
        )}
        {filteredChats.map((chat) => (
          <div
            key={chat._id}
            onClick={() => onSelect(chat)}
            className="flex w-full cursor-pointer items-center justify-between rounded-md bg-blue-200 p-3 transition hover:bg-blue-400 dark:bg-blue-900 dark:hover:bg-white/30"
          >
            <div className="flex flex-col overflow-hidden">
              <p className="truncate text-sm text-gray-800 dark:text-gray-200">
                {chat.messages[0]?.content
                  ? chat.messages[0].content.slice(0, 32)
                  : chat.name}
              </p>
              <p className="mt-1 text-[11px] text-gray-500 dark:text-gray-400">
                {chat.updatedAt ? moment(chat.updatedAt).fromNow() : ""}
              </p>
            </div>
            <img
              onClick={(event) => onDelete(event, chat._id)}
              src={assets.bin_icon}
              alt="Delete chat"
              className="h-4 w-4 transition hover:opacity-100"
            />
          </div>
        ))}
      </div>
    </>
  )
}
