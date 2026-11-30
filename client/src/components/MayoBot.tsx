import React, { useState, useRef, useEffect } from 'react';
import { MessageCircle, X, Send, User, Bot, ShoppingCart, Minimize2 } from 'lucide-react';
import type { ChatMessage, Product } from '../types';

interface MayoBotProps {
  products: Product[];
}

const MOCK_REPLIES: Record<string, string> = {
  default: 'Terima kasih Kak! Saat ini Mayo masih dalam mode simulasi antarmuka. Segera hadir dengan kecerdasan penuh! 🤖✨',
};

const getBotReply = (msg: string, products: Product[]): string => {
  const lower = msg.toLowerCase();

  // Helper to extract potential product name from message
  const findProduct = () => {
    // Basic fuzzy search: check if any word from product name is in the message
    const matchedProducts = products.filter(p => {
      const nameWords = p.name.toLowerCase().split(' ');
      return nameWords.some(word => word.length > 3 && lower.includes(word));
    });
    return matchedProducts.length > 0 ? matchedProducts[0] : null;
  };

  // Price Checking Logic
  if (lower.includes('harga') || lower.includes('berapa')) {
    const p = findProduct();
    if (p) {
      const priceText = `Rp ${p.price.toLocaleString('id-ID')}`;
      if (p.isSubsidized) {
        return `Wah, Kakak beruntung! Harga ${p.name} sedang disubsidi oleh AI kami! Harganya turun jadi ${priceText} (normalnya Rp ${p.originalPrice?.toLocaleString('id-ID')}). Cepat beli sebelum kehabisan! 🎉`;
      } else {
        return `Harga ${p.name} saat ini adalah ${priceText} Kak. Langsung tambahkan ke keranjang? 🛒`;
      }
    } else if (!lower.includes('promo')) {
      return 'Boleh sebutkan nama produknya lebih spesifik Kak? Biar Mayo cek harganya untuk hari ini. 🔍';
    }
  }

  if (lower.includes('resep') || lower.includes('masak'))
    return 'Wah mau masak apa hari ini Kak? Mayo bisa bantu carikan resep dan bahan-bahannya sekaligus! 🍳';
  
  if (lower.includes('promo') || lower.includes('murah'))
    return 'Ada promo menarik hari ini Kak! Diskon hingga 50% untuk produk sembako dan perawatan diri. Cek bagian "Rekomendasi Hemat" ya! 🏷️';
  if (lower.includes('ongkir') || lower.includes('pengiriman') || lower.includes('kirim'))
    return 'Gratis ongkir untuk belanja di atas Rp 100.000! Tersedia pengiriman Same-Day, Instant, dan Regular. 🚚';
  if (lower.includes('bayar') || lower.includes('pembayaran'))
    return 'Mayo Mart menerima pembayaran via Transfer Bank, QRIS, E-Wallet (GoPay, OVO, Dana), dan COD! 💳';
  if (lower.includes('retur') || lower.includes('rusak') || lower.includes('komplain'))
    return 'Mohon maaf atas ketidaknyamanannya Kak 🙏 Produk rusak/tidak sesuai bisa diretur dalam 1x24 jam dengan menyertakan foto. Tim CS kami siap membantu!';
  if (lower.includes('halo') || lower.includes('hai') || lower.includes('hi'))
    return 'Halo juga Kak! Ada yang bisa Mayo bantu untuk kebutuhan belanja hari ini? 😊🛒';

  // Availability / Stock Checking Logic (Put this lower so it doesn't override promo etc.)
  if (lower.includes('stok') || lower.includes('tersedia') || lower.includes('ada') || lower.includes('jual')) {
    const p = findProduct();
    
    // If a valid product is found in the message
    if (p) {
      if (p.stock > 0) {
        return `Mayo sudah cek stoknya Kak... 📦 Produk "${p.name}" tersedia (sisa ${p.stock}) dan bisa langsung ditambahkan ke keranjang!`;
      } else {
        return `Mohon maaf Kak, saat ini stok "${p.name}" sedang habis 😢. Mayo kabari ya kalau sudah restock!`;
      }
    } else {
      // Try to extract the item they are looking for by removing common words
      const stopWords = ['ada', 'ga', 'gak', 'nggak', 'tidak', 'jual', 'stok', 'apakah', 'punya', 'min', 'kak', 'mau', 'beli'];
      const words = lower.replace(/[^\w\s]/g, '').split(/\s+/);
      const searchWords = words.filter(w => w.length > 2 && !stopWords.includes(w));
      
      if (searchWords.length > 0) {
        const itemSought = searchWords.join(' ');
        return `Waduh Kak, maaf banget ya, sepertinya Mayo Mart belum menjual "${itemSought}" untuk saat ini 🙏. Ada kebutuhan lain yang bisa Mayo bantu cari?`;
      } else {
        return 'Kakak mencari produk apa? Sebutkan nama produknya, nanti Mayo bantu cek ketersediaannya! 🔍';
      }
    }
  }

  return MOCK_REPLIES.default;
};

