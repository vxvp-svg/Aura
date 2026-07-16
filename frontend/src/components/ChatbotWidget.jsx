import { useState, useRef, useEffect, useCallback } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { motion, AnimatePresence } from 'framer-motion';
import { FiMessageSquare, FiX, FiSend, FiCpu, FiRefreshCw } from 'react-icons/fi';
import { setChatbotOpen } from '../redux/uiSlice';
import { chatbotService } from '../services';

/* ─── tiny markdown renderer: **bold**, *italic*, bullet lists ── */
const renderMarkdown = (text) => {
  const lines = text.split('\n');
  return lines.map((line, li) => {
    // bullet list
    if (line.trim().startsWith('- ')) {
      const content = line.trim().slice(2);
      return (
        <li key={li} className="ml-3 list-disc">
          {inlineFormat(content)}
        </li>
      );
    }
    return (
      <p key={li} className={li > 0 ? 'mt-1' : ''}>
        {inlineFormat(line)}
      </p>
    );
  });
};

const inlineFormat = (text) => {
  // split on **bold** and *italic*
  const parts = text.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g);
  return parts.map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return <strong key={i} className="font-bold">{part.slice(2, -2)}</strong>;
    }
    if (part.startsWith('*') && part.endsWith('*')) {
      return <em key={i}>{part.slice(1, -1)}</em>;
    }
    return part;
  });
};

