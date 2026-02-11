import React, { useState, useEffect, useRef } from 'react';
import { 
  Cpu, 
  Search, 
  Settings, 
  Play, 
  Save, 
  ArrowDown, 
  Zap, 
  MessageSquare, 
  BookOpen,
  Factory,
  Send,
  Loader2,
  X
} from 'lucide-react';

// Updated to support environment variables
const apiKey = import.meta.env.VITE_GEMINI_API_KEY || "";

const App = () => {
  const [activeStep, setActiveStep] = useState(null);
  const [chatOpen, setChatOpen] = useState(false);
  const [storyOpen, setStoryOpen] = useState(false);
  const [messages, setMessages] = useState([
    { role: 'assistant', text: "Beep boop! I'm Chip! I'm the brain of this computer. Want to know how I think so fast? Ask me anything!" }
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [generatedStory, setGeneratedStory] = useState("");
  const scrollRef = useRef(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const callGemini = async (prompt, systemInstruction) => {
    let retries = 0;
    const delays = [1000, 2000, 4000, 8000, 16000];

    while (retries < 5) {
      try {
        const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-09-2025:generateContent?key=${apiKey}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            systemInstruction: { parts: [{ text: systemInstruction }] }
          })
        });

        if (!response.ok) throw new Error('API Error');
        const data = await response.json();
        return data.candidates?.[0]?.content?.parts?.[0]?.text;
      } catch (err) {
        retries++;
        if (retries === 5) throw err;
        await new Promise(res => setTimeout(res, delays[retries - 1]));
      }
    }
  };

  const handleSendMessage = async () => {
    if (!input.trim() || loading) return;
    const userText = input;
    setMessages(prev => [...prev, { role: 'user', text: userText }]);
    setInput("");
    setLoading(true);

    try {
      const systemPrompt = "You are 'Chip', a friendly, high-energy CPU character. Your audience is children (ages 6-12). Use very simple words, fun sound effects like 'Bleep!', and helpful analogies. Keep answers short (2-3 sentences). If a child asks something complicated, explain it like you're talking about a toy or a snack.";
      const aiResponse = await callGemini(userText, systemPrompt);
      setMessages(prev => [...prev, { role: 'assistant', text: aiResponse }]);
    } catch (err) {
      setMessages(prev => [...prev, { role: 'assistant', text: "Oops! My wires got crossed. Can you say that again?" }]);

      console.log(err)
    } finally {
      setLoading(false);
    }
  };

  const generateStory = async () => {
    setLoading(true);
    setStoryOpen(true);
    try {
      const systemPrompt = "You are a world-class children's book author who makes science fun.";
      const storyPrompt = "Write a super fun, simple story for a 7-year-old about 'Dot the Data'. Use the 4 steps: 1. Fetching a recipe, 2. Reading the instructions, 3. Mixing the ingredients, and 4. Putting the cake in the fridge. Use emojis and keep the language very simple and exciting!";
      const story = await callGemini(storyPrompt, systemPrompt);
      setGeneratedStory(story);
    } catch (err) {
      setGeneratedStory("Oh no! The story book fell off the shelf. Click re-generate to try again!");
      console.log(err)
    } finally {
      setLoading(false);
    }
  };

  const steps = [
    {
      id: 1,
      title: "1. FETCH",
      subtitle: "The Mailman",
      description: "The CPU grabs a message from the computer's memory.",
      detail: "It's like reaching into a toy box to pick which toy to play with next!",
      color: "bg-blue-500",
      icon: <Search className="text-white" size={32} />,
      label: "Go Get It!"
    },
    {
      id: 2,
      title: "2. DECODE",
      subtitle: "The Translator",
      description: "The CPU reads the message to see what it needs to do.",
      detail: "Like looking at a LEGO instruction book to see which brick comes next.",
      color: "bg-purple-500",
      icon: <Settings className="text-white" size={32} />,
      label: "What does it mean?"
    },
    {
      id: 3,
      title: "3. EXECUTE",
      subtitle: "The Builder",
      description: "The CPU does the actual work, like adding numbers together.",
      detail: "This is the fun part where the CPU actually builds or calculates!",
      color: "bg-cyan-500",
      icon: <Play className="text-white" size={32} />,
      label: "Start Building!"
    },
    {
      id: 4,
      title: "4. STORE",
      subtitle: "The Librarian",
      description: "The CPU saves the finished work back into the memory.",
      detail: "Like putting your finished drawing on the fridge so you can see it later!",
      color: "bg-emerald-500",
      icon: <Save className="text-white" size={32} />,
      label: "Keep it Safe"
    }
  ];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans p-4 md:p-8 flex flex-col items-center">
      {/* Header */}
      <header className="max-w-4xl w-full text-center mb-12">
        <div className="inline-flex items-center justify-center p-3 bg-cyan-500/10 rounded-2xl mb-4 border border-cyan-500/30">
          <Cpu className="text-cyan-400 mr-2" size={40} />
          <h1 className="text-3xl md:text-5xl font-black tracking-tight text-white uppercase">
            How a CPU Works
          </h1>
        </div>
        <p className="text-slate-400 text-lg md:text-xl max-w-2xl mx-auto">
          Meet the "Brain" of your computer! The CPU is a tiny worker that does 
          billions of jobs every single second.
        </p>
      </header>

      {/* Main Infographic Body */}
      <main className="max-w-4xl w-full grid gap-8 relative">
        <div className="hidden md:block absolute left-1/2 top-0 bottom-0 w-1 bg-gradient-to-b from-blue-500 via-purple-500 to-emerald-500 transform -translate-x-1/2 opacity-20"></div>

        {steps.map((step, index) => (
          <div 
            key={step.id}
            className={`relative flex flex-col md:flex-row items-center gap-6 group cursor-pointer transition-all duration-300 ${index % 2 === 0 ? 'md:flex-row' : 'md:flex-row-reverse'}`}
            onMouseEnter={() => setActiveStep(step.id)}
            onMouseLeave={() => setActiveStep(null)}
          >
            <div className={`z-10 w-20 h-20 rounded-3xl flex items-center justify-center shadow-lg transform group-hover:scale-110 transition-transform duration-300 ${step.color} shadow-${step.color.split('-')[1]}-500/50`}>
              {step.icon}
            </div>

            <div className={`flex-1 w-full p-6 rounded-3xl border border-slate-800 bg-slate-900/50 backdrop-blur-sm hover:bg-slate-800/80 transition-all duration-300 ${activeStep === step.id ? 'ring-2 ring-white/20' : ''}`}>
              <div className="flex items-center gap-2 mb-2">
                <span className={`text-[10px] font-bold uppercase tracking-widest px-2 py-1 rounded bg-white/10 ${step.color.replace('bg-', 'text-')}`}>
                  {step.label}
                </span>
              </div>
              <h2 className="text-2xl font-bold mb-1">{step.title}</h2>
              <h3 className="text-cyan-400 font-semibold mb-3 italic">{step.subtitle}</h3>
              <p className="text-slate-300 leading-relaxed mb-3 text-sm md:text-base">
                {step.description}
              </p>
              <div className={`overflow-hidden transition-all duration-300 ${activeStep === step.id ? 'max-h-24 opacity-100' : 'max-h-0 opacity-0'}`}>
                <p className="text-sm text-slate-500 border-t border-slate-700 pt-3 italic">
                  ✨ {step.detail}
                </p>
              </div>
            </div>
            {index < steps.length - 1 && (
              <div className="md:hidden flex justify-center py-2">
                <ArrowDown className="text-slate-700" size={24} />
              </div>
            )}
          </div>
        ))}
      </main>

      {/* Interactive AI Tasks Section */}
      <section className="max-w-4xl w-full mt-12 grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Chat with Chip */}
        <div className="p-6 rounded-3xl bg-indigo-600/10 border border-indigo-500/30 flex flex-col items-center text-center">
          <div className="w-16 h-16 bg-indigo-500 rounded-2xl flex items-center justify-center mb-4 shadow-lg shadow-indigo-500/40">
            <MessageSquare className="text-white" size={28} />
          </div>
          <h3 className="font-bold text-xl mb-2">Talk to Chip!</h3>
          <p className="text-sm text-slate-400 mb-6">Ask Chip a question about how computers think.</p>
          <button 
            onClick={() => setChatOpen(true)}
            className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-3 rounded-xl transition-colors shadow-lg active:scale-95"
          >
            Open Chat
          </button>
        </div>

        {/* Story Adventure */}
        <div className="p-6 rounded-3xl bg-rose-600/10 border border-rose-500/30 flex flex-col items-center text-center">
          <div className="w-16 h-16 bg-rose-500 rounded-2xl flex items-center justify-center mb-4 shadow-lg shadow-rose-500/40">
            <BookOpen className="text-white" size={28} />
          </div>
          <h3 className="font-bold text-xl mb-2">CPU Story Time</h3>
          <p className="text-sm text-slate-400 mb-6">Create a magic story about a piece of data named Dot.</p>
          <button 
            onClick={generateStory}
            disabled={loading}
            className="w-full bg-rose-600 hover:bg-rose-500 text-white font-bold py-3 rounded-xl transition-colors shadow-lg disabled:opacity-50 flex items-center justify-center gap-2 active:scale-95"
          >
            {loading ? <Loader2 className="animate-spin" size={20} /> : null}
            Tell Me a Story
          </button>
        </div>
      </section>

      {/* Visual Metaphor Box */}
      <section className="max-w-4xl w-full mt-12 p-8 rounded-3xl bg-gradient-to-br from-slate-900 to-slate-800 border border-slate-700 text-center">
        <div className="inline-block p-3 bg-yellow-500/20 rounded-full mb-4">
          <Factory className="text-yellow-500" size={32} />
        </div>
        <h2 className="text-2xl font-bold mb-4">The "Tiny Factory"</h2>
        <p className="text-slate-400 leading-relaxed text-sm md:text-base">
          Think of the CPU as a tiny factory. The <strong>Fetchers</strong> bring parts, 
          the <strong>Boss</strong> reads the plans, 
          the <strong>Workers</strong> build the toy, and the <strong>Trucks</strong> take it away 
          to the store.
        </p>
      </section>

      {/* MODALS */}
      
      {/* Chat Modal - Adjusted for better mobile/tablet width */}
      {chatOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-2 md:p-4 bg-slate-950/90 backdrop-blur-md">
          <div className="bg-slate-900 w-full max-w-2xl rounded-3xl border border-indigo-500/30 flex flex-col h-[85vh] md:h-[80vh] shadow-2xl">
            <div className="p-4 border-b border-slate-800 flex justify-between items-center bg-indigo-600/10 rounded-t-3xl">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-indigo-500 rounded-full flex items-center justify-center">
                  <Cpu size={20} className="text-white" />
                </div>
                <h4 className="font-bold">Chat with Chip</h4>
              </div>
              <button onClick={() => setChatOpen(false)} className="p-2 hover:bg-white/10 rounded-full transition-colors"><X size={24}/></button>
            </div>
            
            <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 md:p-6 space-y-4">
              {messages.map((msg, i) => (
                <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[85%] p-3 md:p-4 rounded-2xl text-sm md:text-base ${msg.role === 'user' ? 'bg-indigo-600 text-white shadow-lg' : 'bg-slate-800 text-slate-100 shadow-sm'}`}>
                    {msg.text}
                  </div>
                </div>
              ))}
              {loading && (
                <div className="flex justify-start">
                  <div className="bg-slate-800 p-3 rounded-2xl animate-pulse text-slate-400 text-sm">Chip is thinking... ⚡</div>
                </div>
              )}
            </div>

            <div className="p-4 border-t border-slate-800 flex gap-2 bg-slate-900/50">
              <input 
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                placeholder="Ask Chip a question..."
                className="flex-1 bg-slate-950 border border-slate-700 rounded-xl px-4 py-3 focus:outline-none focus:border-indigo-500 text-sm md:text-base"
              />
              <button onClick={handleSendMessage} className="bg-indigo-600 p-3 rounded-xl text-white hover:bg-indigo-500 transition-colors active:scale-90">
                <Send size={20} />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Story Modal - Adjusted for better reading width */}
      {storyOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-2 md:p-4 bg-slate-950/90 backdrop-blur-md">
          <div className="bg-slate-900 w-full max-w-3xl rounded-3xl border border-rose-500/30 flex flex-col h-[85vh] md:h-[80vh] shadow-2xl overflow-hidden">
            <div className="p-4 border-b border-slate-800 flex justify-between items-center bg-rose-600/10">
              <div className="flex items-center gap-3">
                <BookOpen size={24} className="text-rose-500" />
                <h4 className="font-bold">Dot's Big Adventure</h4>
              </div>
              <button onClick={() => setStoryOpen(false)} className="p-2 hover:bg-white/10 rounded-full transition-colors"><X size={24}/></button>
            </div>
            <div className="flex-1 overflow-y-auto p-6 md:p-10">
              {loading ? (
                <div className="flex flex-col items-center justify-center h-full gap-4">
                  <Loader2 className="animate-spin text-rose-500" size={48} />
                  <p className="text-slate-400 font-medium">Writing your story... ✍️</p>
                </div>
              ) : (
                <div className="space-y-6">
                  {generatedStory.split('\n').map((para, i) => (
                    para ? <p key={i} className="text-slate-200 leading-relaxed text-base md:text-xl font-medium">{para}</p> : <div key={i} className="h-2"/>
                  ))}
                </div>
              )}
            </div>
            <div className="p-4 bg-slate-800/50 flex justify-center">
               <button onClick={generateStory} className="bg-rose-500/20 text-rose-400 px-4 py-2 rounded-full text-sm font-bold hover:bg-rose-500/30 transition-all">
                 ✨ Make a New Story
               </button>
            </div>
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="mt-16 text-slate-500 text-[10px] md:text-xs flex items-center gap-4 text-center">
        <div className="flex items-center gap-1">
          <Zap size={14} className="text-yellow-500" />
          <span>Made for young explorers!</span>
        </div>
        <span>•</span>
        <span>Computer Science 101</span>
      </footer>
    </div>
  );
};

export default App;