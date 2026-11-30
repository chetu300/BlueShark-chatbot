import { useState } from "react"
import toast from "react-hot-toast"
import { useAppContext } from "../context/AppContext"
import { assets } from "../assets/assets"
import SidebarAccountFooter from "./sidebar/SidebarAccountFooter"
import SidebarChatList from "./sidebar/SidebarChatList"

export default function SideBar({ isMenuOpen, setIsMenuOpen }) {
  const {
    chats,
    navigate,
    theme,
    setSelectedChat,
    setTheme,
    user,
    createNewChat,
    axios,
    setChats,
    fetchUserChats,
    token,
    setToken,
    demoMode,
  } = useAppContext()
  const [search, setSearch] = useState("")

  const logout = () => {
    localStorage.removeItem("token")
    setToken(null)
    toast.success("Logged out successfully")
  }

  const deleteChat = async (event, chatId) => {
    event.stopPropagation()
    if (!window.confirm("Are you sure you want to delete this chat?")) return

    try {
      if (demoMode) {
        setChats((previous) => previous.filter((chat) => chat._id !== chatId))
        toast.success("Demo chat deleted")
        return
      }
      const { data } = await axios.post(
        "/api/chat/delete",
        { chatId },
        { headers: { Authorization: token } }
      )
      if (!data.success) {
        toast.error(data.message)
        return
      }
      setChats((previous) => previous.filter((chat) => chat._id !== chatId))
      await fetchUserChats()
      toast.success(data.message)
    } catch (error) {
      toast.error(error.message)
    }
  }

  const selectChat = (chat) => {
    navigate("/")
    setSelectedChat(chat)
    setIsMenuOpen(false)
  }

  return (
    <>
      {isMenuOpen && (
        <div
          onClick={() => setIsMenuOpen(false)}
          className="fixed inset-0 z-40 bg-black/40 md:hidden"
        />
      )}
      <aside
        className={`fixed left-0 top-0 z-50 flex h-[100dvh] w-72 flex-col justify-between bg-blue-300 p-5 transition-transform duration-300 dark:bg-black md:relative md:w-80 md:translate-x-0 ${
          isMenuOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex min-h-0 flex-1 flex-col items-center">
          <div className="flex items-center justify-center gap-2">
            <img
              src={assets.blueshark_logo}
              alt=""
              className="h-11 w-11 rounded-full bg-white object-cover"
            />
            <h1 className="text-center text-3xl font-bold text-black dark:text-white">
              BlueShark
            </h1>
          </div>
          <button
            type="button"
            className="mt-6 flex w-full justify-center rounded-md bg-blue-200 py-3 text-lg transition hover:bg-blue-300 dark:bg-blue-900 dark:text-white dark:hover:bg-blue-800"
            onClick={createNewChat}
          >
            <span className="mr-2 text-xl">+</span> New Chat
          </button>
          <div className="mt-6 flex w-full items-center rounded-md bg-blue-200 p-3 dark:bg-blue-900 dark:text-white">
            <input
              type="text"
              onChange={(event) => setSearch(event.target.value)}
              value={search}
              placeholder="Search conversations"
              className="w-full bg-transparent text-sm outline-none placeholder:text-gray-500 dark:placeholder:text-gray-100"
            />
          </div>
          <SidebarChatList
            chats={chats}
            search={search}
            onDelete={deleteChat}
            onSelect={selectChat}
          />
        </div>

        <SidebarAccountFooter
          user={user}
          theme={theme}
          onThemeChange={setTheme}
          onNavigate={navigate}
          onClose={() => setIsMenuOpen(false)}
          onLogout={logout}
        />
      </aside>
    </>
  )
}
