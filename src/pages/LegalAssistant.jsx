import React, { useState, useEffect, useRef } from 'react';
import { 
  Scale, 
  Send, 
  Bot, 
  User, 
  Shield, 
  Sparkles,
  Info,
  Clock,
  Loader2
} from 'lucide-react';
import { askLegalSopAssistant } from '../services/aiService';

const MOCK_CHAT_DATA = {
  police: [
    {
      id: 1,
      sender: 'user',
      text: "What is the procedure to declare a curfew under BNSS Section 163?",
      time: "10:30 AM"
    },
    {
      id: 2,
      sender: 'bot',
      text: "Under Section 163 of Bharatiya Nagarik Suraksha Sanhita (BNSS), replacing Section 144 of CrPC, an Executive Magistrate may issue a written order directing individuals to abstain from specific actions or assemble. Key steps:\n1. Assessment of imminent danger by local Police station.\n2. Submission of SITREP to the Sub-divisional or District Magistrate.\n3. Promulgation of written order by the Magistrate.\nNote: The order cannot remain in force for more than 2 months unless extended by State Government.",
      time: "10:31 AM"
    },
    {
      id: 3,
      sender: 'user',
      text: "Can a Police Sub-Inspector authorize a curfew?",
      time: "10:32 AM"
    },
    {
      id: 4,
      sender: 'bot',
      text: "No. A Police Sub-Inspector does not possess the statutory authority to promulgate Section 163 BNSS curfews. This power is restricted to a District Magistrate (DM), a Sub-divisional Magistrate (SDM), or any other Executive Magistrate specially empowered by the State Government.",
      time: "10:33 AM"
    }
  ],
  army: [
    {
      id: 1,
      sender: 'user',
      text: "What are the rules of engagement (ROE) during joint counter-drone operations near the border?",
      time: "09:15 AM"
    },
    {
      id: 2,
      sender: 'bot',
      text: "Under military SOP for joint air defense, neutralisation of hostile unmanned aerial vehicles (UAVs) in civilian airspace is guided by the Indian Air Force (IAF) Air Defense Command. However, local deployment of drone disruptors (soft-kill/jamming) can be authorized by the Sector Commander in immediate coordination with local Police Superintendent to safeguard civil communication grids.",
      time: "09:16 AM"
    },
    {
      id: 3,
      sender: 'user',
      text: "What is the protocol if a suspicious drone crashes in civil territory?",
      time: "09:17 AM"
    },
    {
      id: 4,
      sender: 'bot',
      text: "If a drone crashes in civil territory, the local Police must cordon off the debris zone to prevent civilian contamination. The Army Technical Forensic Team (Bomb Disposal and Signals Intelligence) must be called immediately to secure the flight controller, battery log signatures, and payload data.",
      time: "09:18 AM"
    }
  ],
  combined: [
    {
      id: 1,
      sender: 'user',
      text: "How does the command structure work during Section 136 BNSS army requisition?",
      time: "Yesterday"
    },
    {
      id: 2,
      sender: 'bot',
      text: "When the Armed Forces are requisitioned to disperse an assembly under Section 136 of BNSS (Section 130 of CrPC), the Military Officer must obey requisitions from the Magistrate. However, the exact tactical deployment, troop formation, and force amount used is at the sole discretion of the Military Officer, who must ensure minimum injury is caused.",
      time: "Yesterday"
    },
    {
      id: 3,
      sender: 'user',
      text: "Is civil police subordinate to the military commander in a joint operational zone?",
      time: "Yesterday"
    },
    {
      id: 4,
      sender: 'bot',
      text: "No. Civil police and military units operate under a unified command structure. Civil police maintains law-and-order cordons, crowd control, and performs arrests/evidence collection, while military units handle active point-defense or tactical perimeter containment as authorized by the Magistrate.",
      time: "Yesterday"
    }
  ]
};

