import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { MessageCircle, Send, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import type { CakeSelection } from '../data/bakeryData';
import { buildWhatsAppMessage, buildWhatsAppUrl } from '../utils/cakeLogic';
import {
  getContextualQuickPrompts,
  getSmartChatReply,
  type ChatIntent,
} from '../utils/chatEngine';
import { EASE_SILK } from '../utils/motion';
import { BrandMark } from './BrandMark';

interface ChatMessage {
  id: string;
  sender: 'martina' | 'user';
  text: string;
  whatsappText?: string;
  suggestContactForm?: boolean;
}

interface ChatWidgetProps {
  selection: CakeSelection;
}

export function ChatWidget({ selection }: ChatWidgetProps) {
  const prefersReduced = useReducedMotion();
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isTyping, setIsTyping] = useState(false);
  const [hasGreeted, setHasGreeted] = useState(false);
  const [lastIntent, setLastIntent] = useState<ChatIntent | null>(null);
  const [inputValue, setInputValue] = useState('');
  const [showCallbackForm, setShowCallbackForm] = useState(false);
  const [callbackName, setCallbackName] = useState('');
  const [callbackEmail, setCallbackEmail] = useState('');
  const [callbackSent, setCallbackSent] = useState(false);
  const intentCountersRef = useRef<Partial<Record<ChatIntent, number>>>({});
  const scrollEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen && !hasGreeted) {
      setIsTyping(true);
      const timer = window.setTimeout(() => {
        setIsTyping(false);
        setHasGreeted(true);
        setMessages([
          {
            id: 'greeting',
            sender: 'martina',
            text: 'Ciao! Dimmi pure che torta hai in mente o se hai bisogno di un consiglio sui gusti.',
          },
        ]);
      }, prefersReduced ? 60 : 620);
      return () => window.clearTimeout(timer);
    }
  }, [isOpen, hasGreeted, prefersReduced]);

  useEffect(() => {
    scrollEndRef.current?.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth' });
  }, [messages, isTyping, showCallbackForm, callbackSent, prefersReduced]);

  const sendUserMessage = (rawText: string) => {
    const trimmed = rawText.trim();
    if (!trimmed) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      sender: 'user',
      text: trimmed,
    };
    setMessages((prev) => [...prev, userMsg]);
    setInputValue('');
    setIsTyping(true);

    const reply = getSmartChatReply(trimmed, selection, intentCountersRef.current);
    const delay = prefersReduced ? 80 : reply.typingMs;

    window.setTimeout(() => {
      setIsTyping(false);
      setLastIntent(reply.intent);
      setMessages((prev) => [
        ...prev,
        {
          id: `m-${Date.now()}`,
          sender: 'martina',
          text: reply.text,
          whatsappText: reply.includeWhatsAppButton ? reply.whatsappText : undefined,
          suggestContactForm: reply.suggestContactForm,
        },
      ]);
    }, delay);
  };

  const handleSubmitForm = (e: React.FormEvent) => {
    e.preventDefault();
    sendUserMessage(inputValue);
  };

  const handleCallbackSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!callbackName.trim() || !callbackEmail.trim()) return;
    setCallbackSent(true);
  };

  const quickPrompts = getContextualQuickPrompts(selection, lastIntent, messages.length);

  const widgetContent = (
    <div className="fixed bottom-4 right-4 sm:bottom-5 sm:right-5 z-50 flex flex-col items-end">
      <AnimatePresence>
        {isOpen && (
          <motion.div
            key="chat-panel"
            role="dialog"
            aria-label="Chat con MC Cake Design Lab"
            initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 18, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 14, scale: 0.96 }}
            transition={{ duration: 0.3, ease: EASE_SILK }}
            className="mb-3 w-[calc(100vw-2rem)] sm:w-[374px] max-h-[72dvh] sm:max-h-[550px] flex flex-col rounded-[30px] overflow-hidden bg-[#FCF3EA] shadow-[0_14px_38px_rgba(75,53,49,0.14)]"
          >
            {/* Pastel pink chat header */}
            <div className="shrink-0 flex items-center justify-between gap-3 px-4 py-3.5 bg-[#F9DCE2]">
              <div className="flex items-center gap-2.5 min-w-0">
                <BrandMark />
                <div className="min-w-0">
                  <p className="font-display text-[15.5px] font-medium text-[#46302C] leading-tight truncate">
                    MC Cake Design Lab
                  </p>
                  <p className="text-[12px] text-[#6A4E48] leading-tight truncate mt-0.5">
                    Di solito rispondo appena esco dal forno
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Chiudi chat"
                className="w-10 h-10 rounded-full flex items-center justify-center text-[#46302C] hover:bg-white/65 active:scale-[0.96] transition-all shrink-0 cursor-pointer"
              >
                <X className="w-4.5 h-4.5" />
              </button>
            </div>

            {/* Messages body */}
            <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3 bg-[#FFF8F2]">
              <AnimatePresence initial={false}>
                {messages.map((msg) => (
                  <motion.div
                    key={msg.id}
                    initial={
                      prefersReduced
                        ? { opacity: 0 }
                        : { opacity: 0, y: 10, scale: 0.97 }
                    }
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    transition={{ duration: 0.34, ease: EASE_SILK }}
                    className={`flex flex-col ${
                      msg.sender === 'user' ? 'items-end' : 'items-start'
                    }`}
                  >
                    <div
                      className={`max-w-[86%] rounded-2xl px-3.5 py-2.5 text-[14px] leading-relaxed ${
                        msg.sender === 'user'
                          ? 'bg-[#4B3531] text-[#FFF9F4] rounded-br-md shadow-[0_3px_10px_rgba(75,53,49,0.12)]'
                          : 'bg-white text-[#4B3531] rounded-bl-md shadow-[0_3px_12px_rgba(75,53,49,0.05)]'
                      }`}
                    >
                      {msg.text}
                    </div>

                    {msg.sender === 'martina' &&
                      (msg.whatsappText || msg.suggestContactForm) && (
                        <div className="mt-2 flex flex-wrap gap-2">
                          {msg.whatsappText && (
                            <a
                              href={buildWhatsAppUrl(selection, undefined, msg.whatsappText)}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 rounded-full bg-[#F9DCE2] hover:bg-[#F3C9D2] text-[#46302C] text-[12.5px] font-medium px-3.5 py-1.5 transition-colors"
                            >
                              <MessageCircle className="w-3.5 h-3.5" />
                              <span>Continua su WhatsApp</span>
                            </a>
                          )}
                          {msg.suggestContactForm && !showCallbackForm && !callbackSent && (
                            <button
                              type="button"
                              onClick={() => setShowCallbackForm(true)}
                              className="rounded-full bg-white hover:bg-[#FDF2F4] text-[#4B3531] text-[12.5px] font-medium px-3.5 py-1.5 shadow-[0_2px_8px_rgba(75,53,49,0.05)] transition-colors cursor-pointer"
                            >
                              Lascia nome ed email
                            </button>
                          )}
                        </div>
                      )}
                  </motion.div>
                ))}
              </AnimatePresence>

              {/* Soft undulating 3-dot typing indicator */}
              {isTyping && (
                <div className="flex items-start" aria-label="Sta scrivendo">
                  <div className="bg-white rounded-2xl rounded-bl-md px-4 py-3 flex items-center gap-1.5 shadow-[0_3px_10px_rgba(75,53,49,0.04)]">
                    {[0, 1, 2].map((dot) => (
                      <motion.span
                        key={dot}
                        className="w-1.5 h-1.5 rounded-full bg-[#D98C9E]"
                        animate={
                          prefersReduced
                            ? undefined
                            : { y: [0, -4, 0], opacity: [0.45, 1, 0.45] }
                        }
                        transition={{
                          repeat: Infinity,
                          duration: 0.95,
                          delay: dot * 0.16,
                          ease: 'easeInOut',
                        }}
                      />
                    ))}
                  </div>
                </div>
              )}

              {/* Contextual quick reply chips */}
              {hasGreeted && !isTyping && (
                <motion.div
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, ease: EASE_SILK }}
                  className="pt-1 flex flex-wrap gap-1.5"
                >
                  {quickPrompts.map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      onClick={() => sendUserMessage(prompt)}
                      className="rounded-full bg-white hover:bg-[#FDF2F4] text-[#4B3531] text-[12.5px] font-medium px-3 py-1.5 shadow-[0_2px_8px_rgba(75,53,49,0.05)] transition-colors cursor-pointer text-left"
                    >
                      {prompt}
                    </button>
                  ))}
                </motion.div>
              )}

              {/* Inline callback form */}
              {showCallbackForm && !callbackSent && (
                <form
                  onSubmit={handleCallbackSubmit}
                  className="rounded-2xl bg-white p-3.5 space-y-2.5 shadow-[0_3px_12px_rgba(75,53,49,0.05)]"
                >
                  <p className="text-[12.5px] text-[#7A6059]">
                    Lasciami i tuoi riferimenti e ti preparo il messaggio pronto per Martina:
                  </p>
                  <input
                    type="text"
                    required
                    placeholder="Il tuo nome"
                    value={callbackName}
                    onChange={(e) => setCallbackName(e.target.value)}
                    className="w-full rounded-xl bg-[#FCF3EA] border-[1.5px] border-transparent focus:border-[#D98C9E] px-3 py-2 text-[16px] sm:text-[14px] text-[#4B3531] placeholder:text-[#9A7E77] min-h-[44px]"
                  />
                  <input
                    type="email"
                    required
                    placeholder="La tua email"
                    value={callbackEmail}
                    onChange={(e) => setCallbackEmail(e.target.value)}
                    className="w-full rounded-xl bg-[#FCF3EA] border-[1.5px] border-transparent focus:border-[#D98C9E] px-3 py-2 text-[16px] sm:text-[14px] text-[#4B3531] placeholder:text-[#9A7E77] min-h-[44px]"
                  />
                  <button
                    type="submit"
                    className="btn-artisan w-full rounded-full text-[13px] font-medium py-2.5 cursor-pointer"
                  >
                    Prepara messaggio
                  </button>
                </form>
              )}

              {callbackSent && (
                <div className="rounded-2xl bg-[#D9EDE2] p-3.5 text-[13px] text-[#4B3531] space-y-2">
                  <p>
                    Perfetto {callbackName}! Puoi inviare subito la richiesta via email o WhatsApp (il sito non salva dati personali su server).
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <a
                      href={`mailto:martina.compagnoni96@gmail.com?subject=${encodeURIComponent(
                        `Richiesta torta da ${callbackName}`
                      )}&body=${encodeURIComponent(
                        `${buildWhatsAppMessage(selection)}\n\nEmail: ${callbackEmail}`
                      )}`}
                      className="rounded-full bg-white px-3 py-1.5 text-[12.5px] font-medium text-[#4B3531]"
                    >
                      Apri email
                    </a>
                    <a
                      href={buildWhatsAppUrl(
                        selection,
                        undefined,
                        `${buildWhatsAppMessage(selection)}\nNome: ${callbackName}\nEmail: ${callbackEmail}`
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rounded-full bg-[#46302C] px-3 py-1.5 text-[12.5px] font-medium text-[#FFF9F4]"
                    >
                      Apri WhatsApp
                    </a>
                  </div>
                </div>
              )}

              <div ref={scrollEndRef} />
            </div>

            {/* Free-text input */}
            <form
              onSubmit={handleSubmitForm}
              className="shrink-0 flex items-center gap-2 p-3 bg-white"
            >
              <label htmlFor="chat-input" className="sr-only">
                Scrivi un messaggio
              </label>
              <input
                id="chat-input"
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder="Scrivi un messaggio..."
                className="flex-1 rounded-full bg-[#FCF3EA] border-[1.5px] border-transparent px-4 py-2 text-[16px] sm:text-[14px] text-[#4B3531] placeholder:text-[#9A7E77] min-h-[44px] focus:border-[#D98C9E]"
              />
              <button
                type="submit"
                disabled={!inputValue.trim()}
                aria-label="Invia messaggio"
                className="w-11 h-11 rounded-full bg-[#46302C] hover:bg-[#3B2723] active:scale-[0.96] disabled:opacity-40 text-[#FFF9F4] flex items-center justify-center shrink-0 transition-all cursor-pointer"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating warm pill button — always 100% visible */}
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        className="btn-artisan inline-flex items-center gap-2 rounded-full text-[14.5px] font-medium px-5 py-3 cursor-pointer min-h-[48px] whitespace-nowrap"
      >
        <MessageCircle className="w-4.5 h-4.5 shrink-0" strokeWidth={2} />
        <span>Chattiamo!</span>
      </button>
    </div>
  );

  if (typeof document === 'undefined') return widgetContent;
  return createPortal(widgetContent, document.body);
}
