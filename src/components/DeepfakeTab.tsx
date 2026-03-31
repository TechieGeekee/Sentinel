/**
 * DeepfakeTab Component
 * Full integration of MediaVerifier from /image video deep fake checker/
 * Calls Gemini directly via browser JS SDK for high-accuracy detection.
 * Supports images, video, and audio files with full drag-and-drop.
 */

import { useState, useRef } from 'react';
import {
  Camera, Upload, RefreshCw, Eye, AlertTriangle, ShieldCheck,
  FileImage, FileVideo, FileAudio, X,
} from 'lucide-react';
import Markdown from 'react-markdown';
import { cn } from '@/lib/utils';
import { verifyMedia } from '@/services/deepfakeService';

interface DeepfakeTabProps {
  onReport?: (severity: 'low' | 'medium' | 'high' | 'critical', message: string) => void;
}

export function DeepfakeTab({ onReport }: DeepfakeTabProps = {}) {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [isVerifying, setIsVerifying] = useState(false);
  const [report, setReport] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [authenticityScore, setAuthenticityScore] = useState<number | null>(null);
  const [isDragOver, setIsDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // ── File loading ───────────────────────────────────────────────────────────

  const loadFile = (selected: File) => {
    setFile(selected);
    setReport(null);
    setError(null);
    setAuthenticityScore(null);
    const reader = new FileReader();
    reader.onloadend = () => setPreview(reader.result as string);
    reader.readAsDataURL(selected);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0];
    if (selected) loadFile(selected);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragOver(false);
    const dropped = e.dataTransfer.files?.[0];
    if (dropped) loadFile(dropped);
  };

  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation();
    setFile(null);
    setPreview(null);
    setReport(null);
    setError(null);
    setAuthenticityScore(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  // ── Gemini verification ────────────────────────────────────────────────────

  const handleVerify = async () => {
    if (!preview || !file) return;
    setIsVerifying(true);
    setReport(null);
    setError(null);
    setAuthenticityScore(null);

    try {
      const result = await verifyMedia(preview, file.type);
      setReport(result);

      // Parse authenticity score from the Markdown report
      const scoreMatch = result.match(/\*\*Authenticity Score:\s*(\d+)%\*\*/);
      if (scoreMatch) {
        const score = parseInt(scoreMatch[1], 10);
        setAuthenticityScore(score);

        // Bubble event to threat monitor if callback provided
        if (onReport) {
          const isSuspicious =
            score < 40 ||
            result.toLowerCase().includes('suspicious') ||
            result.toLowerCase().includes('manipulated');
          if (isSuspicious) {
            onReport('high', `Deepfake Alert: Suspicious media detected — ${file.name}`);
          } else {
            onReport('low', `Media Verified: ${file.name} appears authentic (Score: ${score}%)`);
          }
        }
      }
    } catch (err: unknown) {
      console.error(err);
      setError('Analysis failed. Please check your Gemini API key or network connection.');
      onReport?.('medium', `Media analysis failed for: ${file.name}`);
    } finally {
      setIsVerifying(false);
    }
  };

  // ── Score helpers ──────────────────────────────────────────────────────────

  const getScoreColor = (score: number) => {
    if (score >= 75) return 'text-green-400';
    if (score >= 40) return 'text-yellow-400';
    return 'text-red-500';
  };

  const getScoreTier = (score: number) => {
    if (score >= 75)
      return { label: 'Likely Authentic', icon: ShieldCheck, color: 'text-green-400 bg-green-400/10 border-green-400/30' };
    if (score >= 40)
      return { label: 'Possibly Manipulated', icon: AlertTriangle, color: 'text-yellow-400 bg-yellow-400/10 border-yellow-400/30' };
    return { label: 'AI Generated / Deepfake', icon: AlertTriangle, color: 'text-red-500 bg-red-500/10 border-red-500/30' };
  };

  // ── File icon helper ───────────────────────────────────────────────────────

  const FileIcon = () => {
    if (file?.type.startsWith('video/')) return <FileVideo className="w-12 h-12 text-primary" />;
    if (file?.type.startsWith('audio/')) return <FileAudio className="w-12 h-12 text-primary" />;
    return <FileImage className="w-12 h-12 text-primary" />;
  };

  const fileSizeMB = file ? (file.size / (1024 * 1024)).toFixed(2) : '0';

  // ── Render ─────────────────────────────────────────────────────────────────

  return (
    <div className="space-y-6 animate-fade-in">

      {/* Header */}
      <div>
        <h2 className="text-xl font-bold font-display text-foreground flex items-center gap-2">
          <Eye className="w-5 h-5 text-primary" /> Deepfake Authentication
        </h2>
        <p className="text-sm text-muted-foreground mt-1">
          Multimodal AI forensic analysis — Gemini directly examines images, video, and audio
          for GAN signatures, deepfake artifacts, and manipulation signals.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        {/* ── LEFT: Upload Panel ── */}
        <div className="space-y-4">

          {/* Drop Zone */}
          <div
            onClick={() => fileInputRef.current?.click()}
            onDrop={handleDrop}
            onDragOver={(e) => { e.preventDefault(); setIsDragOver(true); }}
            onDragLeave={() => setIsDragOver(false)}
            className={cn(
              'border-2 border-dashed rounded-xl h-72 flex flex-col items-center justify-center cursor-pointer transition-all duration-300',
              preview
                ? 'border-primary/40 bg-primary/5 border-solid'
                : isDragOver
                  ? 'border-primary bg-primary/10 scale-[1.01]'
                  : 'border-border hover:border-primary/50 hover:bg-primary/5',
            )}
          >
            {preview ? (
              <div className="relative w-full h-full p-3">
                {file?.type.startsWith('image/') ? (
                  <img
                    src={preview}
                    alt="Preview"
                    className="w-full h-full object-contain rounded-lg"
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center bg-muted/30 rounded-lg gap-3">
                    <FileIcon />
                    <div className="text-center">
                      <p className="font-mono text-xs text-foreground font-semibold">{file?.name}</p>
                      <p className="font-mono text-[10px] text-muted-foreground mt-1 uppercase tracking-widest">
                        {file?.type || 'Unknown format'} · {fileSizeMB} MB
                      </p>
                    </div>
                  </div>
                )}
                {/* Clear button */}
                <button
                  onClick={handleClear}
                  title="Remove file"
                  className="absolute top-5 right-5 bg-destructive/20 text-destructive p-1.5 rounded-full hover:bg-destructive/40 transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-3 text-center px-6">
                <Upload className={cn('w-12 h-12 transition-colors', isDragOver ? 'text-primary' : 'text-muted-foreground/40')} />
                <div>
                  <p className="text-sm text-muted-foreground">
                    <span className="font-semibold text-foreground">Click to upload</span> or drag &amp; drop
                  </p>
                  <p className="text-[10px] text-muted-foreground/60 mt-1 font-mono uppercase tracking-widest">
                    JPG · PNG · GIF · WEBP · MP4 · MOV · MP3 · WAV
                  </p>
                </div>
              </div>
            )}
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              className="hidden"
              accept="image/*,video/*,audio/*"
            />
          </div>

          {/* Verify Button */}
          <button
            onClick={handleVerify}
            disabled={isVerifying || !preview}
            className="w-full flex items-center justify-center gap-3 py-3 rounded-xl font-semibold text-sm bg-primary text-primary-foreground hover:opacity-90 disabled:opacity-40 transition-all shadow-lg"
          >
            {isVerifying
              ? <><RefreshCw className="w-4 h-4 animate-spin" /> Analyzing with Gemini...</>
              : <><Camera className="w-4 h-4" /> Verify Authenticity</>
            }
          </button>

          {/* Authenticity Score Badge */}
          {authenticityScore !== null && (
            <div className={cn(
              'flex items-center justify-between px-4 py-3 rounded-xl border font-mono animate-fade-in',
              getScoreTier(authenticityScore).color,
            )}>
              <div className="flex items-center gap-2">
                {(() => {
                  const { icon: Icon } = getScoreTier(authenticityScore);
                  return <Icon className="w-4 h-4" />;
                })()}
                <span className="text-sm font-semibold">{getScoreTier(authenticityScore).label}</span>
              </div>
              <span className={cn('text-2xl font-black', getScoreColor(authenticityScore))}>
                {authenticityScore}%
              </span>
            </div>
          )}
        </div>

        {/* ── RIGHT: Forensic Report Panel ── */}
        <div className="border border-border/50 rounded-xl bg-card flex flex-col overflow-hidden">
          {/* Panel header */}
          <div className="bg-muted/50 px-4 py-2.5 border-b border-border flex items-center justify-between">
            <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-muted-foreground">
              Gemini Forensic Report
            </span>
            <Eye className="w-3 h-3 text-muted-foreground/50" />
          </div>

          {/* Panel body */}
          <div className="flex-1 p-5 overflow-y-auto min-h-[300px] max-h-[520px]">
            {isVerifying ? (
              <div className="h-full flex flex-col items-center justify-center gap-4 text-muted-foreground/50">
                <div className="relative w-16 h-16">
                  <div className="absolute inset-0 border-4 border-primary/20 rounded-full" />
                  <div className="absolute inset-0 border-4 border-primary border-t-transparent rounded-full animate-spin" />
                </div>
                <p className="text-xs font-mono animate-pulse text-center">
                  Scanning for GAN artifacts, metadata anomalies,<br />and manipulation signals...
                </p>
              </div>
            ) : error ? (
              <div className="h-full flex flex-col items-center justify-center gap-2 text-destructive/70">
                <AlertTriangle className="w-8 h-8" />
                <p className="text-sm text-center">{error}</p>
              </div>
            ) : report ? (
              <div className="prose prose-sm dark:prose-invert max-w-none prose-headings:font-bold prose-headings:tracking-tight prose-headings:text-foreground prose-p:text-muted-foreground prose-li:text-muted-foreground prose-strong:text-foreground">
                <Markdown>{report}</Markdown>
              </div>
            ) : (
              <div className="h-full flex flex-col items-center justify-center gap-3 text-muted-foreground/30">
                <ShieldCheck className="w-12 h-12" />
                <p className="text-sm italic text-center">
                  Upload an image, video, or audio file<br />to begin forensic analysis
                </p>
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
