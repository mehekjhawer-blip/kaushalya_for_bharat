import { useState, useEffect, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { motion } from "framer-motion";
import { CheckCircle, Loader2 } from "lucide-react";
import MediaPreview from "../Components/MediaPreview";
import InterviewChat from "../Components/InterviewChat";
import InterviewFeedback from "../Components/InterviewFeedback";

export default function Interview() {
  const { candidateId } = useParams();
  const navigate = useNavigate();
  const [candidate, setCandidate] = useState(null);
  const [interview, setInterview] = useState(null);
  const [phase, setPhase] = useState("loading");
  const [assessment, setAssessment] = useState(null);
  const [mediaReady, setMediaReady] = useState(false);
  const mediaRecorderRef = useRef(null);
  const recordedChunksRef = useRef([]);

  useEffect(() => {
    base44.entities.Candidate.get(candidateId).then(c => {
      setCandidate(c);
      setPhase("intro");
    });
  }, [candidateId]);

  const startRecording = (stream) => {
    if (!stream) return;
    recordedChunksRef.current = [];
    const mimeType = MediaRecorder.isTypeSupported("video/webm;codecs=vp9")
      ? "video/webm;codecs=vp9"
      : "video/webm";
    const recorder = new MediaRecorder(stream, { mimeType });
    recorder.ondataavailable = (e) => {
      if (e.data.size > 0) recordedChunksRef.current.push(e.data);
    };
    recorder.start(1000);
    mediaRecorderRef.current = recorder;
  };

  const stopRecordingAndUpload = () => {
    return new Promise((resolve) => {
      const recorder = mediaRecorderRef.current;
      if (!recorder || recorder.state === "inactive") return resolve(null);
      recorder.onstop = async () => {
        const blob = new Blob(recordedChunksRef.current, { type: "video/webm" });
        const file = new File([blob], `interview_${Date.now()}.webm`, { type: "video/webm" });
        const { file_url } = await base44.integrations.Core.UploadFile({ file });
        resolve(file_url);
      };
      recorder.stop();
    });
  };

  const startInterview = async () => {
    const lang = candidate?.preferred_language || "english";
    const iv = await base44.entities.Interview.create({
      candidate_id: candidateId,
      candidate_name: candidate?.full_name,
      language: lang,
      skill_category: candidate?.skill_category,
      questions: [],
      responses: [],
      status: "in_progress"
    });
    setInterview(iv);
    setPhase("interview");
  };

  const handleInterviewComplete = async (result, candidateResponses, transcriptStr) => {
    setAssessment(result);
    setPhase("submitting");
    const videoUrl = await stopRecordingAndUpload();

    const existing = await base44.entities.Candidate.filter({ phone: candidate.phone });
    const isDuplicate = existing.filter(c => c.id !== candidateId).length > 0;

    await base44.entities.Interview.update(interview.id, {
      responses: candidateResponses,
      transcript: transcriptStr || "",
      video_url: videoUrl || "",
      response_feedback: result.response_feedback || [],
      relevance_score: result.relevance_score,
      communication_score: result.communication_score,
      skill_confidence_score: result.skill_confidence_score,
      overall_score: result.overall_score,
      fitment_category: result.fitment_category,
      ai_summary: result.ai_summary,
      integrity_flags: result.integrity_flags || [],
      duplicate_detected: isDuplicate,
      status: result.integrity_flags?.length > 2 ? "flagged" : "completed"
    });

    await base44.entities.Candidate.update(candidateId, {
      status: "assessed",
      fitment_category: result.fitment_category,
      overall_score: result.overall_score,
      ai_summary: result.ai_summary,
      interview_id: interview.id,
      duplicate_flag: isDuplicate
    });

    if (isDuplicate) {
      await base44.entities.IntegrityFlag.create({
        candidate_id: candidateId,
        candidate_name: candidate.full_name,
        interview_id: interview.id,
        flag_type: "duplicate_phone",
        severity: "high",
        details: `Duplicate phone number detected: ${candidate.phone}`,
        status: "open"
      });
    }

    if (result.integrity_flags?.length > 0) {
      await base44.entities.IntegrityFlag.create({
        candidate_id: candidateId,
        candidate_name: candidate.full_name,
        interview_id: interview.id,
        flag_type: "low_quality_responses",
        severity: result.overall_score < 3 ? "high" : "medium",
        details: result.integrity_flags.join("; "),
        status: "open"
      });
    }

    setPhase("done");
  };

  if (phase === "loading") {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (phase === "intro") {
    return (
      <div className="min-h-screen bg-gradient-to-br from-primary to-navy flex items-center justify-center px-6 font-inter">
        <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
          className="max-w-md w-full bg-white rounded-3xl p-8 shadow-2xl text-center">
          <div className="w-16 h-16 rounded-2xl bg-primary flex items-center justify-center mx-auto mb-6">
            <span className="text-white font-bold text-2xl">K</span>
          </div>
          <h1 className="text-2xl font-bold text-foreground mb-2">Welcome, {candidate?.full_name}</h1>
          <p className="text-muted-foreground mb-6 text-sm">
            You'll have a <strong>live AI-powered interview</strong> about your skills in <strong>{candidate?.skill_trade || candidate?.skill_category?.replace("_", " ")}</strong>.<br />
            The interviewer adapts to your answers in real-time.
          </p>
          <div className="space-y-3 text-left mb-6">
            {[
              "Answer naturally — the AI adjusts to your level",
              "Be specific and give real examples",
              "You'll be challenged — that's normal",
              "~7 rounds of adaptive questions",
              "Brutally honest feedback at the end"
            ].map((t, i) => (
              <div key={i} className="flex items-center gap-3 text-sm text-foreground">
                <CheckCircle className="w-4 h-4 text-green-500 shrink-0" />
                {t}
              </div>
            ))}
          </div>
          <div className="mb-6 rounded-2xl overflow-hidden">
            <MediaPreview onStreamReady={setMediaReady} onStream={() => {}} />
          </div>
          <button onClick={startInterview}
            className="w-full py-4 rounded-2xl bg-primary text-white font-semibold text-lg hover:bg-primary/90 transition-all">
            Start Interview →
          </button>
        </motion.div>
      </div>
    );
  }

  if (phase === "interview") {
    return (
      <div className="min-h-screen bg-background flex flex-col font-inter">
        <div className="flex-1 flex flex-col lg:flex-row">
          {/* Camera sidebar */}
          <div className="lg:w-80 shrink-0 p-4 border-b lg:border-b-0 lg:border-r border-border">
            <MediaPreview onStreamReady={setMediaReady} onStream={startRecording} />
            <div className="mt-3 text-center">
              <p className="text-xs text-muted-foreground">Camera preview — your face is visible to the AI assessor</p>
            </div>
          </div>

          {/* Chat */}
          <div className="flex-1 flex flex-col min-h-0">
            <InterviewChat
              candidate={candidate}
              interview={interview}
              onComplete={handleInterviewComplete}
            />
          </div>
        </div>
      </div>
    );
  }

  if (phase === "submitting") {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center flex-col gap-4 font-inter">
        <Loader2 className="w-12 h-12 animate-spin text-primary" />
        <p className="text-foreground font-medium text-lg">Saving your assessment...</p>
        <p className="text-muted-foreground text-sm">Generating detailed feedback</p>
      </div>
    );
  }

  if (phase === "done") {
    return <InterviewFeedback assessment={assessment} />;
  }

  return null;
}