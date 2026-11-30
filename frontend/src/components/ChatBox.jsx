import React, { useEffect, useRef, useState } from "react"
import toast from "react-hot-toast"
import { useAppContext } from "../context/AppContext"
import { getCreditPlan, getImageUploadsUsed } from "../config/creditPlans"
import { useChatSession } from "../hooks/useChatSession"
import { assets } from "../assets/assets"
import AIProviderSelect from "./AIProviderSelect"
import AttachMenu from "./AttachMenu"
import AttachmentPreview from "./attachment/AttachmentPreview"
import ChatComposerLimitNotice from "./chat/ChatComposerLimitNotice"
import ChatEmptyState from "./chat/ChatEmptyState"
import Message from "./Message"
import VoiceChatControl from "./VoiceChatControl"

export default function ChatBox() {
  const {
    selectedChat,
    user,
    axios,
    setUser,
    token,
    demoMode,
    fetchUser,
    navigate,
  } = useAppContext()
  const promptRef = useRef(null)
  const bottomRef = useRef(null)
  const voiceRef = useRef(null)
  const [clock, setClock] = useState(Date.now())

  const {
    messages,
    loading,
    prompt,
    setPrompt,
    aiProvider,
    setAiProvider,
    listening,
    setListening,
    files,
    setFiles,
    sendMessage,
  } = useChatSession({
    selectedChat,
    user,
    axios,
    setUser,
    token,
    demoMode,
  })

  const plan = getCreditPlan(user?.planId)
  const freeCreditsResetAt =
    plan._id === "free" && user?.freeCreditsPeriodStart
      ? new Date(
          new Date(user.freeCreditsPeriodStart).getTime() +
            (plan.creditRenewalHours || 24) * 60 * 60 * 1000
        )
      : null
  const freeCreditsResetAtMs = freeCreditsResetAt?.getTime() ?? null
  const freeCreditsExhausted =
    plan._id === "free" && Number(user?.credits || 0) <= 0
  const millisecondsUntilReset = freeCreditsResetAt
    ? Math.max(0, freeCreditsResetAt.getTime() - clock)
    : null
  const resetCountdown =
    millisecondsUntilReset === null
      ? "within 24 hours"
      : `${Math.floor(millisecondsUntilReset / 3600000)}h ${Math.floor(
          (millisecondsUntilReset % 3600000) / 60000
        )}m`
  const imageUploadsRemaining = Math.max(
    0,
    plan.monthlyImageLimit -
      getImageUploadsUsed(user) -
      files.filter((file) => file.type.startsWith("image/")).length
  )
  const sendDisabled =
    loading ||
    listening ||
    freeCreditsExhausted ||
    (!prompt.trim() && files.length === 0)

  useEffect(() => {
    if (freeCreditsResetAtMs === null) return

    let refreshed = false
    const updateClock = () => {
      const now = Date.now()
      setClock(now)
      if (now >= freeCreditsResetAtMs && !refreshed) {
        refreshed = true
        fetchUser()
      }
    }
    const intervalId = window.setInterval(updateClock, 30000)
    updateClock()
    return () => window.clearInterval(intervalId)
  }, [fetchUser, freeCreditsResetAtMs])

  useEffect(() => {
    const textarea = promptRef.current
    if (!textarea) return
    textarea.style.height = "auto"
    const maxHeight = 200
    textarea.style.height = `${Math.min(textarea.scrollHeight, maxHeight)}px`
    textarea.style.overflowY =
      textarea.scrollHeight > maxHeight ? "auto" : "hidden"
  }, [prompt])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" })
  }, [messages])

  const submitPrompt = (text = prompt) => {
    if (sendDisabled) return
    voiceRef.current?.cancelListening()
    sendMessage(text)
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    submitPrompt()
  }

  const handlePromptKeyDown = (event) => {
    if (
      event.key === "Enter" &&
      !event.shiftKey &&
      !event.nativeEvent.isComposing
    ) {
      event.preventDefault()
      submitPrompt()
    }
  }

  return (
    <div className="flex h-full min-h-0 flex-col overflow-hidden dark:bg-[#0f0f17]">
      <div className="flex-1 min-h-0 overflow-y-auto">
        {messages.length === 0 && <ChatEmptyState />}
        {messages.map((message, index) => (
          <Message key={index} message={message} />
        ))}
        {loading && (
          <div className="loader flex items-center gap-1.5 py-3">
            <div className="w-1.5 h-1.5 rounded-full bg-gray-400 dark:bg-white animate-bounce" />
            <div className="w-1.5 h-1.5 rounded-full bg-gray-400 dark:bg-white animate-bounce" />
            <div className="w-1.5 h-1.5 rounded-full bg-gray-400 dark:bg-white animate-bounce" />
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      <form
        className="mx-auto w-full max-w-3xl shrink-0 px-3 pt-2 pb-3 sm:px-6"
        onSubmit={handleSubmit}
      >
        {freeCreditsExhausted && (
          <ChatComposerLimitNotice
            plan={plan}
            resetCountdown={resetCountdown}
            onViewPlans={() => navigate("/credits")}
          />
        )}
        <AttachmentPreview
          files={files}
          disabled={loading}
          onRemove={(id) =>
            setFiles((previous) => previous.filter((file) => file.id !== id))
          }
        />
        <div className="flex flex-col items-stretch gap-1.5 rounded-3xl border border-gray-300 bg-gray-100 px-3 py-2 shadow-sm transition-colors focus-within:border-sky-400 focus-within:ring-4 focus-within:ring-sky-100 dark:border-white/15 dark:bg-[#303030] dark:text-white dark:focus-within:border-sky-500 dark:focus-within:ring-sky-950/50 sm:flex-row sm:items-center sm:gap-2 sm:px-2 sm:py-1.5">
          <textarea
            ref={promptRef}
            value={prompt}
            onChange={(event) => setPrompt(event.target.value)}
            onKeyDown={handlePromptKeyDown}
            disabled={loading || listening}
            rows={1}
            className={`order-1 min-h-10 max-h-[200px] w-full resize-none overflow-y-hidden bg-transparent px-1 py-2 text-base leading-6 text-gray-900 outline-none placeholder:text-left placeholder:text-gray-500 dark:text-white dark:placeholder:text-gray-400 sm:order-3 sm:min-w-0 sm:flex-1 ${
              prompt ? "" : "lg:content-center"
            }`}
            placeholder={listening ? "Listening..." : "Type your prompt here"}
          />
          <div className="order-2 flex w-full items-center justify-between sm:contents">
            <div className="flex items-center gap-1 sm:contents">
              <AttachMenu
                className="sm:order-1"
                disabled={loading}
                fileCount={files.length}
                maxAttachments={plan.maxAttachments}
                canUploadImages={plan.monthlyImageLimit > 0}
                imageUploadsRemaining={imageUploadsRemaining}
                onAdd={(next) => {
                  if (next.some((file) => file.type.startsWith("image/"))) {
                    if (aiProvider !== "gemini") {
                      localStorage.setItem("aiProvider", "gemini")
                      setAiProvider("gemini")
                      toast(
                        "Images are read with Gemini. Provider switched to Gemini."
                      )
                    }
                  }
                  setFiles((previous) => [...previous, ...next].slice(0, 5))
                }}
              />
              <AIProviderSelect
                value={aiProvider}
                onChange={setAiProvider}
                className="sm:order-2"
              />
            </div>
            <div className="flex items-center gap-1 sm:contents">
              <VoiceChatControl
                ref={voiceRef}
                className="sm:order-4"
                prompt={prompt}
                onSendMessage={sendMessage}
                disabled={loading || freeCreditsExhausted}
                onListeningChange={setListening}
              />
              <button
                type="submit"
                disabled={sendDisabled}
                aria-label="Send"
                className="order-5 flex h-10 w-10 shrink-0 items-center justify-center rounded-full transition-transform hover:scale-105 disabled:cursor-not-allowed disabled:opacity-80"
              >
                <img
                  src={loading ? assets.stop_icon : assets.send_icon}
                  alt=""
                  className="w-8 cursor-pointer drop-shadow-sm"
                />
              </button>
            </div>
          </div>
        </div>
      </form>
    </div>
  )
}
