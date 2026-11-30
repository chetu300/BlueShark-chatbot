import { useEffect, useState } from "react"
import toast from "react-hot-toast"

export function useChatSession({
  selectedChat,
  user,
  axios,
  setUser,
  token,
  demoMode,
}) {
  const [messages, setMessages] = useState([])
  const [loading, setLoading] = useState(false)
  const [prompt, setPrompt] = useState("")
  const [aiProvider, setAiProvider] = useState(
    () => (localStorage.getItem("aiProvider") === "groq" ? "groq" : "gemini")
  )
  const [listening, setListening] = useState(false)
  const [files, setFiles] = useState([])

  useEffect(() => {
    setMessages(selectedChat?.messages || [])
  }, [selectedChat])

  async function sendMessage(text) {
    const trimmed = text.trim()
    if (loading) return
    if (!trimmed && files.length === 0) return
    if (!user) return toast("Login to send message")
    if (!selectedChat?._id) return toast.error("Open a chat first")
    if (demoMode) return

    setLoading(true)
    setPrompt("")
    setFiles([])
    const timestamp = Date.now()

    setMessages((previous) => [
      ...previous,
      {
        role: "user",
        content: trimmed || files.map((file) => file.name).join(", "),
        timestamp,
        attachments: files,
      },
      { role: "assistant", content: "", timestamp },
    ])

    try {
      const apiUrl = axios.defaults.baseURL
        ? new URL("/api/message/text", axios.defaults.baseURL)
        : "/api/message/text"
      const response = await fetch(apiUrl, {
        method: "POST",
        headers: {
          Authorization: token,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          chatId: selectedChat._id,
          prompt: trimmed,
          provider: aiProvider,
          attachments: files.map(({ name, type, text: fileText, dataUrl }) => ({
            name,
            type,
            text: fileText,
            dataUrl,
          })),
        }),
      })

      if (!response.ok) {
        const data = await response.json()
        throw new Error(data.message || "Failed to get a response")
      }
      if (!response.body) throw new Error("Streaming response is not available")

      const reader = response.body.getReader()
      const decoder = new TextDecoder()
      let pending = ""
      let finalReply
      let finalUsage

      const processLine = (line) => {
        if (!line.trim()) return
        const event = JSON.parse(line)
        if (event.error) throw new Error(event.error)
        if (event.content) {
          setMessages((previous) =>
            previous.map((message) =>
              message.role === "assistant" && message.timestamp === timestamp
                ? { ...message, content: message.content + event.content }
                : message
            )
          )
        }
        if (event.done) {
          finalReply = event.reply
          finalUsage = event.usage
        }
      }

      while (true) {
        const { value, done } = await reader.read()
        pending += decoder.decode(value || new Uint8Array(), { stream: !done })
        const lines = pending.split("\n")
        pending = lines.pop() || ""
        lines.forEach(processLine)
        if (done) break
      }
      processLine(pending)
      if (!finalReply) throw new Error("The response ended before completion")

      setMessages((previous) =>
        previous.map((message) =>
          message.role === "assistant" && message.timestamp === timestamp
            ? finalReply
            : message
        )
      )
      if (finalUsage) setUser((previous) => ({ ...previous, ...finalUsage }))
    } catch (error) {
      toast.error(error.message)
      setPrompt(trimmed)
      setFiles(files)
      setMessages((previous) => previous.filter((message) => message.timestamp !== timestamp))
    } finally {
      setLoading(false)
    }
  }

  return {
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
  }
}