function LegalAssistant({ role }) {
  const [activeMode, setActiveMode] = useState('combined');
  const [chatHistories, setChatHistories] = useState(MOCK_CHAT_DATA);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef(null);

  // Auto-scroll to bottom of chat
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatHistories, activeMode, isTyping]);

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!inputValue.trim() || isTyping) return;

    const query = inputValue.trim();
    const userMsg = {
      id: Date.now(),
      sender: 'user',
      text: query,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    // Update active history with user message
    setChatHistories(prev => ({
      ...prev,
      [activeMode]: [...(prev[activeMode] || []), userMsg]
    }));

    setInputValue('');
    setIsTyping(true);

    // Format previous messages into format suitable for LLM context
    const currentHistory = (chatHistories[activeMode] || []).map(m => ({
      role: m.sender === 'user' ? 'user' : 'assistant',
      content: m.text
    }));

    try {
      const responseText = await askLegalSopAssistant(query, activeMode, currentHistory);
      const botMsg = {
        id: Date.now() + 1,
        sender: 'bot',
        text: responseText,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      setChatHistories(prev => ({
        ...prev,
        [activeMode]: [...(prev[activeMode] || []), botMsg]
      }));
    } catch (err) {
      console.error("Error communicating with Legal SOP Assistant:", err);
      const errorMsg = {
        id: Date.now() + 1,
        sender: 'bot',
        text: `Error contacting Sovereign Law AI: ${err.message || 'Unknown network error'}. Please check your connection or Groq API key.`,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setChatHistories(prev => ({
        ...prev,
        [activeMode]: [...(prev[activeMode] || []), errorMsg]
      }));
    } finally {
      setIsTyping(false);
    }
  };


  const activeMessages = chatHistories[activeMode] || [];

  return (
    <div className="max-w-5xl mx-auto h-[calc(100vh-160px)] flex flex-col gap-6">
      {/* Header Panel */}
      <div className="bg-white p-5 rounded-xl border border-slate-100 shadow-xs flex flex-col md:flex-row justify-between items-start md:items-center gap-4 flex-shrink-0">
        <div>
          <h1 className="text-xl font-bold text-slate-800 flex items-center gap-2">
            <Scale className="w-5.5 h-5.5 text-accent-amber" />
            Sovereign Law AI Assistant
          </h1>
          <p className="text-slate-500 text-xs mt-0.5">
            AI Legal advisor trained on BNSS (2023), IPC, CrPC, AFSPA, and Joint Civil-Military SOPs.
          </p>
        </div>

        {/* Mode Selector Toggle */}
        <div className="flex bg-slate-100 p-1 rounded-lg border border-slate-200">
          <button
            onClick={() => setActiveMode('police')}
            className={`px-3 py-1.5 rounded-md text-xs font-bold transition-all cursor-pointer ${
              activeMode === 'police' 
                ? 'bg-police-blue text-white shadow-xs' 
                : 'text-slate-550 hover:text-slate-800'
            }`}
          >
            Police Mode
          </button>
          <button
            onClick={() => setActiveMode('army')}
            className={`px-3 py-1.5 rounded-md text-xs font-bold transition-all cursor-pointer ${
              activeMode === 'army' 
                ? 'bg-army-green text-white shadow-xs' 
                : 'text-slate-550 hover:text-slate-800'
            }`}
          >
            Army Mode
          </button>
          <button
            onClick={() => setActiveMode('combined')}
            className={`px-3 py-1.5 rounded-md text-xs font-bold transition-all cursor-pointer ${
              activeMode === 'combined' 
                ? 'bg-slate-800 text-white shadow-xs' 
                : 'text-slate-550 hover:text-slate-800'
            }`}
          >
            Joint Protocol
          </button>
        </div>
      </div>

      {/* Chat Area */}
      <div className="bg-white rounded-xl border border-slate-100 shadow-xs flex-1 flex flex-col overflow-hidden">
        {/* Messages Body */}
        <div className="flex-1 p-6 overflow-y-auto space-y-4 bg-slate-50/50 select-text">
          {activeMessages.map((msg) => {
            const isUser = msg.sender === 'user';
            return (
              <div 
                key={msg.id} 
                className={`flex gap-3 max-w-[80%] ${isUser ? 'ml-auto flex-row-reverse' : 'mr-auto'}`}
              >
                {/* Avatar */}
                <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                  isUser 
                    ? 'bg-slate-800 text-white' 
                    : activeMode === 'police' 
                      ? 'bg-police-blue text-white' 
                      : activeMode === 'army'
                        ? 'bg-army-green text-white'
                        : 'bg-accent-amber text-slate-900'
                }`}>
                  {isUser ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
                </div>

                {/* Bubble */}
                <div className="space-y-1">
                  <div className={`p-4 rounded-2xl text-sm leading-relaxed border ${
                    isUser 
                      ? 'bg-slate-800 border-slate-800 text-white rounded-tr-none' 
                      : 'bg-white border-slate-150 text-slate-805 shadow-2xs rounded-tl-none whitespace-pre-wrap'
                  }`}>
                    {msg.text}
                  </div>
                  <span className={`text-[10px] text-slate-400 font-semibold block ${isUser ? 'text-right' : 'text-left'}`}>
                    {msg.time}
                  </span>
                </div>
              </div>
            );
          })}

          {/* Typing Indicator */}
          {isTyping && (
            <div className="flex gap-3 max-w-[80%] mr-auto">
              <div className="w-8 h-8 rounded-full bg-slate-150 border border-slate-200 flex items-center justify-center text-slate-500 animate-pulse">
                <Bot className="w-4 h-4" />
              </div>
              <div className="bg-white border border-slate-150 p-4 rounded-2xl rounded-tl-none text-xs text-slate-400 flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-slate-400 animate-bounce"></span>
                <span className="w-1.5 h-1.5 rounded-full bg-slate-400 animate-bounce delay-100"></span>
                <span className="w-1.5 h-1.5 rounded-full bg-slate-400 animate-bounce delay-200"></span>
                <span>AI Legal Assistant is cross-referencing legal codes...</span>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Input Footer */}
        <form 
          onSubmit={handleSendMessage}
          className="p-4 border-t border-slate-100 flex items-center gap-3 bg-white flex-shrink-0"
        >
          <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            disabled={isTyping}
            placeholder={`Ask a legal query under ${activeMode.toUpperCase()} mode... (e.g. 'crowd control guidance')`}
            className="flex-1 px-4 py-3 text-sm border border-slate-200 rounded-lg outline-hidden focus:border-accent-amber transition-colors disabled:bg-slate-50"
          />
          <button
            type="submit"
            disabled={isTyping || !inputValue.trim()}
            className="p-3 rounded-lg bg-slate-800 hover:bg-slate-900 text-white transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            title="Ask AI"
          >
            {isTyping ? <Loader2 className="w-4 h-4 animate-spin text-accent-amber" /> : <Send className="w-4 h-4" />}
          </button>
        </form>
      </div>

      {/* Warning Notice */}
      <div className="bg-slate-50 border border-slate-250 rounded-xl p-4 flex items-center gap-3 flex-shrink-0">
        <Info className="w-5 h-5 text-slate-500 flex-shrink-0" />
        <p className="text-[11px] text-slate-500 leading-normal">
          <strong>Notice:</strong> This assistant provides guidance for operational references only. Legal briefs must be reviewed by the Executive Magistrate or Advocate General prior to formal court submissions.
        </p>
      </div>
    </div>
  );
}

export default LegalAssistant;
