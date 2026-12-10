import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  MessageCircle,
  X,
  Send,
  User,
  Bot,
  ShoppingCart,
  Minimize2,
  Plus,
  Check,
  Sparkles,
  ClipboardList,
  LogIn,
  RotateCcw,
} from 'lucide-react';
import type { ChatActionType, ChatMessage, Product } from '../types';
import { useCart } from '../context/CartContext';
import { useAuth } from '../hooks/useAuth';
import ProductImage from './ProductImage';
import {
  DEFAULT_QUICK_PROMPTS,
  generateMayoResponse,
} from '../services/mayoAssistantEngine';

interface MayoBotProps {
  products: Product[];
}

function createWelcomeMessage(): ChatMessage {
  return {
    id: 'welcome-1',
    sender: 'bot',
    text: 'Halo Kak! 👋 Selamat datang di **MayoMart**. Saya **Mayo**, asisten belanja pintar Kakak.\n\nKakak bisa cari produk, cek **Harga Spesial** subsidi silang, minta rekomendasi sesuai budget (contoh: *"belanja 50 ribu"*), atau cek isi keranjang langsung dari sini!',
    timestamp: new Date(),
    suggestedPrompts: DEFAULT_QUICK_PROMPTS,
  };
}

/**
 * Merender teks dengan format ringan (**tebal**, *miring*, dan baris baru) secara aman tanpa HTML mentah.
 */
function renderFormattedText(text: string): React.ReactNode {
  const lines = text.split('\n');
  return lines.map((line, lineIdx) => {
    const tokens = line.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g);
    return (
      <React.Fragment key={`line-${lineIdx}`}>
        {tokens.map((token, tokenIdx) => {
          if (token.startsWith('**') && token.endsWith('**') && token.length > 4) {
            return (
              <strong key={`tok-${lineIdx}-${tokenIdx}`} className="font-bold">
                {token.slice(2, -2)}
              </strong>
            );
          }
          if (token.startsWith('*') && token.endsWith('*') && token.length > 2) {
            return (
              <em key={`tok-${lineIdx}-${tokenIdx}`} className="italic">
                {token.slice(1, -1)}
              </em>
            );
          }
          return <React.Fragment key={`tok-${lineIdx}-${tokenIdx}`}>{token}</React.Fragment>;
        })}
        {lineIdx < lines.length - 1 && <br />}
      </React.Fragment>
    );
  });
}

