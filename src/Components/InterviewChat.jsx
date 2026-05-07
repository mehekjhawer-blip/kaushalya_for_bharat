import { useState, useRef, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Send, Loader2, MessageCircle, Mic, MicOff, Volume2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import useSpeechToText from "../hooks/useSpeechToText";

const LANG_MAP = {
  kannada: "kn-IN",
  hindi: "hi-IN",
  english: "en-IN",
};

export default function InterviewChat({ candidate, interview, onComplete }) {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [questionCount, setQuestionCount] = useState(0);
  const [fullTranscript, setFullTranscript] = useState([]);
  const scrollRef = useRef(null);
  const inputRef = useRef(null);

  const speechLang = LANG_MAP[candidate?.preferred_language] || "en-IN";
  const speech = useSpeechToText({ language: speechLang });

  const MAX_QUESTIONS = 7;

  // Sync speech transcript into input
  useEffect(() => {
    if (speech.transcript || speech.interimText) {
      setInput(speech.transcript + speech.interimText);
    }
  }, [speech.transcript, speech.interimText]);

  useEffect(() => {
    askFirstQuestion();
  }, []);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const buildSystemPrompt = () => {
    return `You are a professional interviewer conducting a real-time, high-pressure interview for the Karnataka Government's Kaushalya workforce assessment platform.

CANDIDATE PROFILE:
- Name: ${candidate.full_name}
- Trade/Role: ${candidate.skill_trade || candidate.skill_category}
- Skill Category: ${candidate.skill_category?.replace("_", " ")}
- Language preference: ${candidate.preferred_language}
- District: ${candidate.district}

INTERVIEW RULES:
- Ask ONE question at a time. Wait for their response before asking the next.
- Adjust difficulty based on their answers — go harder if they're strong, easier if they struggle.
- Ask follow-up questions to probe deeper, like a real interviewer would.
- Occasionally challenge their answers or ask for clarification.
- Maintain a natural, warm but professional conversational tone — NOT robotic.
- Mix behavioral, technical/trade-specific, and situational questions.
- Keep questions relevant to their trade (${candidate.skill_trade}).
- Be encouraging but don't accept vague answers — push for specifics.
- If candidate responds in ${candidate.preferred_language}, respond in the same language.

IMPORTANT: Output ONLY the interviewer's next message. Do not include labels like "Interviewer:" or role markers. Just speak naturally as the interviewer.`;
  };

  const askFirstQuestion = async () => {
    setLoading(true);
    const firstQ = await base44.integrations.Core.InvokeLLM({
      prompt: `${buildSystemPrompt()}

Start the interview now. Greet the candidate warmly by name, put them at ease briefly, then ask your FIRST question. Make it an ice-breaker about their background and experience in ${candidate.skill_trade || "their field"}.`
    });
    setMessages([{ role: "interviewer", content: firstQ }]);
    setQuestionCount(1);
    setLoading(false);
  };

  const sendResponse = async () => {
    if (!input.trim() || loading) return;

    const userMsg = input.trim();
    speech.stopListening();
    speech.resetTranscript();
    setInput("");
    setFullTranscript(prev => [...prev, { role: "candidate", text: userMsg }]);

    const updatedMessages = [...messages, { role: "candidate", content: userMsg }];
    setMessages(updatedMessages);

    const conversationHistory = updatedMessages
      .map(m => `${m.role === "interviewer" ? "Interviewer" : "Candidate"}: ${m.content}`)
      .join("\n\n");

    const isLastRound = questionCount >= MAX_QUESTIONS;

    setLoading(true);

    if (isLastRound) {
      // Final evaluation
      const result = await base44.integrations.Core.InvokeLLM({
        prompt: `${buildSystemPrompt()}

CONVERSATION SO FAR:
${conversationHistory}

The interview is now COMPLETE. Provide your FINAL closing message to the candidate — thank them, tell them you'll share results shortly, and end on a professional note. Keep it to 2-3 sentences.`,
      });

      setMessages(prev => [...prev, { role: "interviewer", content: result }]);
      setFullTranscript(prev => [...prev, { role: "interviewer", text: result }]);

      // Now get the structured assessment
      const assessment = await base44.integrations.Core.InvokeLLM({
        prompt: `You are an expert workforce assessment AI. Analyze this complete interview transcript and provide a detailed assessment.

CANDIDATE: ${candidate.full_name}
TRADE: ${candidate.skill_trade || candidate.skill_category}
SKILL CATEGORY: ${candidate.skill_category}

FULL TRANSCRIPT:
${conversationHistory}

Provide brutally honest scoring and feedback. Do not inflate scores. Be specific about strengths and weaknesses.`,
        response_json_schema: {
          type: "object",
          properties: {
            relevance_score: { type: "number", description: "0-10: How relevant answers are to the trade" },
            communication_score: { type: "number", description: "0-10: Clarity, coherence, articulation" },
            skill_confidence_score: { type: "number", description: "0-10: Demonstrated skill knowledge and confidence" },
            overall_score: { type: "number", description: "0-10: Composite score" },
            fitment_category: { type: "string", description: "job_ready | requires_training | requires_verification | low_confidence | suspected_fraud" },
            response_feedback: { type: "array", items: { type: "string" }, description: "Feedback per major topic discussed" },
            ai_summary: { type: "string", description: "2-3 sentence professional summary" },
            integrity_flags: { type: "array", items: { type: "string" }, description: "Any integrity concerns" },
            brutally_honest_feedback: {
              type: "object",
              properties: {
                communication: { type: "string", description: "Honest feedback on communication skills" },
                technical_depth: { type: "string", description: "Honest feedback on technical/trade knowledge" },
                confidence: { type: "string", description: "Honest feedback on confidence level" },
                weak_areas: { type: "string", description: "Key areas that need improvement" },
                improvement_suggestions: { type: "string", description: "Specific actionable suggestions to improve" }
              }
            }
          }
        }
      });

      // Collect all responses from candidate
      const candidateResponses = updatedMessages
        .filter(m => m.role === "candidate")
        .map(m => m.content);

      setLoading(false);

      // Build full transcript string
      const transcriptStr = [...fullTranscript, { role: "interviewer", text: result }]
        .map(t => `${t.role === "interviewer" ? "Interviewer" : "Candidate"}: ${t.text}`)
        .join("\n\n");

      onComplete(assessment, candidateResponses, transcriptStr);
    } else {
      // Generate next question
      const nextQ = await base44.integrations.Core.InvokeLLM({
        prompt: `${buildSystemPrompt()}

CONVERSATION SO FAR:
${conversationHistory}

This is question round ${questionCount + 1} of ${MAX_QUESTIONS}. 

Based on the candidate's last answer, decide:
- If the answer was vague/weak: challenge it, ask them to elaborate or give a specific example.
- If the answer was strong: increase difficulty, go deeper or shift to a new topic.
- Mix in behavioral ("Tell me about a time..."), technical ("How would you handle..."), and situational questions.

Ask your NEXT question. Be natural and conversational — reference what they just said before asking.`
      });

      setMessages(prev => [...prev, { role: "interviewer", content: nextQ }]);
      setFullTranscript(prev => [...prev, { role: "interviewer", text: nextQ }]);
      setQuestionCount(q => q + 1);
      setLoading(false);
    }

    setTimeout(() => inputRef.current?.focus(), 100);
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendResponse();
    }
  };

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center justify-between px-5 py-3 bg-card border-b border-border">
        <div className="flex items-center gap-2">
          <MessageCircle className="w-4 h-4 text-primary" />
          <span className="text-sm font-medium text-foreground">Live Interview</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="h-2 w-2 rounded-full bg-green-500 animate-pulse" />
          <span className="text-xs text-muted-foreground">
            {questionCount}/{MAX_QUESTIONS} rounds
          </span>
        </div>
      </div>

      {/* Messages */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
        <AnimatePresence>
          {messages.map((msg, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className={`flex ${msg.role === "candidate" ? "justify-end" : "justify-start"}`}
            >
              <div className={`max-w-[85%] rounded-2xl px-4 py-3 ${
                msg.role === "candidate"
                  ? "bg-primary text-primary-foreground rounded-br-md"
                  : "bg-muted text-foreground rounded-bl-md"
              }`}>
                <div className="text-xs font-medium mb-1 opacity-70">
                  {msg.role === "candidate" ? "You" : "Interviewer"}
                </div>
                <p className="text-sm leading-relaxed whitespace-pre-wrap">{msg.content}</p>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>

        {loading && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex justify-start">
            <div className="bg-muted rounded-2xl rounded-bl-md px-4 py-3">
              <div className="flex items-center gap-2 text-muted-foreground text-sm">
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Interviewer is thinking...</span>
              </div>
            </div>
          </motion.div>
        )}
      </div>

      {/* Input */}
      <div className="px-5 py-4 bg-card border-t border-border">
        {/* Speech indicator */}
        {speech.isListening && (
          <div className="flex items-center gap-2 mb-3 px-3 py-2 rounded-xl bg-red-50 border border-red-200">
            <Volume2 className="w-4 h-4 text-red-500 animate-pulse" />
            <span className="text-xs text-red-600 font-medium">Listening — speak naturally, text will appear below</span>
            {speech.interimText && (
              <span className="text-xs text-red-400 italic ml-auto truncate max-w-[40%]">{speech.interimText}</span>
            )}
          </div>
        )}
        <div className="flex items-end gap-3">
          <textarea
            ref={inputRef}
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            rows={2}
            placeholder="Type your answer... (Enter to send, Shift+Enter for new line)"
            disabled={loading}
            className="flex-1 px-4 py-3 rounded-xl border border-input bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-ring resize-none transition-all disabled:opacity-50"
          />
          {speech.supported && (
            <button
              onClick={() => speech.isListening ? speech.stopListening() : speech.startListening()}
              disabled={loading}
              className={`p-3 rounded-xl transition-all shrink-0 ${
                speech.isListening
                  ? "bg-red-500 text-white hover:bg-red-600 animate-pulse"
                  : "bg-muted text-foreground hover:bg-muted/80"
              } disabled:opacity-50`}
              title={speech.isListening ? "Stop listening" : "Start voice input"}
            >
              {speech.isListening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
            </button>
          )}
          <button
            onClick={sendResponse}
            disabled={!input.trim() || loading}
            className="p-3 rounded-xl bg-primary text-primary-foreground hover:bg-primary/90 transition-all disabled:opacity-50 shrink-0"
          >
            <Send className="w-5 h-5" />
          </button>
        </div>
        <p className="text-xs text-muted-foreground mt-2">
          Round {Math.min(questionCount, MAX_QUESTIONS)} of {MAX_QUESTIONS} • {speech.supported ? "🎤 Tap mic to speak or type" : "Type your answer"} • {candidate?.preferred_language}
        </p>
      </div>
    </div>
  );
}