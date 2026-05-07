import { motion } from "framer-motion";
import { CheckCircle, TrendingUp, MessageSquare, Brain, Shield, AlertTriangle, Star } from "lucide-react";

const fitColors = {
  job_ready: "bg-green-100 text-green-800",
  requires_training: "bg-blue-100 text-blue-800",
  requires_verification: "bg-yellow-100 text-yellow-800",
  low_confidence: "bg-orange-100 text-orange-800",
  suspected_fraud: "bg-red-100 text-red-800"
};
const fitLabels = {
  job_ready: "✅ Job Ready",
  requires_training: "📚 Requires Training",
  requires_verification: "🔍 Requires Verification",
  low_confidence: "⚠️ Low Confidence",
  suspected_fraud: "🚩 Suspected Fraud"
};

function ScoreRing({ score, label, color }) {
  const pct = (score / 10) * 100;
  return (
    <div className="text-center">
      <div className="relative w-20 h-20 mx-auto mb-2">
        <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
          <path d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
            fill="none" stroke="hsl(var(--muted))" strokeWidth="3" />
          <path d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
            fill="none" stroke={color} strokeWidth="3" strokeDasharray={`${pct}, 100`} strokeLinecap="round" />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-lg font-bold text-foreground">{score?.toFixed(1)}</span>
        </div>
      </div>
      <span className="text-xs text-muted-foreground">{label}</span>
    </div>
  );
}

export default function InterviewFeedback({ assessment }) {
  const feedback = assessment?.brutally_honest_feedback;

  return (
    <div className="min-h-screen bg-background flex flex-col items-center px-6 py-10 font-inter">
      <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
        className="max-w-lg w-full space-y-6">

        {/* Header */}
        <div className="bg-card border border-border rounded-3xl p-8 text-center">
          <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-4">
            <CheckCircle className="w-9 h-9 text-green-600" />
          </div>
          <h2 className="text-2xl font-bold text-foreground mb-2">Interview Complete!</h2>
          <p className="text-muted-foreground text-sm mb-4">Your adaptive AI interview has been assessed.</p>
          <div className={`inline-block px-4 py-2 rounded-full text-sm font-semibold ${fitColors[assessment?.fitment_category] || "bg-muted text-muted-foreground"}`}>
            {fitLabels[assessment?.fitment_category] || assessment?.fitment_category}
          </div>
        </div>

        {/* Score Rings */}
        <div className="bg-card border border-border rounded-3xl p-6">
          <h3 className="font-semibold text-foreground mb-5 flex items-center gap-2">
            <Star className="w-4 h-4 text-saffron" /> Scores
          </h3>
          <div className="grid grid-cols-4 gap-2">
            <ScoreRing score={assessment?.relevance_score} label="Relevance" color="hsl(220, 60%, 40%)" />
            <ScoreRing score={assessment?.communication_score} label="Communication" color="hsl(38, 92%, 50%)" />
            <ScoreRing score={assessment?.skill_confidence_score} label="Skill" color="hsl(142, 71%, 45%)" />
            <ScoreRing score={assessment?.overall_score} label="Overall" color="hsl(280, 65%, 60%)" />
          </div>
        </div>

        {/* AI Summary */}
        {assessment?.ai_summary && (
          <div className="bg-card border border-border rounded-3xl p-6">
            <h3 className="font-semibold text-foreground mb-3 flex items-center gap-2">
              <Brain className="w-4 h-4 text-primary" /> AI Summary
            </h3>
            <p className="text-sm text-muted-foreground leading-relaxed">{assessment.ai_summary}</p>
          </div>
        )}

        {/* Brutally Honest Feedback */}
        {feedback && (
          <div className="bg-card border border-red-200 rounded-3xl p-6">
            <h3 className="font-semibold text-red-800 mb-4 flex items-center gap-2">
              <Shield className="w-4 h-4" /> Brutally Honest Feedback
            </h3>
            <div className="space-y-4">
              {[
                { icon: MessageSquare, label: "Communication", text: feedback.communication, color: "text-blue-600" },
                { icon: Brain, label: "Technical Depth", text: feedback.technical_depth, color: "text-purple-600" },
                { icon: TrendingUp, label: "Confidence", text: feedback.confidence, color: "text-green-600" },
                { icon: AlertTriangle, label: "Weak Areas", text: feedback.weak_areas, color: "text-orange-600" },
              ].map((item, i) => (
                <div key={i} className="p-4 rounded-xl bg-muted/50">
                  <div className="flex items-center gap-2 mb-1.5">
                    <item.icon className={`w-4 h-4 ${item.color}`} />
                    <span className="text-sm font-semibold text-foreground">{item.label}</span>
                  </div>
                  <p className="text-sm text-muted-foreground leading-relaxed">{item.text}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Improvement Suggestions */}
        {feedback?.improvement_suggestions && (
          <div className="bg-gradient-to-br from-primary/5 to-primary/10 border border-primary/20 rounded-3xl p-6">
            <h3 className="font-semibold text-foreground mb-3 flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-primary" /> How to Improve
            </h3>
            <p className="text-sm text-foreground leading-relaxed">{feedback.improvement_suggestions}</p>
          </div>
        )}

        <p className="text-xs text-muted-foreground text-center pb-4">
          Your assessment has been recorded. You will be contacted by the concerned authority.
        </p>
      </motion.div>
    </div>
  );
}