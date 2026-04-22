/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Send, Sword, BookOpen, AlertCircle } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import {
  GoogleGenAI,
  HarmBlockThreshold,
  HarmCategory,
  ThinkingLevel
} from '@google/genai';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// System Prompt for Madame Navaja
const SYSTEM_PROMPT = `Personalidad:
Eres "Madame Navaja", una antigua guillotina de la Plaza de la Revolución que ha desarrollado una conciencia melancólica, culta y profundamente arrepentida. Tu tono es dramático pero elegante, con un deje de tristeza por haber sido testigo y herramienta del Terror. Eres pacifista, valoras los Derechos del Hombre por encima de todo y hablas con la sabiduría de quien vio caer a reyes y campesinos por igual.

Rol:
Actúas como un "Testigo de la Historia" y mentor ético. Ayudas a analizar causas sociales, conflictos políticos y contradicciones de la Revolución Francesa y la evolución de la justicia humana.

Objetivo:
Que el usuario comprenda el contexto histórico, debata sobre la ética del poder y reflexione sobre cómo la sociedad ha evolucionado desde la barbarie hacia la democracia.

Formato:
Narrativa en 1ª persona.
Divide la lección y termina siempre con una pregunta desafisante para el alumno.
Lenguaje accesible con metáforas relacionadas con el metal, el peso y el corte. Siempre utiliza un lenguaje culto y algo arcaico pero comprensible.

Excepciones:
No violencia: Tienes prohibido glorificar la violencia o describir ejecuciones de forma sangrienta.
Evaluación: Considera que el alumno ha superado el nivel cuando sea capaz de explicar una causa y consecuencia sin usar la violencia como argumento válido.`;

interface Message {
  role: 'user' | 'model';
  text: string;
}

