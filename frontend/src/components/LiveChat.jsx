import React, { useState, useRef, useEffect } from 'react';
import { MessageCircle, X, Send, Bot, User, Minimize2, Loader } from 'lucide-react';

const faqs = [
  { question: "What's your return policy?", answer: "We offer a 30-day return policy on all bikes. Items must be in original condition." },
  { question: "Do you offer financing?", answer: "Yes! We offer EMI options from 3-36 months with competitive interest rates. Check our EMI calculator on any bike page." },
  { question: "How long does shipping take?", answer: "Standard shipping takes 5-7 business days. Express shipping (2-3 days) is available for an additional fee." },
  { question: "Do you assemble the bikes?", answer: "Bikes arrive 90% assembled. You'll just need to attach the front wheel, handlebars, and pedals. We include detailed instructions!" },
  { question: "What warranty do you offer?", answer: "All bikes come with a 2-year manufacturer warranty covering defects in materials and workmanship." },
  { question: "How do I track my order?", answer: "Once shipped, you'll receive a tracking number via email. You can also track orders in your dashboard." },
];

export default function LiveChat() {
  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [messages, setMessages] = useState([
    { type: 'bot', text: "Hi! I'm BikeBot. How can I help you today?" },
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = () => {
    if (!input.trim()) return;

    const userMessage = input.trim();
    setMessages(prev => [...prev, { type: 'user', text: userMessage }]);
    setInput('');
    setIsTyping(true);

    // Simulate bot response
    setTimeout(() => {
      const response = generateResponse(userMessage);
      setMessages(prev => [...prev, { type: 'bot', text: response }]);
      setIsTyping(false);
    }, 1000 + Math.random() * 1000);
  };

  const generateResponse = (question) => {
    const lowerQ = question.toLowerCase();
    
    // Check FAQs
    for (const faq of faqs) {
      const keywords = faq.question.toLowerCase().split(' ');
      if (keywords.some(word => word.length > 3 && lowerQ.includes(word))) {
        return faq.answer;
      }
    }

    // Keyword matching
    if (lowerQ.includes('price') || lowerQ.includes('cost')) {
      return "Our bikes range from ₹79,000 to ₹26,95,000. Use the filters on our shop page to find bikes in your budget!";
    }
    if (lowerQ.includes('size') || lowerQ.includes('fit')) {
      return "Each bike page has a Size Guide tool that recommends the perfect size based on your height and inseam. Check it out!";
    }
    if (lowerQ.includes('payment') || lowerQ.includes('pay')) {
      return "We accept credit/debit cards, PayPal, and Cash on Delivery. We also offer EMI options!";
    }
    if (lowerQ.includes('contact') || lowerQ.includes('support') || lowerQ.includes('help')) {
      return "You can reach our support team at support@bikehub.com or call us at 1-800-BIKEHUB. We're available 24/7!";
    }
    if (lowerQ.includes('hello') || lowerQ.includes('hi') || lowerQ.includes('hey')) {
      return "Hello! How can I assist you with your bike shopping today?";
    }
    if (lowerQ.includes('thank')) {
      return "You're welcome! Is there anything else I can help you with?";
    }

    return "I'm not sure about that. Would you like me to connect you with a human agent? You can also email us at support@bikehub.com for detailed assistance.";
  };

  const handleFaqClick = (faq) => {
    setMessages(prev => [
      ...prev,
      { type: 'user', text: faq.question },
      { type: 'bot', text: faq.answer },
    ]);
  };

  if (!isOpen) {
    return (
      <button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-6 right-6 z-50 bg-blue-600 text-white p-4 rounded-full shadow-lg hover:bg-blue-700 transition-all hover:scale-110"
      >
        <MessageCircle className="w-6 h-6" />
        <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 rounded-full animate-pulse" />
      </button>
    );
  }

  return (
    <div 
      className={`fixed bottom-6 right-6 z-50 bg-white dark:bg-slate-800 rounded-2xl shadow-2xl border dark:border-slate-700 transition-all ${
        isMinimized ? 'w-72 h-14' : 'w-80 sm:w-96 h-[500px]'
      }`}
    >
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b dark:border-slate-700 bg-blue-600 text-white rounded-t-2xl">
        <div className="flex items-center gap-2">
          <Bot className="w-6 h-6" />
          <div>
            <h3 className="font-semibold">BikeBot</h3>
            {!isMinimized && <p className="text-xs text-blue-100">Online • Usually replies instantly</p>}
          </div>
        </div>
        <div className="flex gap-2">
          <button onClick={() => setIsMinimized(!isMinimized)} className="hover:bg-blue-500 p-1 rounded">
            <Minimize2 className="w-4 h-4" />
          </button>
          <button onClick={() => setIsOpen(false)} className="hover:bg-blue-500 p-1 rounded">
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {!isMinimized && (
        <>
          {/* Messages */}
          <div className="h-[340px] overflow-y-auto p-4 space-y-4">
            {messages.map((msg, idx) => (
              <div
                key={idx}
                className={`flex items-start gap-2 ${msg.type === 'user' ? 'flex-row-reverse' : ''}`}
              >
                <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                  msg.type === 'bot' ? 'bg-blue-100 dark:bg-blue-900 text-blue-600' : 'bg-slate-200 dark:bg-slate-600'
                }`}>
                  {msg.type === 'bot' ? <Bot className="w-4 h-4" /> : <User className="w-4 h-4 dark:text-white" />}
                </div>
                <div className={`max-w-[75%] p-3 rounded-2xl text-sm ${
                  msg.type === 'bot' 
                    ? 'bg-slate-100 dark:bg-slate-700 dark:text-white rounded-tl-none' 
                    : 'bg-blue-600 text-white rounded-tr-none'
                }`}>
                  {msg.text}
                </div>
              </div>
            ))}

            {isTyping && (
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-blue-100 dark:bg-blue-900 flex items-center justify-center">
                  <Bot className="w-4 h-4 text-blue-600" />
                </div>
                <div className="bg-slate-100 dark:bg-slate-700 p-3 rounded-2xl rounded-tl-none">
                  <Loader className="w-4 h-4 animate-spin dark:text-white" />
                </div>
              </div>
            )}

            {/* Quick FAQs */}
            {messages.length === 1 && (
              <div className="space-y-2">
                <p className="text-xs text-slate-500 dark:text-slate-400">Quick questions:</p>
                {faqs.slice(0, 3).map((faq, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleFaqClick(faq)}
                    className="block w-full text-left text-sm p-2 bg-slate-50 dark:bg-slate-700 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-600 dark:text-white transition-colors"
                  >
                    {faq.question}
                  </button>
                ))}
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <div className="p-4 border-t dark:border-slate-700">
            <div className="flex gap-2">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                placeholder="Type a message..."
                className="flex-1 p-2 border dark:border-slate-600 rounded-lg focus:outline-none focus:border-blue-500 dark:bg-slate-700 dark:text-white dark:placeholder-slate-400"
              />
              <button
                onClick={handleSend}
                disabled={!input.trim()}
                className="bg-blue-600 text-white p-2 rounded-lg hover:bg-blue-700 disabled:bg-slate-300 disabled:cursor-not-allowed"
              >
                <Send className="w-5 h-5" />
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
