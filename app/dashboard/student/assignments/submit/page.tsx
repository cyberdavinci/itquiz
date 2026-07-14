"use client";

import { useState, useRef } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ChevronLeft, Upload, FileText, Download, X,
  CheckCircle2, AlertCircle, Folder, File, Eye
} from "lucide-react";
import { toast } from "sonner";
import Link from "next/link";
import { useAuthStore } from "@/lib/auth";
import { useDataStore, type SubmittedFile } from "@/lib/data";

const FORMAT_ICON: Record<string, string> = {
  web:        "🌐",
  word:       "📝",
  excel:      "📊",
  powerpoint: "📑",
  pdf:        "📄",
  other:      "📎",
};

function formatBytes(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

// Demo assignment used when no query param provided
const DEMO_ASSIGNMENT = {
  id: "a1",
  title: "HTML Page Layout",
  category: "assignment" as const,
  type: "practical" as const,
  practicalFormat: "web" as const,
  dueDate: "Jul 15, 2025",
  passMark: 50,
  maxScore: 100,
  attemptLimit: 1,
  instructionFile: "HTML_Page_Layout_Brief.pdf",
  theoryPrompt: "Build a responsive HTML page using CSS Grid or Flexbox. Submit your full project folder including index.html and all stylesheets.",
  moduleCode: "WEB101",
  moduleTitle: "Intro to Web Development",
  classCode: "DIT 1",
  classYear: "2025-2026",
};

export default function SubmitPractical() {
  const router = useRouter();
  const params = useSearchParams();
  const authUser = useAuthStore((s) => s.user);
  const { assignments, modules, classes, submissions, addSubmission } = useDataStore();

  // Try to load from query param, fall back to demo
  const assignmentId = params?.get("id") ?? DEMO_ASSIGNMENT.id;
  const storeAssignment = assignments.find((a) => a.id === assignmentId);
  const mod = storeAssignment ? modules.find((m) => m.id === storeAssignment.moduleId) : null;
  const cls = storeAssignment ? classes.find((c) => c.id === storeAssignment.classId) : null;

  const title           = storeAssignment?.title           ?? DEMO_ASSIGNMENT.title;
  const practicalFormat = storeAssignment?.practicalFormat ?? DEMO_ASSIGNMENT.practicalFormat;
  const dueDate         = storeAssignment?.dueDate         ?? DEMO_ASSIGNMENT.dueDate;
  const maxScore        = storeAssignment?.maxScore        ?? DEMO_ASSIGNMENT.maxScore;
  const attemptLimit    = storeAssignment?.attemptLimit    ?? DEMO_ASSIGNMENT.attemptLimit;
  const instructionFile = storeAssignment?.instructionFile ?? DEMO_ASSIGNMENT.instructionFile;
  const prompt          = storeAssignment?.theoryPrompt    ?? DEMO_ASSIGNMENT.theoryPrompt;
  const moduleCode      = mod?.code   ?? DEMO_ASSIGNMENT.moduleCode;
  const moduleTitle     = mod?.title  ?? DEMO_ASSIGNMENT.moduleTitle;
  const classLabel      = cls ? `${cls.code} ${cls.year}` : `${DEMO_ASSIGNMENT.classCode} ${DEMO_ASSIGNMENT.classYear}`;

  const isWeb = practicalFormat === "web";
  const isInstructionUrl = !!instructionFile && /^https?:\/\//i.test(instructionFile);
  const instructionFileName = isInstructionUrl
    ? decodeURIComponent(instructionFile.split("/").pop() ?? instructionFile)
    : instructionFile;

  const priorAttempts = submissions.filter((s) => s.assignmentId === assignmentId && s.studentId === authUser?.id).length;

  const [files, setFiles]       = useState<SubmittedFile[]>([]);
  const [dragging, setDragging] = useState(false);
  const [uploadingFiles, setUploadingFiles] = useState(false);
  const [note, setNote]         = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [error, setError]       = useState("");

  const [previewUrl, setPreviewUrl]   = useState("");
  const [previewUploading, setPreviewUploading] = useState(false);
  const [previewError, setPreviewError] = useState("");
  const [zipFile, setZipFile] = useState<SubmittedFile | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const zipInputRef  = useRef<HTMLInputElement>(null);

  async function uploadOne(file: File): Promise<SubmittedFile | null> {
    const form = new FormData();
    form.append("file", file);
    const res = await fetch("/api/uploads", { method: "POST", body: form });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error ?? `Failed to upload "${file.name}"`);
    return { name: file.name, size: file.size, type: file.type, path: file.name, url: data.url };
  }

  async function addFiles(fileList: FileList) {
    const MAX_MB = 50;
    setError("");
    const accepted: File[] = [];
    Array.from(fileList).forEach((f) => {
      if (f.size > MAX_MB * 1024 * 1024) {
        setError(`"${f.name}" exceeds the ${MAX_MB} MB limit.`);
        return;
      }
      if (files.find((x) => x.name === f.name)) return; // skip duplicates
      accepted.push(f);
    });
    if (accepted.length === 0) return;

    // Web projects are previewed via the .zip upload; store folder files as
    // metadata only. Non-web submissions are uploaded so they can be downloaded.
    if (isWeb) {
      setFiles((prev) => [
        ...prev,
        ...accepted.map((f) => ({ name: f.name, size: f.size, type: f.type, path: f.name })),
      ]);
      return;
    }

    setUploadingFiles(true);
    try {
      for (const f of accepted) {
        const uploaded = await uploadOne(f);
        if (uploaded) setFiles((prev) => [...prev, uploaded]);
      }
    } catch (err: any) {
      setError(err?.message ?? "Failed to upload file");
    } finally {
      setUploadingFiles(false);
    }
  }

  function onDrop(e: React.DragEvent) {
    e.preventDefault();
    setDragging(false);
    if (e.dataTransfer.files.length) addFiles(e.dataTransfer.files);
  }

  function removeFile(name: string) {
    setFiles((prev) => prev.filter((f) => f.name !== name));
  }

  async function uploadPreview(file: File) {
    setPreviewUploading(true);
    setPreviewError("");
    try {
      const form = new FormData();
      form.append("file", file);
      const res = await fetch("/api/preview/upload", { method: "POST", body: form });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Preview upload failed");
      setPreviewUrl(data.url);
      setZipFile({ name: file.name, size: file.size, type: file.type, path: file.name });
      toast.success("Project preview uploaded");
    } catch (err: any) {
      setPreviewError(err?.message ?? "Preview upload failed");
    } finally {
      setPreviewUploading(false);
    }
  }

  function onZipDrop(e: React.DragEvent) {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file && file.name.toLowerCase().endsWith(".zip")) uploadPreview(file);
    else setPreviewError("Please drop a single .zip archive.");
  }

  function handleZipInput(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file && file.name.toLowerCase().endsWith(".zip")) uploadPreview(file);
    else if (file) setPreviewError("Please select a .zip archive.");
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (uploadingFiles || previewUploading) { setError("Please wait for uploads to finish."); return; }
    if (files.length === 0) { setError("Please upload at least one file before submitting."); return; }
    if (isWeb && !previewUrl) { setError("Please upload a .zip preview containing index.html."); return; }
    if (priorAttempts >= attemptLimit) { setError("You have used all allowed attempts."); return; }

    addSubmission({
      assignmentId,
      studentId: authUser?.id ?? "u1",
      files,
      note,
      previewUrl,
      attemptNumber: priorAttempts + 1,
      status: new Date(dueDate) < new Date() ? "late" : "submitted",
    });

    toast.success("Assignment submitted", { description: "Your submission is awaiting grading." });
    setSubmitted(true);
  }

  // ── Submitted state ──────────────────────────────────────────────────────────
  if (submitted) {
    return (
      <div className="max-w-xl mx-auto pt-8">
        <div className="bg-white rounded-2xl border border-green-200 p-8 flex flex-col items-center text-center gap-4 shadow-sm">
          <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center">
            <CheckCircle2 className="w-8 h-8 text-green-600" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-800">Submitted Successfully!</h2>
            <p className="text-slate-500 text-sm mt-1">Your work has been received and is awaiting grading.</p>
          </div>
          <div className="w-full bg-slate-50 border border-slate-200 rounded-xl p-4 text-sm text-left divide-y divide-slate-100">
            {[
              ["Assignment", title],
              ["Module", `${moduleCode} — ${moduleTitle}`],
              ["Files uploaded", String(files.length)],
              ["Submitted at", new Date().toLocaleTimeString()],
              ["Status", "Awaiting grading"],
            ].map(([k, v]) => (
              <div key={k} className="flex justify-between py-2">
                <span className="text-slate-500">{k}</span>
                <span className="font-semibold text-slate-700">{v}</span>
              </div>
            ))}
          </div>
          <Link href="/dashboard/student/assignments"
            className="px-6 py-2.5 rounded-xl text-sm font-bold text-white w-full text-center"
            style={{ background: "oklch(0.28 0.09 255)" }}>
            Back to Assignments
          </Link>
        </div>
      </div>
    );
  }

  // ── Upload form ──────────────────────────────────────────────────────────────
  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Back */}
      <Link href="/dashboard/student/assignments"
        className="flex items-center gap-1 text-sm text-slate-500 hover:text-slate-700">
        <ChevronLeft className="w-4 h-4" /> Back to Assignments
      </Link>

      {/* Assignment info card */}
      <div className="bg-white rounded-xl border border-slate-200 p-5">
        <div className="flex items-start justify-between gap-3 flex-wrap">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-lg">{FORMAT_ICON[practicalFormat ?? "other"]}</span>
              <h1 className="text-xl font-bold text-slate-800">{title}</h1>
            </div>
            <div className="flex items-center gap-2 flex-wrap text-xs text-slate-500">
              <span className="font-mono font-bold text-indigo-600">{moduleCode}</span>
              <span>{moduleTitle}</span>
              <span>·</span>
              <span>{classLabel}</span>
              <span>·</span>
              <span className="text-amber-600 font-semibold">Due: {dueDate}</span>
            </div>
          </div>
          <div className="text-right shrink-0 text-xs text-slate-400">
            <div className="font-semibold text-slate-700 text-sm">{maxScore} marks</div>
            <div>{attemptLimit === 99 ? "Unlimited" : `${attemptLimit} attempt${attemptLimit > 1 ? "s" : ""}`}</div>
            <div>Used: {priorAttempts}</div>
          </div>
        </div>

        {prompt && (
          <div className="mt-4 bg-slate-50 border border-slate-200 rounded-xl p-4 text-sm text-slate-700 leading-relaxed">
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-1.5">Instructions</p>
            {prompt}
          </div>
        )}
      </div>

      {/* Instruction file download */}
      {instructionFile && (
        <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <FileText className="w-5 h-5 text-blue-600 shrink-0" />
            <div>
              <p className="text-sm font-semibold text-blue-800">Assignment Brief</p>
              <p className="text-xs text-blue-600 break-all">{instructionFileName}</p>
            </div>
          </div>
          {isInstructionUrl ? (
            <a
              href={instructionFile}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold text-white whitespace-nowrap"
              style={{ background: "oklch(0.28 0.09 255)" }}>
              <Download className="w-3.5 h-3.5" /> Download Brief
            </a>
          ) : (
            <button
              disabled
              title="No file was attached to this brief"
              className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold text-white whitespace-nowrap opacity-50 cursor-not-allowed"
              style={{ background: "oklch(0.28 0.09 255)" }}>
              <Download className="w-3.5 h-3.5" /> Download Brief
            </button>
          )}
        </div>
      )}

      {/* Project preview upload (web projects) */}
      {isWeb && (
        <div className="bg-white rounded-xl border border-slate-200 p-5">
          <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">
            Project Preview (.zip)
          </label>
          <div
            onDragOver={(e) => e.preventDefault()}
            onDrop={onZipDrop}
            onClick={() => zipInputRef.current?.click()}
            className={`border-2 border-dashed rounded-xl p-6 flex flex-col items-center gap-2 cursor-pointer transition-all ${
              previewUrl ? "border-green-300 bg-green-50" : "border-slate-300 hover:border-teal-400 hover:bg-slate-50"
            }`}>
            {previewUploading ? (
              <span className="text-sm font-semibold text-slate-600">Uploading preview…</span>
            ) : previewUrl ? (
              <>
                <CheckCircle2 className="w-8 h-8 text-green-500" />
                <span className="text-sm font-semibold text-green-700">Preview ready — click to replace</span>
              </>
            ) : (
              <>
                <Upload className="w-8 h-8 text-slate-400" />
                <span className="text-sm font-semibold text-slate-600">Drop a .zip containing index.html</span>
                <span className="text-xs text-slate-400">Required for web projects · Max 50 MB</span>
              </>
            )}
            <input ref={zipInputRef} type="file" accept=".zip" className="hidden" onChange={handleZipInput} />
          </div>
          {previewError && <p className="text-xs text-red-600 mt-2">{previewError}</p>}

          {previewUrl && (
            <div className="mt-3 rounded-xl border border-slate-200 overflow-hidden bg-white flex flex-col">
              <div className="px-3 py-2 border-b border-slate-100 flex items-center justify-between bg-slate-50">
                <span className="text-xs font-medium text-slate-500 flex items-center gap-1">
                  <Eye className="w-3.5 h-3.5" /> Live preview of your project
                </span>
                <a href={previewUrl} target="_blank" rel="noreferrer" className="text-xs text-indigo-600 hover:underline">
                  Open in new tab
                </a>
              </div>
              <iframe
                src={previewUrl}
                sandbox="allow-scripts"
                className="w-full border-0 h-72"
                title="Your project preview"
              />
            </div>
          )}
        </div>
      )}

      {/* Upload form */}
      <form onSubmit={handleSubmit} className="space-y-5">
        {error && (
          <div className="flex items-center gap-2 bg-red-50 border border-red-200 text-red-700 text-sm rounded-xl px-4 py-3">
            <AlertCircle className="w-4 h-4 shrink-0" /> {error}
          </div>
        )}

        {/* Drop zone */}
        <div>
          <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">
            {isWeb ? "Upload Project Folder or Files" : "Upload Your Submission"}
          </label>
          <div
            onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
            onDragLeave={() => setDragging(false)}
            onDrop={onDrop}
            onClick={() => fileInputRef.current?.click()}
            className={`border-2 border-dashed rounded-xl p-8 flex flex-col items-center gap-3 cursor-pointer transition-all ${
              dragging
                ? "border-teal-400 bg-teal-50"
                : "border-slate-300 hover:border-teal-400 hover:bg-slate-50"
            }`}>
            {isWeb ? (
              <Folder className={`w-10 h-10 ${dragging ? "text-teal-500" : "text-slate-400"}`} />
            ) : (
              <Upload className={`w-10 h-10 ${dragging ? "text-teal-500" : "text-slate-400"}`} />
            )}
            <div className="text-center">
              <p className="text-sm font-semibold text-slate-600">
                {uploadingFiles ? "Uploading…" : dragging ? "Drop files here" : isWeb ? "Drag & drop your project folder, or click to browse" : "Drag & drop your file, or click to browse"}
              </p>
              <p className="text-xs text-slate-400 mt-1">
                {isWeb ? "HTML, CSS, JS files accepted · Max 50 MB total" : "Max 50 MB · Student JS is sandboxed"}
              </p>
            </div>
            <input
              ref={fileInputRef}
              type="file"
              multiple
              {...(isWeb ? { webkitdirectory: "", directory: "" } : {})}
              className="hidden"
              onChange={(e) => e.target.files && addFiles(e.target.files)}
            />
          </div>
        </div>

        {/* File list */}
        {files.length > 0 && (
          <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
            <div className="px-4 py-3 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
                {files.length} file{files.length > 1 ? "s" : ""} ready to submit
              </span>
              <span className="text-xs text-slate-400">
                Total: {formatBytes(files.reduce((s, f) => s + f.size, 0))}
              </span>
            </div>
            <div className="divide-y divide-slate-100 max-h-60 overflow-y-auto">
              {files.map((f) => (
                <div key={f.name} className="px-4 py-2.5 flex items-center gap-3">
                  <File className="w-4 h-4 text-slate-400 shrink-0" />
                  <span className="flex-1 text-sm font-mono text-slate-700 truncate">{f.path}</span>
                  <span className="text-xs text-slate-400 shrink-0">{formatBytes(f.size)}</span>
                  <button type="button" onClick={() => removeFile(f.name)}
                    className="text-slate-400 hover:text-red-500 p-1 rounded transition-colors shrink-0">
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Notes */}
        <div>
          <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5">
            Notes to Marker <span className="font-normal normal-case">(optional)</span>
          </label>
          <textarea value={note} onChange={(e) => setNote(e.target.value)}
            rows={3} placeholder="Any notes for your teacher about this submission…"
            className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm resize-none focus:outline-none focus:ring-2"
            style={{ "--tw-ring-color": "oklch(0.53 0.12 183)" } as React.CSSProperties} />
        </div>

        <div className="flex gap-3">
          <button type="submit"
            disabled={uploadingFiles || previewUploading}
            className="flex-1 py-3 rounded-xl text-sm font-bold text-white flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
            style={{ background: "oklch(0.53 0.12 183)" }}>
            <Upload className="w-4 h-4" /> {uploadingFiles || previewUploading ? "Uploading…" : "Submit Assignment"}
          </button>
          <Link href="/dashboard/student/assignments"
            className="px-6 py-3 rounded-xl text-sm font-semibold border border-slate-200 text-slate-600 hover:bg-slate-50 flex items-center">
            Cancel
          </Link>
        </div>
      </form>
    </div>
  );
}
