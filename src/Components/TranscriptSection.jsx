import { useState } from "react";
import { FileText, Search, ChevronDown, ChevronUp } from "lucide-react";
import { motion } from "framer-motion";

export default function TranscriptSection({ transcript }) {
  const [searchQuery, setSearchQuery] = useState("");
  const [expanded, setExpanded] = useState(false);

  if (!transcript) return null;

  const lines = transcript.split("\n\n").filter(Boolean);
  const filtered = searchQuery
    ? lines.filter(line => line.toLowerCase().includes(searchQuery.toLowerCase()))
    : lines;

  const highlightMatch = (text) => {
    if (!searchQuery) return text;
    const regex = new RegExp(`(${searchQuery.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")})`, "gi");
    return text.split(regex).map((part, i) =>
      regex.test(part) ? (
        <mark key={i} className="bg-yellow-200 text-yellow-900 rounded px-0.5">{part}</mark>
      ) : part
    );
  };

  const displayLines = expanded ? filtered : filtered.slice(0, 6);

  return (
    <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}
      className="bg-card border border-border rounded-2xl p-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="font-bold text-foreground flex items-center gap-2">
          <FileText className="w-5 h-5 text-primary" /> Full Transcript
        </h2>
        <span className="text-xs text-muted-foreground">{lines.length} exchanges</span>
      </div>

      {/* Search */}
      <div className="relative mb-4">
        <Search className="w-4 h-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={searchQuery}
          onChange={e => setSearchQuery(e.target.value)}
          placeholder="Search transcript..."
          className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-input bg-background text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
        />
        {searchQuery && (
          <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">
            {filtered.length} result{filtered.length !== 1 ? "s" : ""}
          </span>
        )}
      </div>

      {/* Transcript lines */}
      <div className="space-y-3">
        {displayLines.map((line, i) => {
          const isInterviewer = line.startsWith("Interviewer:");
          const content = line.replace(/^(Interviewer|Candidate):\s*/, "");
          return (
            <div key={i} className={`p-3 rounded-xl text-sm ${
              isInterviewer
                ? "bg-primary/5 border border-primary/10"
                : "bg-muted"
            }`}>
              <span className={`text-xs font-semibold block mb-1 ${
                isInterviewer ? "text-primary" : "text-saffron"
              }`}>
                {isInterviewer ? "🎙️ Interviewer" : "🗣️ Candidate"}
              </span>
              <p className="text-foreground leading-relaxed">{highlightMatch(content)}</p>
            </div>
          );
        })}
      </div>

      {filtered.length > 6 && (
        <button
          onClick={() => setExpanded(e => !e)}
          className="mt-4 flex items-center gap-1.5 text-sm text-primary font-medium hover:text-primary/80 transition-colors mx-auto"
        >
          {expanded ? <><ChevronUp className="w-4 h-4" /> Show less</> : <><ChevronDown className="w-4 h-4" /> Show all {filtered.length} exchanges</>}
        </button>
      )}

      {searchQuery && filtered.length === 0 && (
        <p className="text-center text-sm text-muted-foreground py-4">No matches found for "{searchQuery}"</p>
      )}
    </motion.div>
  );
}