const MayoBot: React.FC<MayoBotProps> = ({ products }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [message, setMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const [chatHistory, setChatHistory] = useState<ChatMessage[]>(() => [
    {
      id: 'welcome-1',
      sender: 'bot',
      text: 'Halo Kak! Selamat datang di Mayo Mart. Ada yang bisa Mayo bantu untuk kebutuhan belanja harian Kakak hari ini? 🛒✨',
      timestamp: new Date(),
    },
  ]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [chatHistory, isTyping]);

  // Focus input when chat opens
  useEffect(() => {
    if (isOpen && !isMinimized) {
      setTimeout(() => inputRef.current?.focus(), 300);
    }
  }, [isOpen, isMinimized]);

  const handleSendMessage = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!message.trim() || isTyping) return;

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      sender: 'user',
      text: message.trim(),
      timestamp: new Date(),
    };

    setChatHistory(prev => [...prev, userMsg]);
    const sentText = message.trim();
    setMessage('');
    setIsTyping(true);

    // Mock 1-second reply
    setTimeout(() => {
      const botReply = getBotReply(sentText, products);
      const botMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        sender: 'bot',
        text: botReply,
        timestamp: new Date(),
      };
      setChatHistory(prev => [...prev, botMsg]);
      setIsTyping(false);
    }, 1000);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const formatTime = (date: Date) =>
    date.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });

  return (
    <div className="fixed bottom-6 left-6 z-50 flex flex-col items-start">

      {/* Chat Window */}
      <div
        className={`mb-3 w-[350px] bg-white rounded-2xl shadow-2xl border border-gray-200 flex flex-col overflow-hidden transition-all duration-300 origin-bottom-left ${
          isOpen
            ? 'opacity-100 scale-100 pointer-events-auto'
            : 'opacity-0 scale-95 pointer-events-none'
        } ${isMinimized ? 'h-auto' : 'h-[500px]'}`}
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-primary to-orange-500 p-4 flex justify-between items-center text-white flex-shrink-0">
          <div className="flex items-center space-x-2">
            <div className="relative">
              <div className="bg-white p-1.5 rounded-full text-primary">
                <Bot size={18} />
              </div>
              <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 bg-green-400 border-2 border-white rounded-full" />
            </div>
            <div>
              <h3 className="font-bold text-sm leading-tight">MayoBot</h3>
              <p className="text-xs text-white/80">Asisten Belanja 24/7</p>
            </div>
          </div>
          <div className="flex items-center gap-1">
            <button
              onClick={() => setIsMinimized(p => !p)}
              className="text-white/80 hover:text-white hover:bg-white/20 p-1.5 rounded-full transition-colors"
              aria-label="Minimize"
            >
              <Minimize2 size={16} />
            </button>
            <button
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
            <div className="flex-1 overflow-y-auto p-4 space-y-3 chat-scroll bg-gray-50">
              {chatHistory.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex items-end gap-2 ${msg.sender === 'user' ? 'flex-row-reverse' : 'flex-row'}`}
                >
                  <div className={`flex-shrink-0 w-7 h-7 rounded-full flex items-center justify-center ${
                    msg.sender === 'user' ? 'bg-gray-200 text-gray-600' : 'bg-primary/10 text-primary'
                  }`}>
                    {msg.sender === 'user' ? <User size={14} /> : <Bot size={14} />}
                  </div>
                  <div className={`group max-w-[78%]`}>
                    <div className={`px-3 py-2 rounded-2xl text-sm leading-relaxed ${
                      msg.sender === 'user'
                        ? 'bg-primary text-white rounded-br-sm'
                        : 'bg-white border border-gray-100 shadow-sm text-gray-800 rounded-bl-sm'
                    }`}>
                      {msg.text}
                    </div>
                    <p className={`text-[10px] text-gray-400 mt-1 opacity-0 group-hover:opacity-100 transition-opacity ${
                      msg.sender === 'user' ? 'text-right' : 'text-left'
                    }`}>
                      {formatTime(msg.timestamp)}
                    </p>
                  </div>
                </div>
              ))}

              {/* Typing indicator */}
              {isTyping && (
                <div className="flex items-end gap-2">
                  <div className="flex-shrink-0 w-7 h-7 rounded-full bg-primary/10 text-primary flex items-center justify-center">
                    <Bot size={14} />
                  </div>
                  <div className="bg-white border border-gray-100 shadow-sm px-3 py-2.5 rounded-2xl rounded-bl-sm flex items-center gap-1">
                    <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                    <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                    <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                  </div>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* Quick Replies */}
            <div className="px-3 pt-2 pb-0 flex gap-2 overflow-x-auto flex-shrink-0 bg-white border-t border-gray-50">
              {['Promo hari ini 🏷️', 'Cek stok', 'Cara pembayaran 💳'].map((q) => (
                <button
                  key={q}
                  onClick={() => { setMessage(q); inputRef.current?.focus(); }}
                  className="flex-shrink-0 text-xs bg-primary/10 text-primary font-medium px-3 py-1.5 rounded-full hover:bg-primary hover:text-white transition-colors mb-2"
                >
                  {q}
                </button>
              ))}
            </div>

            {/* Input Area */}
            <div className="p-3 bg-white border-t border-gray-100 flex-shrink-0">
              <form onSubmit={handleSendMessage} className="flex items-center gap-2">
                <input
                  ref={inputRef}
                  type="text"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="Ketik pesan... (Enter untuk kirim)"
                  className="flex-1 bg-gray-100 text-sm rounded-full px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:bg-white transition-all"
                  disabled={isTyping}
                />
                <button
                  type="submit"
                  disabled={!message.trim() || isTyping}
                  className="bg-primary text-white p-2.5 rounded-full hover:bg-red-700 transition-colors disabled:opacity-40 disabled:cursor-not-allowed flex-shrink-0"
                >
                  <Send size={16} className="ml-0.5" />
                </button>
              </form>
              <p className="text-center text-[10px] text-gray-400 mt-1.5">
                Didukung oleh AI · Mayo Mart
              </p>
            </div>
          </>
        )}
      </div>

      {/* Floating Button */}
      <button
        onClick={() => { setIsOpen(p => !p); setIsMinimized(false); }}
        className="group relative bg-primary text-white p-4 rounded-full shadow-xl hover:shadow-2xl hover:scale-105 transition-all duration-300"
        aria-label="Buka MayoBot"
      >
        {/* Online badge */}
        <div className="absolute -top-0.5 -right-0.5 w-3.5 h-3.5 bg-green-500 border-2 border-white rounded-full animate-pulse" />

        {/* Icon toggle */}
        <div className={`transition-transform duration-300 ${isOpen ? 'rotate-90 scale-90' : 'rotate-0 scale-100'}`}>
          {isOpen ? <X size={26} /> : <MessageCircle size={26} />}
        </div>

        {/* Tooltip (only when closed) */}
        {!isOpen && (
          <div className="absolute bottom-full left-0 mb-3 opacity-0 group-hover:opacity-100 transition-opacity duration-200 whitespace-nowrap bg-gray-900 text-white text-xs font-medium px-3 py-1.5 rounded-lg pointer-events-none select-none">
            Tanya MayoBot <ShoppingCart size={11} className="inline ml-1" />
            <div className="absolute -bottom-1 left-5 w-2 h-2 bg-gray-900 transform rotate-45" />
          </div>
        )}
      </button>
    </div>
  );
};

export default MayoBot;
