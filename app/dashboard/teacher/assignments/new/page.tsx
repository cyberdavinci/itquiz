"use client";
import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { ChevronRight, ChevronLeft, Check, Plus, Trash2, FileText, ClipboardList, Upload } from "lucide-react";
import { toast } from "sonner";
import { useDataStore, AssignmentCategory, AssignmentType, PracticalFormat, MCQQuestion } from "@/lib/data";
import { useAuthStore } from "@/lib/auth";

// ─── Step indicator ───────────────────────────────────────────────────────────
const STEPS = ["Category & Class", "Type & Content", "Review & Publish"];

function StepBar({ current }: { current: number }) {
  return (
    <div className="flex items-center gap-0 mb-8">
      {STEPS.map((label, i) => (
        <div key={label} className="flex items-center flex-1 last:flex-none">
          <div className="flex flex-col items-center">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold border-2 transition-all ${
              i < current ? "bg-teal-500 border-teal-500 text-white"
              : i === current ? "border-[oklch(0.28_0.09_255)] text-[oklch(0.28_0.09_255)] bg-white"
              : "border-slate-200 text-slate-400 bg-white"}`}>
              {i < current ? <Check className="w-4 h-4" /> : i + 1}
            </div>
            <span className={`text-xs mt-1.5 font-medium whitespace-nowrap ${i === current ? "text-slate-800" : "text-slate-400"}`}>{label}</span>
          </div>
          {i < STEPS.length - 1 && (
            <div className={`flex-1 h-0.5 mx-2 mb-4 ${i < current ? "bg-teal-500" : "bg-slate-200"}`} />
          )}
        </div>
      ))}
    </div>
  );
}

// ─── MCQ builder ─────────────────────────────────────────────────────────────
function MCQBuilder({ questions, onChange }: { questions: MCQQuestion[]; onChange: (qs: MCQQuestion[]) => void }) {
  function addQ() {
    onChange([...questions, { id: `q${Date.now()}`, text: "", options: [{ text: "", isCorrect: true }, { text: "", isCorrect: false }, { text: "", isCorrect: false }, { text: "", isCorrect: false }] }]);
  }
  function updateQText(idx: number, text: string) {
    const qs = [...questions]; qs[idx] = { ...qs[idx], text }; onChange(qs);
  }
  function updateOpt(qIdx: number, oIdx: number, text: string) {
    const qs = [...questions]; qs[qIdx].options[oIdx] = { ...qs[qIdx].options[oIdx], text }; onChange(qs);
  }
  function setCorrect(qIdx: number, oIdx: number) {
    const qs = [...questions];
    qs[qIdx].options = qs[qIdx].options.map((o, i) => ({ ...o, isCorrect: i === oIdx }));
    onChange(qs);
  }
  function removeQ(idx: number) { onChange(questions.filter((_, i) => i !== idx)); }

  return (
    <div className="space-y-4">
      {questions.map((q, qi) => (
        <div key={q.id} className="bg-slate-50 rounded-xl border border-slate-200 p-4">
          <div className="flex items-start justify-between gap-2 mb-3">
            <div className="flex items-center gap-2 flex-1">
              <span className="w-6 h-6 rounded-full bg-[oklch(0.28_0.09_255)] text-white text-xs font-bold flex items-center justify-center shrink-0">{qi + 1}</span>
              <input value={q.text} onChange={(e) => updateQText(qi, e.target.value)}
                placeholder="Enter question text…"
                className="flex-1 border border-slate-200 rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2"
                style={{ "--tw-ring-color": "oklch(0.53 0.12 183)" } as React.CSSProperties} />
            </div>
            <button onClick={() => removeQ(qi)} className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg">
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pl-8">
            {q.options.map((opt, oi) => (
              <div key={oi} className={`flex items-center gap-2 px-3 py-2 rounded-lg border cursor-pointer transition-all ${opt.isCorrect ? "border-green-400 bg-green-50" : "border-slate-200 bg-white"}`}
                onClick={() => setCorrect(qi, oi)}>
                <div className={`w-4 h-4 rounded-full border-2 shrink-0 ${opt.isCorrect ? "border-green-500 bg-green-500" : "border-slate-300"}`}>
                  {opt.isCorrect && <div className="w-full h-full rounded-full bg-white scale-50 block" />}
                </div>
                <input value={opt.text} onClick={(e) => e.stopPropagation()}
                  onChange={(e) => updateOpt(qi, oi, e.target.value)}
                  placeholder={`Option ${oi + 1}`}
                  className="flex-1 text-xs bg-transparent focus:outline-none" />
                {opt.isCorrect && <span className="text-[10px] text-green-600 font-bold">✓ Correct</span>}
              </div>
            ))}
          </div>
        </div>
      ))}
      <button onClick={addQ} type="button"
        className="flex items-center gap-2 px-4 py-2 rounded-xl border-2 border-dashed border-slate-300 text-slate-500 hover:border-teal-400 hover:text-teal-600 text-sm font-medium transition-all w-full justify-center">
        <Plus className="w-4 h-4" /> Add Question
      </button>
    </div>
  );
}

// ─── Main page ────────────────────────────────────────────────────────────────
export default function NewAssignmentPage() {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const { classes, modules, courses, addAssignment } = useDataStore();
  const myClasses = classes.filter((c) => c.teacherId === user?.id);
  const [step, setStep] = useState(0);
  const [error, setError] = useState("");

  // Step 1
  const [category, setCategory] = useState<AssignmentCategory>("assignment");
  const [classId, setClassId] = useState("");
  const [moduleId, setModuleId] = useState("");
  const [title, setTitle] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [passMark, setPassMark] = useState("50");
  const [maxScore, setMaxScore] = useState("100");
  const [attemptLimit, setAttemptLimit] = useState("1");

  // Step 2
  const [type, setType] = useState<AssignmentType>("mcq");
  const [practicalFormat, setPracticalFormat] = useState<PracticalFormat>("web");
  const [instructionFile, setInstructionFile] = useState("");
  const [instructionFileName, setInstructionFileName] = useState("");
  const [instructionUploading, setInstructionUploading] = useState(false);
  const [theoryPrompt, setTheoryPrompt] = useState("");
  const [questions, setQuestions] = useState<MCQQuestion[]>([]);
  const instructionInputRef = useRef<HTMLInputElement>(null);

  async function uploadInstructionFile(file: File) {
    setInstructionUploading(true);
    setError("");
    try {
      const form = new FormData();
      form.append("file", file);
      const res = await fetch("/api/uploads", { method: "POST", body: form });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Failed to upload instruction file");
      setInstructionFile(data.url);
      setInstructionFileName(data.name ?? file.name);
      toast.success("Instruction file uploaded");
    } catch (err: any) {
      setError(err?.message ?? "Failed to upload instruction file");
    } finally {
      setInstructionUploading(false);
    }
  }

  const selectedClass = myClasses.find((c) => c.id === classId);
  const availableModules = selectedClass ? modules.filter((m) => selectedClass.moduleIds.includes(m.id)) : [];
  const selectedModule = modules.find((m) => m.id === moduleId);
  const selectedCourse = courses.find((c) => c.id === selectedClass?.courseId);

  const CAT_LABELS: Record<AssignmentCategory, string> = {
    assignment: "Assignment", test1: "Test 1", test2: "Test 2", test3: "Test 3", exam: "Exam",
  };
  const CAT_COLORS: Record<AssignmentCategory, string> = {
    assignment: "border-teal-400 bg-teal-50 text-teal-700",
    test1: "border-blue-400 bg-blue-50 text-blue-700",
    test2: "border-indigo-400 bg-indigo-50 text-indigo-700",
    test3: "border-purple-400 bg-purple-50 text-purple-700",
    exam: "border-amber-400 bg-amber-50 text-amber-700",
  };
  const PRACTICAL_FORMATS: { value: PracticalFormat; label: string }[] = [
    { value: "web", label: "Web Project (HTML/CSS/JS)" },
    { value: "word", label: "MS Word Document" },
    { value: "excel", label: "Microsoft Excel" },
    { value: "powerpoint", label: "PowerPoint Presentation" },
    { value: "pdf", label: "PDF Submission" },
    { value: "other", label: "Other File" },
  ];

  function validateStep1() {
    if (!title.trim()) return "Title is required.";
    if (!classId) return "Select a class.";
    if (!moduleId) return "Select a module.";
    if (!dueDate) return "Due date is required.";
    const max = parseInt(maxScore) || 0;
    const pass = parseInt(passMark) || 0;
    if (pass > max) return "Pass mark cannot be greater than max score.";
    return "";
  }

  function validateStep2() {
    if (type === "mcq" || type === "mixed") {
      if (questions.length === 0) return "Add at least one MCQ question.";
      if (questions.some((q) => !q.text.trim())) return "All questions must have text.";
    }
    if (type === "theory" || type === "mixed") {
      if (!theoryPrompt.trim()) return "Enter the theory question/prompt.";
    }
    return "";
  }

  function goNext() {
    const err = step === 0 ? validateStep1() : step === 1 ? validateStep2() : "";
    if (err) { setError(err); return; }
    setError(""); setStep((s) => s + 1);
  }

  function publish(asDraft: boolean) {
    if (instructionUploading) {
      setError("Please wait for the instruction file to finish uploading.");
      return;
    }
    if (validateStep1() || validateStep2()) {
      setError(validateStep1() || validateStep2());
      return;
    }
    addAssignment({
      title: title.trim(), classId, moduleId, category, type,
      practicalFormat: type === "practical" ? practicalFormat : undefined,
      instructionFile: instructionFile || undefined,
      dueDate, passMark: parseInt(passMark), maxScore: parseInt(maxScore),
      attemptLimit: parseInt(attemptLimit),
      questions: (type === "mcq" || type === "mixed") ? questions : undefined,
      theoryPrompt: (type === "theory" || type === "mixed") ? theoryPrompt : undefined,
      status: asDraft ? "draft" : "published",
      submittedCount: 0, gradedCount: 0,
    });
    toast.success(asDraft ? "Draft saved" : "Assignment published", {
      description: `${title.trim()} is now ${asDraft ? "saved as draft" : "visible to students"}.`,
    });
    router.push("/dashboard/teacher/assignments");
  }

  return (
    <div className="max-w-3xl mx-auto">
      <div className="mb-6">
        <button onClick={() => router.push("/dashboard/teacher/assignments")}
          className="flex items-center gap-1 text-sm text-slate-500 hover:text-slate-700 mb-4">
          <ChevronLeft className="w-4 h-4" /> Back to Assignments
        </button>
        <h1 className="text-2xl font-bold tracking-tight" style={{ color: "oklch(0.2 0.03 248)" }}>New Assignment / Test</h1>
        <p className="text-slate-500 text-sm mt-1">Create an assignment, test, or exam for a class module</p>
      </div>

      <StepBar current={step} />

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-xl px-4 py-3 mb-5">{error}</div>
      )}

      {/* ── Step 1 ── */}
      {step === 0 && (
        <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-6">
          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-3">Category</label>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
              {(Object.keys(CAT_LABELS) as AssignmentCategory[]).map((cat) => (
                <button key={cat} type="button" onClick={() => setCategory(cat)}
                  className={`px-3 py-3 rounded-xl border-2 text-sm font-bold transition-all text-center ${
                    category === cat ? CAT_COLORS[cat] : "border-slate-200 text-slate-500 hover:bg-slate-50"}`}>
                  {cat === "assignment" ? <FileText className="w-5 h-5 mx-auto mb-1" /> : <ClipboardList className="w-5 h-5 mx-auto mb-1" />}
                  {CAT_LABELS[cat]}
                </button>
              ))}
            </div>
            {category !== "assignment" && (
              <p className="text-xs text-slate-500 mt-2 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
                <strong>Grading weight:</strong> {["test1","test2","test3"].includes(category) ? "20 marks (scored out of 100 ÷ 5)" : "40 marks (scored out of 100 ÷ 2.5)"}
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5">Title</label>
              <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. HTML Page Layout, Web Dev Test 1"
                className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2"
                style={{ "--tw-ring-color": "oklch(0.53 0.12 183)" } as React.CSSProperties} />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5">Class</label>
              <select value={classId} onChange={(e) => { setClassId(e.target.value); setModuleId(""); }}
                className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm bg-white focus:outline-none focus:ring-2"
                style={{ "--tw-ring-color": "oklch(0.53 0.12 183)" } as React.CSSProperties}>
                <option value="">Select class…</option>
                {myClasses.map((c) => <option key={c.id} value={c.id}>{c.code} {c.year}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5">Module</label>
              <select value={moduleId} onChange={(e) => setModuleId(e.target.value)} disabled={!classId}
                className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 disabled:opacity-50"
                style={{ "--tw-ring-color": "oklch(0.53 0.12 183)" } as React.CSSProperties}>
                <option value="">{classId ? "Select module…" : "Select class first"}</option>
                {availableModules.map((m) => <option key={m.id} value={m.id}>{m.code} — {m.title}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5">Due Date</label>
              <input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)}
                className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2"
                style={{ "--tw-ring-color": "oklch(0.53 0.12 183)" } as React.CSSProperties} />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5">Max Score</label>
              <input type="number" value={maxScore} onChange={(e) => setMaxScore(e.target.value)} min={1}
                className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2"
                style={{ "--tw-ring-color": "oklch(0.53 0.12 183)" } as React.CSSProperties} />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5">Pass Mark</label>
              <input type="number" value={passMark} onChange={(e) => setPassMark(e.target.value)} min={1}
                className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2"
                style={{ "--tw-ring-color": "oklch(0.53 0.12 183)" } as React.CSSProperties} />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5">Attempt Limit</label>
              <select value={attemptLimit} onChange={(e) => setAttemptLimit(e.target.value)}
                className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm bg-white focus:outline-none focus:ring-2"
                style={{ "--tw-ring-color": "oklch(0.53 0.12 183)" } as React.CSSProperties}>
                <option value="1">1 attempt</option>
                <option value="2">2 attempts</option>
                <option value="3">3 attempts</option>
                <option value="99">Unlimited</option>
              </select>
            </div>
          </div>
        </div>
      )}

      {/* ── Step 2 ── */}
      {step === 1 && (
        <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-6">
          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-3">Submission Type</label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {([
                { v: "practical", label: "Practical", desc: "File upload" },
                { v: "mcq",       label: "MCQ",        desc: "Auto-graded" },
                { v: "theory",    label: "Theory",     desc: "Manual grading" },
                { v: "mixed",     label: "Mixed",      desc: "MCQ + Theory" },
              ] as { v: AssignmentType; label: string; desc: string }[]).map((t) => (
                <button key={t.v} type="button" onClick={() => setType(t.v)}
                  className={`px-3 py-3 rounded-xl border-2 text-left transition-all ${
                    type === t.v ? "border-[oklch(0.28_0.09_255)] bg-indigo-50 text-[oklch(0.28_0.09_255)]"
                                 : "border-slate-200 hover:bg-slate-50 text-slate-600"}`}>
                  <p className="text-sm font-bold">{t.label}</p>
                  <p className="text-xs opacity-70 mt-0.5">{t.desc}</p>
                </button>
              ))}
            </div>
          </div>

          {/* Practical */}
          {type === "practical" && (
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">Practical Format</label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {PRACTICAL_FORMATS.map((f) => (
                    <button key={f.value} type="button" onClick={() => setPracticalFormat(f.value)}
                      className={`px-3 py-2.5 rounded-xl border-2 text-sm text-left transition-all ${
                        practicalFormat === f.value ? "border-teal-400 bg-teal-50 text-teal-700 font-semibold"
                                                    : "border-slate-200 text-slate-600 hover:bg-slate-50"}`}>
                      {f.label}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5">
                  Instruction File <span className="normal-case font-normal text-slate-400">(PDF, Word — brief for students)</span>
                </label>
                <div className="border-2 border-dashed border-slate-300 rounded-xl p-6 flex flex-col items-center gap-2 text-slate-400 cursor-pointer hover:border-teal-400 hover:text-teal-500 transition-all"
                  onClick={() => instructionInputRef.current?.click()}>
                  <Upload className="w-8 h-8" />
                  <p className="text-sm font-medium">
                    {instructionUploading ? "Uploading…" : instructionFileName || "Click to upload instruction file"}
                  </p>
                  <p className="text-xs">.pdf, .docx, .pptx, .xlsx accepted</p>
                  <input
                    ref={instructionInputRef}
                    type="file"
                    accept=".pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.txt,.md,.csv"
                    className="hidden"
                    onClick={(e) => e.stopPropagation()}
                    onChange={(e) => { if (e.target.files?.[0]) uploadInstructionFile(e.target.files[0]); }}
                  />
                </div>
                {instructionFile && (
                  <div className="flex items-center gap-2 mt-2 text-sm text-teal-600 bg-teal-50 border border-teal-200 rounded-lg px-3 py-2">
                    <FileText className="w-4 h-4" />
                    <a href={instructionFile} target="_blank" rel="noreferrer" className="hover:underline break-all">{instructionFileName || instructionFile}</a>
                    <button onClick={() => { setInstructionFile(""); setInstructionFileName(""); }} className="ml-auto text-xs text-red-500 hover:underline">Remove</button>
                  </div>
                )}
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5">Additional Instructions (optional)</label>
                <textarea value={theoryPrompt} onChange={(e) => setTheoryPrompt(e.target.value)}
                  placeholder="Any additional guidance for students…" rows={3}
                  className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm resize-none focus:outline-none focus:ring-2"
                  style={{ "--tw-ring-color": "oklch(0.53 0.12 183)" } as React.CSSProperties} />
              </div>
            </div>
          )}

          {/* MCQ */}
          {(type === "mcq" || type === "mixed") && (
            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-3">
                MCQ Questions <span className="normal-case font-normal text-slate-400">— click a radio to mark the correct answer</span>
              </label>
              <MCQBuilder questions={questions} onChange={setQuestions} />
            </div>
          )}

          {/* Theory */}
          {(type === "theory" || type === "mixed") && (
            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5">
                Theory Question / Prompt
              </label>
              <textarea value={theoryPrompt} onChange={(e) => setTheoryPrompt(e.target.value)}
                placeholder="e.g. Explain the difference between a LAN and a WAN. Include examples." rows={4}
                className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm resize-none focus:outline-none focus:ring-2"
                style={{ "--tw-ring-color": "oklch(0.53 0.12 183)" } as React.CSSProperties} />
              <p className="text-xs text-slate-400 mt-1.5">Students will write their answer in a text box. Grading is manual.</p>
            </div>
          )}
        </div>
      )}

      {/* ── Step 3 — Review ── */}
      {step === 2 && (
        <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-4">
          <h2 className="font-semibold text-slate-700">Review before publishing</h2>
          <div className="divide-y divide-slate-100 text-sm">
            {[
              ["Title", title],
              ["Category", CAT_LABELS[category]],
              ["Class", selectedClass ? `${selectedClass.code} ${selectedClass.year}` : "—"],
              ["Course", selectedCourse?.title ?? "—"],
              ["Module", selectedModule ? `${selectedModule.code} — ${selectedModule.title}` : "—"],
              ["Type", type.toUpperCase()],
              ["Due Date", dueDate || "—"],
              ["Max Score", maxScore],
              ["Pass Mark", passMark],
              ["Attempt Limit", attemptLimit === "99" ? "Unlimited" : `${attemptLimit} attempt(s)`],
              ...(type === "mcq" || type === "mixed" ? [["MCQ Questions", `${questions.length} question(s)`]] : []),
              ...(type === "practical" ? [["Practical Format", practicalFormat.toUpperCase()], ["Instruction File", instructionFile || "None"]] : []),
            ].map(([k, v]) => (
              <div key={k} className="flex items-center justify-between py-2.5">
                <span className="text-slate-500 font-medium">{k}</span>
                <span className="text-slate-800 font-semibold">{v}</span>
              </div>
            ))}
          </div>
          {category !== "assignment" && (
            <div className="bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 text-sm text-amber-800">
              <strong>Grade weight:</strong> {["test1","test2","test3"].includes(category) ? "This test contributes 20 marks to the module final grade (score ÷ 5)." : "This exam contributes 40 marks to the module final grade (score ÷ 2.5)."}
            </div>
          )}
          <div className="flex gap-3 pt-2">
            <button onClick={() => publish(false)}
              className="px-6 py-2.5 rounded-xl text-sm font-bold text-white"
              style={{ background: "oklch(0.28 0.09 255)" }}>
              Publish Now
            </button>
            <button onClick={() => publish(true)}
              className="px-6 py-2.5 rounded-xl text-sm font-semibold border border-slate-200 text-slate-600 hover:bg-slate-50">
              Save as Draft
            </button>
          </div>
        </div>
      )}

      {/* Navigation */}
      <div className="flex items-center justify-between mt-6">
        <button onClick={() => { setError(""); setStep((s) => Math.max(0, s - 1)); }} disabled={step === 0}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed">
          <ChevronLeft className="w-4 h-4" /> Previous
        </button>
        {step < 2 && (
          <button onClick={goNext}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold text-white"
            style={{ background: "oklch(0.28 0.09 255)" }}>
            Next <ChevronRight className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
}