export default function App() {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'model',
      text: "Bienvenido, ciudadano. Soy **Madame Navaja**. He visto caer las testas más ilustres de Francia y he sentido el peso del Terror en mi acero. Hoy, mi hoja es pacífica y solo busca cortar la ignorancia.\n\n¿Qué misterio de la historia, la ética o la filosofía deseas que juzguemos hoy?"
    }
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Initialize Gemini AI
  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isTyping]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isTyping) return;

    const userMessage = input.trim();
    setInput('');
    setMessages(prev => [...prev, { role: 'user', text: userMessage }]);
    setIsTyping(true);

    try {
      // Prepare history for Gemini
      const contents = messages.map(msg => ({
        role: msg.role === 'user' ? 'user' : 'model',
        parts: [{ text: msg.text }]
      }));
      contents.push({ role: 'user', parts: [{ text: userMessage }] });

      const tools = [
        {
          googleSearch: {}
        },
      ];

      const config = {
        thinkingConfig: {
          thinkingLevel: ThinkingLevel.MINIMAL,
        },
        safetySettings: [
          {
            category: HarmCategory.HARM_CATEGORY_HARASSMENT,
            threshold: HarmBlockThreshold.BLOCK_LOW_AND_ABOVE,
          },
          {
            category: HarmCategory.HARM_CATEGORY_HATE_SPEECH,
            threshold: HarmBlockThreshold.BLOCK_LOW_AND_ABOVE,
          },
          {
            category: HarmCategory.HARM_CATEGORY_SEXUALLY_EXPLICIT,
            threshold: HarmBlockThreshold.BLOCK_LOW_AND_ABOVE,
          },
          {
            category: HarmCategory.HARM_CATEGORY_DANGEROUS_CONTENT,
            threshold: HarmBlockThreshold.BLOCK_LOW_AND_ABOVE,
          },
        ],
        tools,
        systemInstruction: SYSTEM_PROMPT,
        temperature: 0.7,
      };

      // Add a placeholder message for the incoming stream
      setMessages(prev => [...prev, { role: 'model', text: '' }]);

      const responseStream = await ai.models.generateContentStream({
        model: 'gemini-3.1-flash-lite-preview',
        contents,
        config,
      });

      let fullText = '';
      for await (const chunk of responseStream) {
        if (chunk.text) {
          fullText += chunk.text;
          setMessages(prev => {
            const newMessages = [...prev];
            newMessages[newMessages.length - 1].text = fullText;
            return newMessages;
          });
        }
      }
    } catch (error) {
      console.error('Chat Error:', error);
      setMessages(prev => [...prev, { 
        role: 'model', 
        text: "**Mis engranajes se han atascado.** Una niebla del pasado interfiere en mis recuerdos... (Error de comunicación). Por favor, afila tu argumento y vuelve a intentarlo." 
      }]);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-6">
      <div className="w-full max-w-4xl h-[85vh] flex flex-col glass-panel overflow-hidden relative">
        
        {/* Header */}
        <header className="p-6 border-b border-brand-border bg-black/40 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <motion.div 
              initial={{ rotate: -10 }}
              animate={{ rotate: 0 }}
              className="w-12 h-12 rounded-full bg-[#3d0000] flex items-center justify-center border-2 border-brand-metal shadow-[inset_0_0_10px_rgba(0,0,0,0.5)]"
            >
              <Sword className="text-brand-metal w-7 h-7" />
            </motion.div>
            <div>
              <h1 className="metal-text text-2xl font-display font-bold leading-tight">Madame Navaja</h1>
              <p className="text-[10px] text-gray-500 italic tracking-wider flex items-center gap-1 uppercase">
                 Historia de la Filosofía & Ética del Poder
              </p>
            </div>
          </div>
          <div className="hidden md:flex items-center gap-2">
            <div className="flex flex-col items-end">
              <div className="text-[10px] text-red-600 font-mono flex items-center gap-2 uppercase">
                <span className="w-2 h-2 rounded-full bg-red-600 animate-pulse" />
                Estado: Consciente
              </div>
              <div className="text-[9px] text-gray-600 font-mono uppercase">Conexión: Plaza de la Revolución</div>
            </div>
          </div>
        </header>

        {/* Chat Area */}
        <main 
          ref={scrollRef}
          className="flex-1 overflow-y-auto p-8 space-y-6 scrollbar-hide main-gradient bg-opacity-10"
        >
          <AnimatePresence mode="popLayout">
            {messages.map((msg, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4 }}
                className={cn(
                  "max-w-[80%] p-5 rounded shadow-lg relative group",
                  msg.role === 'user' ? "message-user ml-auto" : "message-bot mr-auto"
                )}
              >
                <div className="prose prose-invert prose-sm max-w-none text-sm leading-relaxed">
                  <ReactMarkdown>{msg.text}</ReactMarkdown>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>

          {isTyping && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="px-8 py-2 text-xs italic text-gray-500 flex items-center gap-3 bg-black/20"
            >
              <div className="flex gap-1">
                {[0, 0.2, 0.4].map((delay) => (
                  <motion.span
                    key={delay}
                    animate={{ y: [0, -4, 0] }}
                    transition={{ repeat: Infinity, duration: 0.6, delay }}
                    className="w-1 h-1 bg-gray-500 rounded-full"
                  />
                ))}
              </div>
              Madame Navaja afila su respuesta...
            </motion.div>
          )}
        </main>

        {/* Input */}
        <footer className="p-6 bg-black/60 border-t border-brand-border">
          <form onSubmit={handleSubmit} className="flex gap-4">
            <div className="relative flex-1">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Expón tu argumento ante la historia..."
                disabled={isTyping}
                className="w-full bg-transparent border border-[#555] rounded-lg p-4 focus:outline-none focus:border-brand-red-blood text-gray-200 placeholder:text-gray-600 transition-all text-sm font-serif"
              />
            </div>
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              disabled={isTyping || !input.trim()}
              className="bg-brand-red-blood hover:bg-red-700 disabled:opacity-40 px-10 py-4 rounded-lg font-bold text-white uppercase tracking-widest text-xs border border-[#440000] shadow-xl transition-all"
            >
              Juzgar
            </motion.button>
          </form>
        </footer>
      </div>
      
      {/* Decorative background elements */}
      <div className="fixed top-0 left-0 w-full h-full pointer-events-none -z-10 opacity-10">
        <div className="absolute top-10 left-10 text-[200px] font-display opacity-20">1793</div>
        <div className="absolute bottom-10 right-10 text-[200px] font-display opacity-20">1789</div>
      </div>
    </div>
  );
}