const MayoBot: React.FC<MayoBotProps> = ({ products }) => {
  const {
    cartItems,
    cartTotal,
    cartSavings,
    cartCount,
    addToCart,
    openCart,
    setSelectedProduct,
  } = useCart();
  const { user, openAuthModal, setIsOrderHistoryOpen } = useAuth();

  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [message, setMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [addedKeys, setAddedKeys] = useState<Record<string, boolean>>({});
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>(() => [createWelcomeMessage()]);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const replyTimerRef = useRef<number | null>(null);

  const liveProductMap = useMemo(
    () => new Map(products.map((p) => [p.id, p])),
    [products]
  );

  const cartQtyMap = useMemo(
    () => new Map(cartItems.map((item) => [item.id, item.quantity])),
    [cartItems]
  );

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatHistory, isTyping]);

  useEffect(() => {
    if (isOpen && !isMinimized) {
      const id = window.setTimeout(() => inputRef.current?.focus(), 250);
      return () => window.clearTimeout(id);
    }
    return undefined;
  }, [isOpen, isMinimized]);

  useEffect(() => {
    return () => {
      if (replyTimerRef.current !== null) {
        window.clearTimeout(replyTimerRef.current);
      }
    };
  }, []);

  const markTemporaryAdded = (key: string) => {
    setAddedKeys((prev) => ({ ...prev, [key]: true }));
    window.setTimeout(() => {
      setAddedKeys((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
    }, 1400);
  };

  const handleAddSingleProduct = (msgId: string, product: Product) => {
    const live = liveProductMap.get(product.id) ?? product;
    if (live.stock <= 0) return;
    addToCart(live);
    markTemporaryAdded(`${msgId}-${live.id}`);
  };

  const handleAddBundleProducts = (msgId: string, bundleProducts: Product[]) => {
    let addedAny = false;
    for (const item of bundleProducts) {
      const live = liveProductMap.get(item.id) ?? item;
      if (live.stock > 0) {
        addToCart(live);
        addedAny = true;
      }
    }
    if (addedAny) {
      markTemporaryAdded(`bundle-${msgId}`);
    }
  };

  const handleActionClick = (actionType: ChatActionType) => {
    if (actionType === 'open-cart') {
      openCart();
    } else if (actionType === 'open-auth') {
      openAuthModal('signin');
    } else if (actionType === 'open-history') {
      if (user) {
        setIsOrderHistoryOpen(true);
      } else {
        openAuthModal('signin');
      }
    }
  };

  const handleSendQuery = useCallback(
    (rawText: string) => {
      const cleanText = rawText.trim();
      if (!cleanText || isTyping) return;

      const userMsg: ChatMessage = {
        id: `user-${Date.now()}`,
        sender: 'user',
        text: cleanText,
        timestamp: new Date(),
      };

      setChatHistory((prev) => [...prev, userMsg]);
      setMessage('');
      setIsTyping(true);

      replyTimerRef.current = window.setTimeout(() => {
        const reply = generateMayoResponse(cleanText, {
          products,
          cartItems,
          cartTotal,
          cartSavings,
          cartCount,
          isAuthenticated: Boolean(user),
          userName: user?.fullName,
        });

        const botMsg: ChatMessage = {
          id: `bot-${Date.now()}`,
          sender: 'bot',
          text: reply.text,
          timestamp: new Date(),
          recommendedProducts: reply.recommendedProducts,
          bundleSummary: reply.bundleSummary,
          suggestedPrompts: reply.suggestedPrompts,
          actionType: reply.actionType,
        };

        setChatHistory((prev) => [...prev, botMsg]);
        setIsTyping(false);
      }, 380);
    },
    [isTyping, products, cartItems, cartTotal, cartSavings, cartCount, user]
  );

  const handleSendMessage = (e?: React.FormEvent) => {
    e?.preventDefault();
    handleSendQuery(message);
  };

  const handleResetChat = () => {
    if (replyTimerRef.current !== null) {
      window.clearTimeout(replyTimerRef.current);
    }
    setIsTyping(false);
    setChatHistory([createWelcomeMessage()]);
  };

  const formatTime = (date: Date) =>
    date.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });

  // Ambil quick prompts terbaru dari pesan bot terakhir, atau gunakan default
  const activeQuickPrompts = useMemo(() => {
    for (let i = chatHistory.length - 1; i >= 0; i--) {
      const msg = chatHistory[i];
      if (msg.sender === 'bot' && msg.suggestedPrompts && msg.suggestedPrompts.length > 0) {
        return msg.suggestedPrompts;
      }
    }
    return DEFAULT_QUICK_PROMPTS;
  }, [chatHistory]);

  return (
    <div className="fixed bottom-4 sm:bottom-6 left-4 sm:left-6 z-30 flex flex-col items-start">
      {/* Chat Window */}
      <div
        className={`mb-3 w-[calc(100vw-2rem)] sm:w-[390px] bg-white rounded-2xl shadow-2xl border border-slate-200/80 flex flex-col overflow-hidden transition-all duration-300 origin-bottom-left ${
          isOpen
            ? 'opacity-100 scale-100 pointer-events-auto'
            : 'opacity-0 scale-95 pointer-events-none h-0 mb-0 border-0'
        } ${isOpen ? (isMinimized ? 'h-auto' : 'h-[540px] max-h-[78vh]') : ''}`}
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-emerald-700 via-emerald-600 to-teal-600 px-4 py-3.5 flex justify-between items-center text-white flex-shrink-0">
          <div className="flex items-center space-x-2.5">
            <div className="relative">
              <div className="bg-white p-1.5 rounded-full text-emerald-600 shadow-sm">
                <Bot size={18} />
              </div>
              <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 bg-emerald-300 border-2 border-emerald-700 rounded-full" />
            </div>
            <div>
              <h3 className="font-bold text-sm leading-tight flex items-center gap-1.5">
                Mayo
                <span className="text-[10px] font-semibold bg-white/20 px-1.5 py-0.5 rounded-full">
                  AI Asisten
                </span>
              </h3>
              <p className="text-[11px] text-white/85">Katalog & Subsidi Real-Time</p>
            </div>
          </div>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={handleResetChat}
              className="text-white/80 hover:text-white hover:bg-white/20 p-1.5 rounded-full transition-colors"
              title="Mulai percakapan baru"
              aria-label="Reset percakapan"
            >
              <RotateCcw size={14} />
            </button>
            <button
              type="button"
              onClick={() => setIsMinimized((p) => !p)}
              className="text-white/80 hover:text-white hover:bg-white/20 p-1.5 rounded-full transition-colors"
              aria-label="Minimize"
            >
              <Minimize2 size={15} />
            </button>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="text-white/80 hover:text-white hover:bg-white/20 p-1.5 rounded-full transition-colors"
              aria-label="Tutup"
            >
              <X size={16} />
            </button>
          </div>
        </div>

        {/* Body (hidden when minimized) */}
        {!isMinimized && (
          <>
            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-3.5 space-y-3.5 chat-scroll bg-slate-50/80">
              {chatHistory.map((msg) => {
                const isUser = msg.sender === 'user';
                const hasCards =
                  !isUser && msg.recommendedProducts && msg.recommendedProducts.length > 0;
                const bundleAddedKey = `bundle-${msg.id}`;
                const isBundleAdded = Boolean(addedKeys[bundleAddedKey]);

                return (
                  <div
                    key={msg.id}
                    className={`flex items-end gap-2 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}
                  >
                    <div
                      className={`flex-shrink-0 w-7 h-7 rounded-full flex items-center justify-center ${
                        isUser ? 'bg-slate-200 text-slate-600' : 'bg-primary/10 text-primary'
                      }`}
                    >
                      {isUser ? <User size={14} /> : <Bot size={14} />}
                    </div>

                    <div className={`group ${hasCards ? 'w-[86%]' : 'max-w-[82%]'}`}>
                      <div
                        className={`px-3.5 py-2.5 rounded-2xl text-xs sm:text-[13px] leading-relaxed ${
                          isUser
                            ? 'bg-primary text-white rounded-br-sm'
                            : 'bg-white border border-slate-200/70 shadow-sm text-slate-800 rounded-bl-sm'
                        }`}
                      >
                        <div>{renderFormattedText(msg.text)}</div>

                        {/* Interactive Product Recommendation Cards */}
                        {hasCards && msg.recommendedProducts && (
                          <div className="mt-2.5 space-y-2">
                            {msg.recommendedProducts.map((recProd) => {
                              const liveProd = liveProductMap.get(recProd.id) ?? recProd;
                              const isOutOfStock = liveProd.stock <= 0;
                              const hasDiscount = Boolean(
                                liveProd.originalPrice && liveProd.originalPrice > liveProd.price
                              );
                              const itemKey = `${msg.id}-${liveProd.id}`;
                              const isJustAdded = Boolean(addedKeys[itemKey]);
                              const inCartQty = cartQtyMap.get(liveProd.id) ?? 0;

                              return (
                                <div
                                  key={itemKey}
                                  className="bg-slate-50/90 hover:bg-white border border-slate-200/80 rounded-xl p-2 flex items-center gap-2.5 transition-colors"
                                >
                                  <div
                                    onClick={() => setSelectedProduct(liveProd)}
                                    className="w-12 h-12 rounded-lg bg-white border border-slate-100 flex-shrink-0 overflow-hidden cursor-pointer flex items-center justify-center"
                                    title="Lihat detail produk"
                                  >
                                    <ProductImage
                                      product={liveProd}
                                      className="w-full h-full object-contain p-1"
                                    />
                                  </div>

                                  <div className="flex-1 min-w-0">
                                    <div className="flex items-center gap-1">
                                      {liveProd.isSubsidized && (
                                        <span className="bg-rose-600 text-white text-[9px] font-bold px-1.5 py-0.2 rounded-full flex-shrink-0">
                                          Spesial
                                        </span>
                                      )}
                                      <span className="text-[10px] text-slate-400 truncate">
                                        {liveProd.weightOrSize}
                                      </span>
                                    </div>

                                    <p
                                      onClick={() => setSelectedProduct(liveProd)}
                                      className="text-xs font-bold text-slate-800 truncate cursor-pointer hover:text-primary transition-colors mt-0.5"
                                      title={liveProd.name}
                                    >
                                      {liveProd.name}
                                    </p>

                                    <div className="flex items-baseline gap-1.5 mt-0.5">
                                      <span
                                        className={`text-xs font-extrabold ${
                                          hasDiscount ? 'text-emerald-600' : 'text-primary'
                                        }`}
                                      >
                                        Rp {liveProd.price.toLocaleString('id-ID')}
                                      </span>
                                      {hasDiscount && liveProd.originalPrice && (
                                        <span className="text-[10px] text-slate-400 line-through">
                                          Rp {liveProd.originalPrice.toLocaleString('id-ID')}
                                        </span>
                                      )}
                                    </div>
                                  </div>

                                  <div className="flex flex-col items-end gap-1 flex-shrink-0">
                                    <button
                                      type="button"
                                      onClick={() => handleAddSingleProduct(msg.id, liveProd)}
                                      disabled={isOutOfStock}
                                      className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-bold transition-all ${
                                        isOutOfStock
                                          ? 'bg-slate-200 text-slate-400 cursor-not-allowed'
                                          : isJustAdded
                                            ? 'bg-emerald-600 text-white shadow-sm'
                                            : 'bg-emerald-600 text-white hover:bg-emerald-700 active:scale-95 shadow-sm'
                                      }`}
                                    >
                                      {isOutOfStock ? (
                                        'Habis'
                                      ) : isJustAdded ? (
                                        <>
                                          <Check size={12} />
                                          Ditambah
                                        </>
                                      ) : (
                                        <>
                                          <Plus size={12} />
                                          Keranjang
                                        </>
                                      )}
                                    </button>
                                    {inCartQty > 0 && (
                                      <span className="text-[10px] font-semibold text-emerald-700 bg-emerald-50 px-1.5 py-0.2 rounded">
                                        Di keranjang: {inCartQty}
                                      </span>
                                    )}
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        )}

                        {/* Bundle Summary Footer & 1-Click Add All */}
                        {!isUser &&
                          msg.bundleSummary &&
                          msg.recommendedProducts &&
                          msg.recommendedProducts.length > 1 && (
                            <div className="mt-2.5 p-2.5 rounded-xl bg-gradient-to-br from-emerald-50 to-teal-50/70 border border-emerald-200/70 space-y-2">
                              <div className="flex items-center justify-between text-[11px]">
                                <span className="font-bold text-slate-700">
                                  {msg.bundleSummary.title}
                                </span>
                                <span className="font-extrabold text-primary text-xs">
                                  Rp {msg.bundleSummary.totalPrice.toLocaleString('id-ID')}
                                </span>
                              </div>
                              {msg.bundleSummary.totalSavings > 0 && (
                                <div className="flex items-center gap-1 text-[11px] font-semibold text-emerald-700">
                                  <Sparkles size={12} />
                                  <span>
                                    Total Hemat Subsidi: Rp{' '}
                                    {msg.bundleSummary.totalSavings.toLocaleString('id-ID')}
                                  </span>
                                </div>
                              )}
                              <button
                                type="button"
                                onClick={() =>
                                  handleAddBundleProducts(msg.id, msg.recommendedProducts!)
                                }
                                className={`w-full py-1.5 px-3 rounded-lg text-[11px] font-bold flex items-center justify-center gap-1.5 transition-all ${
                                  isBundleAdded
                                    ? 'bg-emerald-600 text-white'
                                    : 'bg-slate-900 hover:bg-slate-800 text-white'
                                }`}
                              >
                                {isBundleAdded ? (
                                  <>
                                    <Check size={13} />
                                    Semua Paket Masuk Keranjang!
                                  </>
                                ) : (
                                  <>
                                    <ShoppingCart size={12} />
                                    + Tambah Semua Paket ({msg.recommendedProducts.length} Item)
                                  </>
                                )}
                              </button>
                            </div>
                          )}

                        {/* Contextual Store Action Button */}
                        {!isUser && msg.actionType && (
                          <div className="mt-2.5">
                            <button
                              type="button"
                              onClick={() => handleActionClick(msg.actionType!)}
                              className="w-full py-2 px-3 rounded-xl bg-primary/10 hover:bg-primary text-primary hover:text-white font-bold text-xs transition-colors flex items-center justify-center gap-1.5"
                            >
                              {msg.actionType === 'open-cart' && (
                                <>
                                  <ShoppingCart size={13} />
                                  Buka Keranjang Belanja
                                </>
                              )}
                              {msg.actionType === 'open-auth' && (
                                <>
                                  <LogIn size={13} />
                                  Masuk / Daftar Akun
                                </>
                              )}
                              {msg.actionType === 'open-history' && (
                                <>
                                  <ClipboardList size={13} />
                                  Buka Riwayat Pesanan
                                </>
                              )}
                            </button>
                          </div>
                        )}
                      </div>

                      <p
                        className={`text-[10px] text-slate-400 mt-1 opacity-0 group-hover:opacity-100 transition-opacity ${
                          isUser ? 'text-right' : 'text-left'
                        }`}
                      >
                        {formatTime(msg.timestamp)}
                      </p>
                    </div>
                  </div>
                );
              })}

              {/* Typing indicator */}
              {isTyping && (
                <div className="flex items-end gap-2">
                  <div className="flex-shrink-0 w-7 h-7 rounded-full bg-primary/10 text-primary flex items-center justify-center">
                    <Bot size={14} />
                  </div>
                  <div className="bg-white border border-slate-200/70 shadow-sm px-3.5 py-2.5 rounded-2xl rounded-bl-sm flex items-center gap-1">
                    <span
                      className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce"
                      style={{ animationDelay: '0ms' }}
                    />
                    <span
                      className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce"
                      style={{ animationDelay: '150ms' }}
                    />
                    <span
                      className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce"
                      style={{ animationDelay: '300ms' }}
                    />
                  </div>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* Clickable Quick-Suggestion Chips */}
            <div className="px-3 py-2 flex gap-1.5 overflow-x-auto flex-shrink-0 bg-white border-t border-slate-100 chat-scroll">
              {activeQuickPrompts.map((promptText) => (
                <button
                  key={promptText}
                  type="button"
                  disabled={isTyping}
                  onClick={() => handleSendQuery(promptText)}
                  className="flex-shrink-0 text-[11px] bg-primary/10 text-primary font-semibold px-3 py-1.5 rounded-full hover:bg-primary hover:text-white transition-colors disabled:opacity-50"
                >
                  {promptText}
                </button>
              ))}
            </div>

            {/* Input Area */}
            <div className="p-3 bg-white border-t border-slate-100 flex-shrink-0">
              <form onSubmit={handleSendMessage} className="flex items-center gap-2">
                <input
                  ref={inputRef}
                  type="text"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Cari produk, promo, atau budget 50rb..."
                  className="flex-1 bg-slate-100 text-xs sm:text-sm rounded-full px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:bg-white border border-transparent focus:border-primary/30 transition-all"
                  disabled={isTyping}
                />
                <button
                  type="submit"
                  disabled={!message.trim() || isTyping}
                  className="bg-emerald-600 text-white p-2.5 rounded-full hover:bg-emerald-700 transition-colors disabled:opacity-40 disabled:cursor-not-allowed flex-shrink-0"
                  aria-label="Kirim pesan"
                >
                  <Send size={16} className="ml-0.5" />
                </button>
              </form>
              <p className="text-center text-[10px] text-slate-400 mt-1.5">
                Asisten Katalog Pintar · MayoMart
              </p>
            </div>
          </>
        )}
      </div>

      {/* Floating Toggle Button */}
      <button
        type="button"
        onClick={() => {
          setIsOpen((p) => !p);
          setIsMinimized(false);
        }}
        className="group relative bg-emerald-600 hover:bg-emerald-700 text-white p-4 rounded-full shadow-lg shadow-emerald-950/20 hover:shadow-xl hover:scale-105 transition-all duration-300"
        aria-label="Buka MayoBot"
      >
        {/* Online badge */}
        <div className="absolute -top-0.5 -right-0.5 w-3.5 h-3.5 bg-emerald-300 border-2 border-white rounded-full animate-pulse" />

        {/* Icon toggle */}
        <div
          className={`transition-transform duration-300 ${
            isOpen ? 'rotate-90 scale-90' : 'rotate-0 scale-100'
          }`}
        >
          {isOpen ? <X size={26} /> : <MessageCircle size={26} />}
        </div>

        {/* Tooltip (only when closed) */}
        {!isOpen && (
          <div className="absolute bottom-full left-0 mb-3 opacity-0 group-hover:opacity-100 transition-opacity duration-200 whitespace-nowrap bg-slate-900 text-white text-xs font-medium px-3 py-1.5 rounded-lg pointer-events-none select-none shadow-lg">
            Tanya Mayo <ShoppingCart size={11} className="inline ml-1" />
            <div className="absolute -bottom-1 left-5 w-2 h-2 bg-slate-900 transform rotate-45" />
          </div>
        )}
      </button>
    </div>
  );
};

export default MayoBot;