/* ─── Component ─────────────────────────────────────────────── */
const ChatbotWidget = () => {
  const dispatch = useDispatch();
  const chatbotOpen = useSelector((s) => s.ui.chatbotOpen);
  const [sessionId, setSessionId] = useState(null);
  const [sessionError, setSessionError] = useState(false);
  const [messages, setMessages] = useState([
    {
      sender: 'BOT',
      message: 'Welcome to **AuraMart**! I am your AI shopping assistant. I can recommend products, track orders, or assist with sizing. How may I help you today?',
    },
  ]);
  const [input, setInput] = useState('');
  const [typing, setTyping] = useState(false);
  const bottomRef = useRef(null);

  /* ─── session creation with retry ── */
  const createSession = useCallback(async (retries = 3) => {
    setSessionError(false);
    for (let i = 0; i < retries; i++) {
      try {
        const { data } = await chatbotService.createSession();
        setSessionId(data.id);
        return;
      } catch {
        if (i === retries - 1) setSessionError(true);
        await new Promise((r) => setTimeout(r, 600 * (i + 1)));
      }
    }
  }, []);

  useEffect(() => {
    if (chatbotOpen && !sessionId) createSession();
  }, [chatbotOpen]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, typing]);

  /* ─── send message ── */
  const sendMessage = async (text) => {
    const msg = (text ?? input).trim();
    if (!msg) return;
    if (!sessionId) { createSession(); return; }

    setInput('');
    setMessages((prev) => [...prev, { sender: 'USER', message: msg }]);
    setTyping(true);

    try {
      const { data } = await chatbotService.sendMessage(sessionId, msg);
      setMessages((prev) => [...prev, { sender: 'BOT', message: data.message }]);
    } catch {
      setMessages((prev) => [
        ...prev,
        { sender: 'BOT', message: 'Connection lost. Please try again shortly.' },
      ]);
    } finally {
      setTyping(false);
    }
  };

  const handleKey = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); }
  };

  /* quick replies auto-send on click */
  const quickReplies = [
    'Recommend products',
    'Track my order',
    'Check fabric quality',
    'Help with size guide',
  ];

  return (
    <>
      {/* ── Floating toggle button ── */}
      <motion.button
        id="chatbot-toggle"
        onClick={() => dispatch(setChatbotOpen(!chatbotOpen))}
        whileHover={{ scale: 1.08 }}
        whileTap={{ scale: 0.94 }}
        className="fixed bottom-6 right-6 z-50 w-13 h-13 bg-primary text-white shadow-2xl flex items-center justify-center rounded-full border-none focus:outline-none"
        style={{ width: 52, height: 52, boxShadow: '0 8px 24px rgba(230,0,35,0.45)' }}
      >
        <AnimatePresence mode="wait">
          <motion.span
            key={chatbotOpen ? 'x' : 'chat'}
            initial={{ rotate: -90, opacity: 0 }}
            animate={{ rotate: 0, opacity: 1 }}
            exit={{ rotate: 90, opacity: 0 }}
            transition={{ duration: 0.18 }}
          >
            {chatbotOpen
              ? <FiX className="text-xl text-white" />
              : <FiMessageSquare className="text-xl text-white" />}
          </motion.span>
        </AnimatePresence>
        {/* green pulse dot */}
        {!chatbotOpen && (
          <span className="absolute top-0.5 right-0.5 w-3 h-3 bg-emerald-400 rounded-full border-2 border-[#0a0a0a] animate-pulse" />
        )}
      </motion.button>

      {/* ── Chat panel ── */}
      <AnimatePresence>
        {chatbotOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 14 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 14 }}
            transition={{ duration: 0.22, ease: 'easeOut' }}
            className="fixed bottom-24 right-6 z-50 w-80 sm:w-96 flex flex-col overflow-hidden font-sans"
            style={{
              height: 520,
              background: '#111111',
              border: '1px solid #2a2a2a',
              borderRadius: 14,
              boxShadow: '0 24px 60px rgba(0,0,0,0.7)',
            }}
          >
            {/* ─── Header ─── */}
            <div
              className="flex items-center gap-3 px-5 py-4 shrink-0"
              style={{ background: '#111111', borderBottom: '1px solid #222222' }}
            >
              <div
                className="w-9 h-9 rounded-full flex items-center justify-center shrink-0"
                style={{ background: '#1e1e1e', border: '1.5px solid #2a2a2a' }}
              >
                <FiCpu className="text-primary text-base" />
              </div>
              <div className="text-left flex-1">
                <p className="font-bold text-sm text-white tracking-wide">AuraMart AI Stylist</p>
                <p className="text-[10px] text-neutral-400 flex items-center gap-1.5 mt-0.5">
                  <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-ping" />
                  online
                </p>
              </div>
              <button
                onClick={() => dispatch(setChatbotOpen(false))}
                className="text-neutral-500 hover:text-white transition-colors p-1"
              >
                <FiX className="text-lg" />
              </button>
            </div>

            {/* ─── Messages ─── */}
            <div
              className="flex-1 overflow-y-auto p-4 space-y-4"
              style={{ background: '#0e0e0e' }}
            >
              {/* session error banner */}
              {sessionError && (
                <div className="flex items-center gap-2 px-3 py-2 rounded-lg text-xs text-amber-300"
                  style={{ background: 'rgba(245,166,35,0.1)', border: '1px solid rgba(245,166,35,0.25)' }}>
                  <span>Could not connect to AI.</span>
                  <button onClick={() => createSession()} className="flex items-center gap-1 underline text-accent hover:text-accent-dark">
                    <FiRefreshCw className="text-xs" /> Retry
                  </button>
                </div>
              )}

              {messages.map((m, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.2 }}
                  className={`flex ${m.sender === 'USER' ? 'justify-end' : 'justify-start'} items-end gap-2`}
                >
                  {/* bot avatar */}
                  {m.sender === 'BOT' && (
                    <div
                      className="w-6 h-6 rounded-full flex items-center justify-center shrink-0 text-[10px] font-bold text-white"
                      style={{ background: '#E60023', minWidth: 24 }}
                    >
                      A
                    </div>
                  )}

                  {/* bubble */}
                  <div
                    className={`max-w-[80%] px-4 py-2.5 text-xs leading-relaxed text-left rounded-2xl`}
                    style={
                      m.sender === 'USER'
                        ? {
                            background: '#E60023',
                            color: '#ffffff',
                            borderBottomRightRadius: 4,
                          }
                        : {
                            background: '#1e1e1e',
                            color: '#e5e7eb',
                            border: '1px solid #2a2a2a',
                            borderBottomLeftRadius: 4,
                          }
                    }
                  >
                    <div className="space-y-0.5">{renderMarkdown(m.message)}</div>
                  </div>
                </motion.div>
              ))}

              {/* typing indicator */}
              {typing && (
                <div className="flex items-end gap-2">
                  <div
                    className="w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold text-white shrink-0"
                    style={{ background: '#E60023', minWidth: 24 }}
                  >
                    A
                  </div>
                  <div
                    className="px-4 py-3 rounded-2xl"
                    style={{ background: '#1e1e1e', border: '1px solid #2a2a2a', borderBottomLeftRadius: 4 }}
                  >
                    <div className="flex gap-1.5 items-center">
                      {[0, 1, 2].map((d) => (
                        <motion.div
                          key={d}
                          animate={{ y: [0, -4, 0] }}
                          transition={{ repeat: Infinity, delay: d * 0.15, duration: 0.55 }}
                          className="w-1.5 h-1.5 rounded-full"
                          style={{ background: '#555' }}
                        />
                      ))}
                    </div>
                  </div>
                </div>
              )}
              <div ref={bottomRef} />
            </div>

            {/* ─── Quick replies ─── */}
            {messages.length <= 1 && (
              <div
                className="px-4 pb-3 pt-2 flex flex-wrap gap-2 shrink-0"
                style={{ background: '#0e0e0e', borderTop: '1px solid #1a1a1a' }}
              >
                {quickReplies.map((qr) => (
                  <button
                    key={qr}
                    onClick={() => sendMessage(qr)}
                    className="px-3 py-1.5 text-[11px] font-semibold transition-all rounded-full"
                    style={{
                      border: '1.5px solid #E60023',
                      color: '#E60023',
                      background: 'transparent',
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.background = '#E60023';
                      e.currentTarget.style.color = '#fff';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.background = 'transparent';
                      e.currentTarget.style.color = '#E60023';
                    }}
                  >
                    {qr}
                  </button>
                ))}
              </div>
            )}

            {/* ─── Input bar ─── */}
            <div
              className="px-4 py-3 flex items-end gap-3 shrink-0"
              style={{ background: '#111111', borderTop: '1px solid #222222' }}
            >
              <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKey}
                placeholder="Type a query..."
                rows={1}
                className="flex-1 resize-none text-xs px-3 py-2.5 rounded-xl focus:outline-none placeholder-neutral-600 max-h-24 font-sans"
                style={{
                  background: '#1a1a1a',
                  border: '1px solid #2d2d2d',
                  color: '#f3f4f6',
                  lineHeight: 1.5,
                }}
                onFocus={(e) => { e.target.style.borderColor = '#E60023'; }}
                onBlur={(e) => { e.target.style.borderColor = '#2d2d2d'; }}
              />
              <button
                onClick={() => sendMessage()}
                disabled={!input.trim() || typing || !sessionId}
                className="flex items-center justify-center rounded-xl transition-all shrink-0 disabled:opacity-40"
                style={{
                  width: 38, height: 38, minWidth: 38,
                  background: input.trim() && !typing ? '#F5A623' : '#2a2a2a',
                  color: input.trim() && !typing ? '#111' : '#555',
                }}
              >
                <FiSend className="text-sm" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default ChatbotWidget;
