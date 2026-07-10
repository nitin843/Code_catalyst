import { Bot, MessageCircle, Send, X } from 'lucide-react'
import { useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import { askChatbot } from '../services/chatbotApi.js'
import Price from './Price.jsx'

const initialMessages = [
  {
    id: 'welcome',
    role: 'assistant',
    content: 'Namaste. I can help you find local Nepali products by budget, recipient, occasion, or category.',
    products: [],
  },
]

const quickPrompts = [
  'Gift for my mom under 2000',
  'How does delivery work?',
  'Can I pay cash on delivery?',
  'How do I contact a seller?',
  'What if my item is damaged?',
]

export default function BuyerChatbot() {
  const { user } = useAuth()
  const [open, setOpen] = useState(false)
  const [messages, setMessages] = useState(initialMessages)
  const [draft, setDraft] = useState('')
  const [sending, setSending] = useState(false)
  const inputRef = useRef(null)
  const visibleMessages = useMemo(() => messages.filter((message) => message.content), [messages])

  if (user?.role === 'seller') return null

  const sendMessage = async (content) => {
    const text = content.trim()
    if (!text || sending) return

    const userMessage = {
      id: crypto.randomUUID(),
      role: 'user',
      content: text,
      products: [],
    }
    const nextMessages = [...messages, userMessage]

    setMessages(nextMessages)
    setDraft('')
    setSending(true)

    try {
      const response = await askChatbot({ messages: nextMessages })
      setMessages((current) => [
        ...current,
        {
          id: crypto.randomUUID(),
          role: 'assistant',
          content: response.reply,
          products: response.products,
          source: response.source,
        },
      ])
    } catch (error) {
      setMessages((current) => [
        ...current,
        {
          id: crypto.randomUUID(),
          role: 'assistant',
          content: error.message || 'I could not reach the assistant right now.',
          products: [],
          tone: 'error',
        },
      ])
    } finally {
      setSending(false)
      window.setTimeout(() => inputRef.current?.focus(), 0)
    }
  }

  return (
    <div className="fixed bottom-4 right-4 z-50 flex max-w-[calc(100vw-2rem)] flex-col items-end">
      {open && (
        <section className="mb-3 flex h-[min(620px,calc(100dvh-7rem))] w-[min(390px,calc(100vw-2rem))] flex-col overflow-hidden rounded-lg border border-stone-200 bg-white shadow-2xl">
          <header className="flex items-center justify-between gap-3 border-b border-stone-200 bg-red-800 px-4 py-3 text-white">
            <div className="flex items-center gap-3">
              <span className="flex size-9 items-center justify-center rounded-lg bg-white/15">
                <Bot className="size-5" aria-hidden="true" />
              </span>
              <div>
                <h2 className="text-sm font-bold">NepShip Assistant</h2>
                <p className="text-xs font-semibold text-red-50">Buyer support</p>
              </div>
            </div>
            <button className="flex size-9 items-center justify-center rounded-lg hover:bg-white/10" onClick={() => setOpen(false)} type="button" aria-label="Close chatbot">
              <X className="size-5" aria-hidden="true" />
            </button>
          </header>

          <div className="flex-1 space-y-3 overflow-y-auto bg-stone-50 p-4">
            {visibleMessages.map((message) => (
              <article className={`max-w-[92%] rounded-lg px-3 py-2 text-sm leading-6 shadow-sm ${message.role === 'user' ? 'ml-auto bg-red-800 text-white' : message.tone === 'error' ? 'bg-red-50 text-red-900' : 'bg-white text-stone-800'}`} key={message.id}>
                <p>{message.content}</p>
                {message.products?.length > 0 && (
                  <div className="mt-3 space-y-2">
                    {message.products.map((product) => (
                      <Link className="grid grid-cols-[56px_1fr] gap-3 rounded-lg border border-stone-200 bg-white p-2 text-stone-800 hover:border-red-200 hover:bg-red-50" key={product.id} to={`/products/${product.slug}`} onClick={() => setOpen(false)}>
                        <img className="size-14 rounded-md object-cover" src={product.image} alt={product.name} />
                        <span>
                          <span className="block font-bold leading-5">{product.name}</span>
                          <Price amount={product.price} className="mt-1" nprClassName="text-sm font-bold text-red-800" usdClassName="text-xs font-semibold text-stone-500" />
                          {product.recommendationReason && <span className="mt-1 block text-xs leading-5 text-stone-600">{product.recommendationReason}</span>}
                        </span>
                      </Link>
                    ))}
                  </div>
                )}
              </article>
            ))}
            {sending && (
              <article className="max-w-[86%] rounded-lg bg-white px-3 py-2 text-sm font-semibold text-stone-500 shadow-sm">
                Thinking...
              </article>
            )}
          </div>

          <div className="border-t border-stone-200 bg-white p-3">
            <div className="mb-3 flex gap-2 overflow-x-auto pb-1">
              {quickPrompts.map((prompt) => (
                <button className="shrink-0 rounded-full border border-red-100 bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-800 hover:bg-red-100" disabled={sending} key={prompt} onClick={() => sendMessage(prompt)} type="button">
                  {prompt}
                </button>
              ))}
            </div>
            <form className="flex gap-2" onSubmit={(event) => {
              event.preventDefault()
              sendMessage(draft)
            }}>
              <input className="min-h-11 flex-1 rounded-lg border border-stone-200 px-3 text-sm outline-none focus:border-red-700 focus:ring-2 focus:ring-red-100" disabled={sending} placeholder="Ask NepShip..." ref={inputRef} value={draft} onChange={(event) => setDraft(event.target.value)} />
              <button className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-red-800 text-white hover:bg-red-900 disabled:cursor-not-allowed disabled:opacity-60" disabled={sending || !draft.trim()} type="submit" aria-label="Send message">
                <Send className="size-5" aria-hidden="true" />
              </button>
            </form>
          </div>
        </section>
      )}

      <button className="flex min-h-12 items-center gap-2 rounded-lg bg-red-800 px-4 font-bold text-white shadow-xl hover:-translate-y-0.5 hover:bg-red-900" onClick={() => {
        setOpen((current) => !current)
        window.setTimeout(() => inputRef.current?.focus(), 0)
      }} type="button">
        <MessageCircle className="size-5" aria-hidden="true" />
        Chat
      </button>
    </div>
  )
}
