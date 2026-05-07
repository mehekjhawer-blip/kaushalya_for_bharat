import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { ArrowLeft, User, Phone, MapPin, Star, ShieldAlert, CheckCircle, AlertTriangle, Loader2, FileText, Search, Video } from "lucide-react";
import { motion } from "framer-motion";
import TranscriptSection from "../Components/TranscriptSection";

const fitConfig = {
  job_ready: { label: "Job Ready", color: "bg-green-100 text-green-800 border-green-200", emoji: "✅" },
  requires_training: { label: "Requires Training", color: "bg-blue-100 text-blue-800 border-blue-200", emoji: "📚" },
  requires_verification: { label: "Requires Verification", color: "bg-yellow-100 text-yellow-800 border-yellow-200", emoji: "🔍" },
  low_confidence: { label: "Low Confidence", color: "bg-orange-100 text-orange-800 border-orange-200", emoji: "⚠️" },
  suspected_fraud: { label: "Suspected Fraud", color: "bg-red-100 text-red-800 border-red-200", emoji: "🚩" }
};

export default function CandidateDetail() {
  const { candidateId } = useParams();
  const [candidate, setCandidate] = useState(null);
  const [interview, setInterview] = useState(null);
  const [intFlags, setIntFlags] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      const c = await base44.entities.Candidate.get(candidateId);
      setCandidate(c);
      if (c.interview_id) {
        const iv = await base44.entities.Interview.get(c.interview_id);
        setInterview(iv);
      }
      const flags = await base44.entities.IntegrityFlag.filter({ candidate_id: candidateId });
      setIntFlags(flags);
      setLoading(false);
    };
    load();
  }, [candidateId]);

  if (loading) return (
    <div className="min-h-screen bg-background flex items-center justify-center">
      <Loader2 className="w-8 h-8 animate-spin text-primary" />
    </div>
  );

  const fit = fitConfig[candidate?.fitment_category];
  const questions = interview?.questions || [];
  const responses = interview?.responses || [];

  const ScoreBar = ({ label, score }) => (
    <div>
      <div className="flex justify-between mb-1">
        <span className="text-sm text-foreground">{label}</span>
        <span className="text-sm font-semibold text-foreground">{score?.toFixed(1)}/10</span>
      </div>
      <div className="w-full h-2 bg-muted rounded-full">
        <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${(score / 10) * 100}%` }} />
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-background font-inter">
      <header className="bg-card border-b border-border px-6 py-4 sticky top-0 z-20">
        <div className="max-w-4xl mx-auto flex items-center gap-4">
          <Link to="/admin" className="p-2 rounded-xl hover:bg-muted transition-colors">
            <ArrowLeft className="w-5 h-5 text-foreground" />
          </Link>
          <div>
            <div className="font-bold text-foreground">{candidate?.full_name}</div>
            <div className="text-xs text-muted-foreground">Candidate Detail</div>
          </div>
          {fit && (
            <span className={`ml-auto px-3 py-1.5 rounded-full text-xs font-semibold border ${fit.color}`}>
              {fit.emoji} {fit.label}
            </span>
          )}
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-6 py-8 space-y-6">
        {/* Profile */}
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }}
          className="bg-card border border-border rounded-2xl p-6">
          <div className="flex items-start gap-5">
            <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center shrink-0">
              <User className="w-8 h-8 text-primary" />
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4 flex-1">
              <div>
                <div className="text-xs text-muted-foreground mb-1">Full Name</div>
                <div className="font-semibold text-foreground">{candidate?.full_name}</div>
              </div>
              <div>
                <div className="text-xs text-muted-foreground mb-1">Phone</div>
                <div className="font-semibold text-foreground">{candidate?.phone}</div>
              </div>
              <div>
                <div className="text-xs text-muted-foreground mb-1">District</div>
                <div className="font-semibold text-foreground">{candidate?.district}</div>
              </div>
              <div>
                <div className="text-xs text-muted-foreground mb-1">Trade</div>
                <div className="font-semibold text-foreground">{candidate?.skill_trade}</div>
              </div>
              <div>
                <div className="text-xs text-muted-foreground mb-1">Language</div>
                <div className="font-semibold text-foreground capitalize">{candidate?.preferred_language}</div>
              </div>
              <div>
                <div className="text-xs text-muted-foreground mb-1">Skill Category</div>
                <div className="font-semibold text-foreground capitalize">{candidate?.skill_category?.replace("_", " ")}</div>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Scores */}
        {interview && (
          <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
            className="bg-card border border-border rounded-2xl p-6">
            <h2 className="font-bold text-foreground mb-5 flex items-center gap-2">
              <Star className="w-5 h-5 text-saffron" /> Assessment Scores
            </h2>
            <div className="space-y-4">
              <ScoreBar label="Relevance" score={interview.relevance_score} />
              <ScoreBar label="Communication" score={interview.communication_score} />
              <ScoreBar label="Skill Confidence" score={interview.skill_confidence_score} />
              <div className="pt-3 border-t border-border">
                <ScoreBar label="Overall Score" score={interview.overall_score} />
              </div>
            </div>
            {interview.ai_summary && (
              <div className="mt-5 p-4 rounded-xl bg-muted">
                <div className="text-xs font-medium text-muted-foreground mb-2">AI Summary</div>
                <p className="text-sm text-foreground leading-relaxed">{interview.ai_summary}</p>
              </div>
            )}
          </motion.div>
        )}

        {/* Integrity */}
        {(intFlags.length > 0 || candidate?.duplicate_flag) && (
          <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
            className="bg-red-50 border border-red-200 rounded-2xl p-6">
            <h2 className="font-bold text-red-800 mb-4 flex items-center gap-2">
              <ShieldAlert className="w-5 h-5" /> Integrity Flags
            </h2>
            {candidate?.duplicate_flag && (
              <div className="flex items-center gap-3 p-3 rounded-xl bg-red-100 text-red-800 text-sm mb-3">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                Duplicate phone number detected — possible repeated attempt
              </div>
            )}
            {intFlags.map((f, i) => (
              <div key={i} className="flex items-start gap-3 p-3 rounded-xl bg-red-100 text-red-800 text-sm mb-2">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                <div>
                  <div className="font-medium capitalize">{f.flag_type?.replace(/_/g, " ")} — {f.severity} severity</div>
                  <div className="text-red-700 mt-0.5">{f.details}</div>
                </div>
              </div>
            ))}
          </motion.div>
        )}

        {/* Video Recording */}
        {interview?.video_url && (
          <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.22 }}
            className="bg-card border border-border rounded-2xl p-6">
            <h2 className="font-bold text-foreground mb-4 flex items-center gap-2">
              <Video className="w-5 h-5 text-primary" /> Interview Recording
            </h2>
            <video
              src={interview.video_url}
              controls
              playsInline
              className="w-full rounded-xl bg-black"
              style={{ maxHeight: "400px" }}
            />
            <p className="text-xs text-muted-foreground mt-2">For audit purposes only. Confidential.</p>
          </motion.div>
        )}

        {/* Full Transcript */}
        {interview?.transcript && (
          <TranscriptSection transcript={interview.transcript} />
        )}

        {/* Q&A */}
        {questions.length > 0 && (
          <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
            className="bg-card border border-border rounded-2xl p-6">
            <h2 className="font-bold text-foreground mb-5">Interview Transcript</h2>
            <div className="space-y-5">
              {questions.map((q, i) => (
                <div key={i} className="border-b border-border pb-4 last:border-0 last:pb-0">
                  <div className="text-xs font-semibold text-muted-foreground mb-1">Q{i + 1}</div>
                  <p className="text-sm font-medium text-foreground mb-2">{q}</p>
                  <div className="p-3 rounded-xl bg-muted">
                    <p className="text-sm text-foreground">{responses[i] || "(no response)"}</p>
                  </div>
                  {interview?.response_feedback?.[i] && (
                    <p className="text-xs text-muted-foreground mt-2 flex items-center gap-1">
                      <CheckCircle className="w-3 h-3 text-green-500" /> {interview.response_feedback[i]}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </main>
    </div>
  );
}