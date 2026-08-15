import { useEffect, useRef, useState } from 'react'
import { Sparkles, Send, Bot, CornerDownLeft, Lightbulb } from 'lucide-react'
import { useApp } from '../context/AppContext'
import { PageHeader } from '../components/layout/PageHeader'
import { Avatar } from '../components/ui/Avatar'
import { Button } from '../components/ui/Button'

const SUGGESTIONS = [
  'Which houses have overdue invoices?',
  'Summarise my occupancy this month',
  'How much rent is outstanding?',
  'Show me open maintenance requests',
]

const WELCOME = {
  role: 'assistant',
  text: "Hi, I'm your rental management assistant. Ask me about occupancy, rent collection, maintenance, or anything in your portfolio.",
}

const canned = {
  overdue: 'Based on your records, there are overdue invoices across your properties. I recommend reviewing the billing module and sending payment reminders to affected tenants.',
  occupancy: 'Your occupancy is currently strong. I can break this down by house and room type — check the Reports module for the full occupancy report.',
  outstanding: 'The outstanding rent figure combines pending and overdue invoices. Head to Billing → Invoices and apply the "Not paid" filter to see the full list.',
  maintenance: 'There are open maintenance requests that need attention. Review the highest-priority ones first in the Maintenance module.',
}

export default function Assistant() {
  const { currentUser } = useApp()
  const [messages, setMessages] = useState([WELCOME])
  const [input, setInput] = useState('')
  const [thinking, setThinking] = useState(false)
  const bottomRef = useRef(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, thinking])

  function respondTo(text) {
    const lower = text.toLowerCase()
    if (lower.includes('overdue') || lower.includes('invoice')) return canned.overdue
    if (lower.includes('occup') || lower.includes('vacan')) return canned.occupancy
    if (lower.includes('outstanding') || lower.includes('rent') || lower.includes('collect')) return canned.outstanding
    if (lower.includes('maintenance') || lower.includes('repair')) return canned.maintenance
    return 'I can help with questions about occupancy, rent collection, maintenance, and your properties. Try one of the suggestions below, or browse the relevant module for details.'
  }

  function send(text) {
    const trimmed = (text || input).trim()
    if (!trimmed || thinking) return
    setMessages((m) => [...m, { role: 'user', text: trimmed }])
    setInput('')
    setThinking(true)
    setTimeout(() => {
      setMessages((m) => [...m, { role: 'assistant', text: respondTo(trimmed) }])
      setThinking(false)
    }, 900)
  }

  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        title="AI Assistant"
        description="Ask questions about your rental portfolio"
        icon={Sparkles}
      />

      <div className="flex h-[calc(100vh-260px)] min-h-[420px] flex-col rounded-2xl border border-edge bg-panel">
        <div className="flex-1 overflow-y-auto px-4 py-4">
          <div className="mx-auto flex max-w-2xl flex-col gap-4">
            {messages.map((m, i) =>
              m.role === 'user' ? (
                <div key={i} className="flex justify-end gap-2.5">
                  <div className="max-w-[80%] rounded-2xl rounded-br-sm bg-primary-600 px-3.5 py-2.5 text-sm text-white">
                    {m.text}
                  </div>
                  <Avatar firstName={currentUser?.firstName} lastName={currentUser?.lastName} size="sm" />
                </div>
              ) : (
                <div key={i} className="flex items-start gap-2.5">
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary-100 text-primary-700 dark:bg-primary-500/20 dark:text-primary-300">
                    <Bot className="size-4.5" aria-hidden="true" />
                  </span>
                  <div className="max-w-[80%] rounded-2xl rounded-tl-sm border border-edge bg-panel px-3.5 py-2.5 text-sm leading-relaxed text-ink-2 shadow-sm">
                    {m.text}
                  </div>
                </div>
              ),
            )}
            {thinking && (
              <div className="flex items-start gap-2.5">
                <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary-100 text-primary-700 dark:bg-primary-500/20 dark:text-primary-300">
                  <Bot className="size-4.5" aria-hidden="true" />
                </span>
                <div className="flex items-center gap-1.5 rounded-2xl rounded-tl-sm border border-edge bg-panel px-4 py-3">
                  <span className="size-1.5 animate-bounce rounded-full bg-ink-3" />
                  <span className="size-1.5 animate-bounce rounded-full bg-ink-3 [animation-delay:120ms]" />
                  <span className="size-1.5 animate-bounce rounded-full bg-ink-3 [animation-delay:240ms]" />
                </div>
              </div>
            )}
            {messages.length === 1 && !thinking && (
              <div className="mt-2">
                <p className="mb-2 flex items-center gap-1.5 text-xs font-medium uppercase tracking-wide text-ink-3">
                  <Lightbulb className="size-3.5" aria-hidden="true" /> Try asking
                </p>
                <div className="flex flex-wrap gap-2">
                  {SUGGESTIONS.map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => send(s)}
                      className="rounded-full border border-edge-strong bg-panel px-3 py-1.5 text-sm text-ink-2 transition-colors hover:border-primary-500 hover:text-primary-600 dark:hover:text-primary-400"
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>
        </div>

        <div className="border-t border-edge px-4 py-3">
          <form
            onSubmit={(e) => {
              e.preventDefault()
              send()
            }}
            className="mx-auto flex max-w-2xl gap-2"
          >
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about your portfolio…"
              className="h-11 flex-1 rounded-xl border border-edge-strong bg-panel px-3.5 text-sm text-ink placeholder:text-ink-3 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
            />
            <Button type="submit" variant="primary" size="md" leftIcon={Send} disabled={!input.trim() || thinking}>
              Send
            </Button>
          </form>
          <p className="mx-auto mt-2 flex max-w-2xl items-center justify-center gap-1 text-xs text-ink-3">
            <CornerDownLeft className="size-3" aria-hidden="true" /> Press Enter to send · responses are simulated in this demo
          </p>
        </div>
      </div>
    </div>
  )
}