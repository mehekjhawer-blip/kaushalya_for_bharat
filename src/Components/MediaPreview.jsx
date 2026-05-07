import { useState, useEffect, useRef } from "react";
import { Video, VideoOff, Mic, MicOff, AlertCircle, RefreshCw } from "lucide-react";

export default function MediaPreview({ onStreamReady, onStream }) {
  const videoRef = useRef(null);
  const [stream, setStream] = useState(null);
  const [micOn, setMicOn] = useState(true);
  const [camOn, setCamOn] = useState(true);
  const [error, setError] = useState(null);

  const startMedia = async () => {
    setError(null);
    try {
      const s = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
      setStream(s);
      if (videoRef.current) videoRef.current.srcObject = s;
      onStreamReady?.(true);
      onStream?.(s);
    } catch (err) {
      const msg = err.name === "NotAllowedError"
        ? "Camera/microphone access denied. Please allow access in your browser settings."
        : err.name === "NotFoundError"
        ? "No camera or microphone found. Please connect a device."
        : "Could not access camera/microphone. Please check your device.";
      setError(msg);
      onStreamReady?.(false);
    }
  };

  useEffect(() => {
    startMedia();
    return () => {
      if (stream) stream.getTracks().forEach(t => t.stop());
    };
  }, []);

  const toggleMic = () => {
    if (stream) {
      stream.getAudioTracks().forEach(t => { t.enabled = !t.enabled; });
      setMicOn(m => !m);
    }
  };

  const toggleCam = () => {
    if (stream) {
      stream.getVideoTracks().forEach(t => { t.enabled = !t.enabled; });
      setCamOn(c => !c);
    }
  };

  return (
    <div className="relative rounded-2xl overflow-hidden bg-gray-900 aspect-video">
      {error ? (
        <div className="w-full h-full flex flex-col items-center justify-center gap-3 p-6 text-center">
          <AlertCircle className="w-10 h-10 text-red-400" />
          <p className="text-white/70 text-sm">{error}</p>
          <button onClick={startMedia}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white/10 text-white text-sm hover:bg-white/20 transition-all">
            <RefreshCw className="w-4 h-4" /> Retry
          </button>
        </div>
      ) : camOn ? (
        <video ref={videoRef} autoPlay muted playsInline className="w-full h-full object-cover" />
      ) : (
        <div className="w-full h-full flex items-center justify-center text-white/40">
          <VideoOff className="w-12 h-12" />
        </div>
      )}

      {!error && (
        <div className="absolute bottom-4 right-4 flex gap-2">
          <button onClick={toggleMic}
            className={`p-2.5 rounded-xl ${micOn ? "bg-white/20" : "bg-red-500"} backdrop-blur text-white transition-all`}>
            {micOn ? <Mic className="w-4 h-4" /> : <MicOff className="w-4 h-4" />}
          </button>
          <button onClick={toggleCam}
            className={`p-2.5 rounded-xl ${camOn ? "bg-white/20" : "bg-red-500"} backdrop-blur text-white transition-all`}>
            {camOn ? <Video className="w-4 h-4" /> : <VideoOff className="w-4 h-4" />}
          </button>
        </div>
      )}

      {!error && stream && (
        <div className="absolute top-4 left-4 px-3 py-1.5 rounded-full bg-red-500 text-white text-xs font-medium flex items-center gap-1.5">
          <span className="w-2 h-2 bg-white rounded-full animate-pulse" /> LIVE
        </div>
      )}
    </div>
  );
}