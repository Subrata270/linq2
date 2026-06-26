import { useState, useRef, useEffect } from "react";

type Message = {
  id: number;
  role: "bot" | "user";
  text: string;
};


// This ensures strict rule-based matching and zero hallucination.
const autoResponderRules = [
  {
    // 0. Greetings (User-focused entry point)
    pattern: /\b(hi|hello|hey|hii|hiii|namaste|morning|evening|afternoon)\b/i,
    response: "Hello there! 👋 Welcome to Linq Assist. How can I make your commute easier today? Please reply with a number (1-6) from the menu above, or type a specific keyword.",
  },
  {
    // 1. Finding/Booking
    pattern: /\b(book|booking|search|find|look|1)\b/i,
    response: "To find or book a ride, go to the 'Home' page, enter your pickup and drop locations, and browse available verified riders.",
  },
  {
    // 2. Posting/Offering
    pattern: /\b(post|offer|create|publish|2)\b/i,
    response: "To post a ride, navigate to the 'Home' page and toggle the 'Do you have a vehicle?' switch before searching. This will list your ride for others to join.",
  },
  {
    // 3. Cancellations
    pattern: /\b(cancel|cancels|canceling|cancelled|cancellation|cancellations|cancle|3cancel|cancellation|3)\b/i,
    response: "You can cancel a ride from the 'Trips' page. Please note that cancellations within 10 minutes of pickup may incur a penalty fee as per our platform policies.",
  },
  {
    // 4. Payments
    pattern: /\b(pay|payment|money|upi|card|wallet|4)\b/i,
    response: "We support UPI, Credit/Debit Cards, and Wallets. Payments are processed securely via Razorpay automatically after the ride is successfully completed.",
  },
  {
    // 5. Safety
    pattern: /\b(safe|safety|policy|policies|rules|5)\b/i,
    response: "Your safety is our priority! All users are Govt ID verified. We enforce a strict zero-tolerance policy for harassment. Use the SOS button during an active ride for emergencies.",
  },
  {
    // 6. Support
    pattern: /\b(support|contact|help|agent|human|6)\b/i,
    response: "For detailed support or account issues, please drop an email to support@linq.com or call our 24/7 helpline at 1800-LINQ-HELP.",
  }
];

function getAutoResponse(input: string): string {
  for (const rule of autoResponderRules) {
    if (rule.pattern.test(input)) {
      return rule.response;
    }
  }
  // STRICT FALLBACK: Prevents hallucination
  return "I am a rule-based assistant and can only answer specific queries. Please type a number (1-6) from the menu above or use keywords like 'book', 'post', or 'payment'.";
}

export function LinqAssist() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState("");
  const bottomRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to latest message
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = () => {
    const trimmed = inputValue.trim();
    if (!trimmed) return;

    const userMessage: Message = { id: Date.now(), role: "user", text: trimmed };
    const botMessage: Message = { id: Date.now() + 1, role: "bot", text: getAutoResponse(trimmed) };

    setMessages((prev) => [...prev, userMessage, botMessage]);
    setInputValue("");
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") handleSend();
  };

  return (
    <div className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-50">
      {isOpen ? (
        // Responsive constraints: w-[90vw] for mobile and sm:w-80 for desktop layout
        <div className="w-[90vw] sm:w-80 h-[75vh] sm:h-[450px] shadow-2xl flex flex-col bg-white rounded-xl border border-slate-200 overflow-hidden transition-all duration-300">
          {/* Header */}
          <div className="bg-blue-600 text-white p-3 sm:p-4 flex flex-row justify-between items-center shadow-sm">
            <div className="flex items-center gap-2">
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
              </svg>
              <h3 className="text-md sm:text-lg font-bold">Linq Assist</h3>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="text-2xl leading-none font-medium hover:text-slate-200 transition-colors"
            >
              &times;
            </button>
          </div>

          {/* Chat Body */}
          <div className="flex-grow p-3 sm:p-4 overflow-y-auto bg-slate-50 flex flex-col gap-3">
            {/* Updated Complete Menu Checklist mapped to PRD */}
            <div className="bg-white p-3 rounded-lg shadow-sm text-xs sm:text-sm border border-slate-100 w-[90%] sm:w-[85%]">
              <p className="font-semibold mb-2 text-slate-800">
                Hi! I am Linq Assist. What do you need help with?
              </p>
              <ul className="space-y-1 text-slate-600 font-medium">
                <li>1. Find/Book a Ride</li>
                <li>2. Post/Offer a Ride</li>
                <li>3. Cancellations</li>
                <li>4. Payments</li>
                <li>5. Safety & Policies</li>
                <li>6. Contact Support</li>
              </ul>
            </div>

            {/* Dynamic messages */}
            {messages.map((msg) =>
              msg.role === "user" ? (
                <div key={msg.id} className="flex justify-end">
                  <div className="bg-blue-600 text-white p-2 sm:p-3 rounded-lg text-xs sm:text-sm max-w-[85%] shadow-sm">
                    {msg.text}
                  </div>
                </div>
              ) : (
                <div key={msg.id} className="flex justify-start">
                  <div className="bg-white p-2 sm:p-3 rounded-lg shadow-sm text-xs sm:text-sm border border-slate-100 max-w-[85%] text-slate-700 leading-relaxed">
                    {msg.text}
                  </div>
                </div>
              )
            )}
            <div ref={bottomRef} />
          </div>

          {/* Footer Input */}
          <div className="p-2 sm:p-3 border-t bg-white flex gap-2">
            <input
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Type a number or topic..."
              className="flex-grow border border-slate-300 rounded-md px-3 py-2 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <button
              onClick={handleSend}
              className="bg-blue-600 text-white px-3 sm:px-4 py-2 rounded-md text-xs sm:text-sm font-semibold hover:bg-blue-700 transition-colors"
            >
              Send
            </button>
          </div>
        </div>
      ) : (
        <button
          onClick={() => setIsOpen(true)}
          className="bg-blue-600 text-white rounded-full h-12 w-12 sm:h-14 sm:w-14 shadow-xl flex items-center justify-center hover:bg-blue-700 transition-transform hover:scale-105"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
          </svg>
        </button>
      )}
    </div>
  );
}