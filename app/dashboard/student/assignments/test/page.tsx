"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ChevronLeft, ChevronRight, Clock, CheckCircle2, AlertCircle, BookOpen } from "lucide-react";
import { toast } from "sonner";
import Link from "next/link";
import { useAuthStore } from "@/lib/auth";
import { useDataStore, MCQQuestion, MCQAnswer } from "@/lib/data";

// ─── Types ────────────────────────────────────────────────────────────────────
type Phase = "intro" | "taking" | "submitted";

// ─── Demo fallback ────────────────────────────────────────────────────────────
const DEMO_MCQ: MCQQuestion[] = [
  { id: "q1", text: "What does HTML stand for?", options: [{ text: "HyperText Markup Language", isCorrect: true }, { text: "High-Level Text Manipulation Language", isCorrect: false }, { text: "HyperText Management Language", isCorrect: false }, { text: "Hyper Transfer Markup Language", isCorrect: false }] },
  { id: "q2", text: "Which CSS property changes text colour?", options: [{ text: "font-color", isCorrect: false }, { text: "text-color", isCorrect: false }, { text: "color", isCorrect: true }, { text: "foreground", isCorrect: false }] },
  { id: "q3", text: "In JavaScript, which operator strictly compares value AND type?", options: [{ text: "==", isCorrect: false }, { text: "===", isCorrect: true }, { text: "!=", isCorrect: false }, { text: "=", isCorrect: false }] },
  { id: "q4", text: "Which HTML tag creates a hyperlink?", options: [{ text: "<link>", isCorrect: false }, { text: "<href>", isCorrect: false }, { text: "<a>", isCorrect: true }, { text: "<nav>", isCorrect: false }] },
  { id: "q5", text: "What does CSS Grid property 'grid-template-columns' define?", options: [{ text: "Row heights", isCorrect: false }, { text: "Column widths and count", isCorrect: true }, { text: "Gap between items", isCorrect: false }, { text: "Alignment of content", isCorrect: false }] },
];

const DEMO_THEORY_PROMPT = "Explain in your own words the difference between inline elements and block elements in HTML. Give one example of each.";

const CAT_LABEL: Record<string, string> = { test1: "Test 1", test2: "Test 2", test3: "Test 3", exam: "Exam" };
const CAT_WEIGHT: Record<string, string> = {
  test1: "20 marks", test2: "20 marks", test3: "20 marks", exam: "40 marks",
};

// ─── Timer hook ───────────────────────────────────────────────────────────────
function useTimer(initialSeconds: number, running: boolean) {
  const [timeLeft, setTimeLeft] = useState(initialSeconds);
  const ref = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (!running) return;
    ref.current = setInterval(() => setTimeLeft((t) => Math.max(0, t - 1)), 1000);
    return () => { if (ref.current) clearInterval(ref.current); };
  }, [running]);

  const mins = String(Math.floor(timeLeft / 60)).padStart(2, "0");
  const secs = String(timeLeft % 60).padStart(2, "0");
  return { timeLeft, display: `${mins}:${secs}`, expired: timeLeft === 0 };
}

// ─── Score calculator ─────────────────────────────────────────────────────────
function calcScore(questions: MCQQuestion[], answers: MCQAnswer[]): { correct: number; total: number; pct: number } {
  const total = questions.length;
  const correct = answers.filter((a) => {
    const q = questions.find((q) => q.id === a.questionId);
    return q?.options.find((o) => o.isCorrect)?.text === a.selected;
  }).length;
  return { correct, total, pct: total > 0 ? Math.round((correct / total) * 100) : 0 };
}

// ─── Main component ───────────────────────────────────────────────────────────
export default function TakeTest() {
  const router = useRouter();
  const params = useSearchParams();
  const authUser = useAuthStore((s) => s.user);
  const { assignments, modules, classes, submissions, addSubmission } = useDataStore();

  const assignmentId = params?.get("id") ?? "a2";
  const storeA = assignments.find((a) => a.id === assignmentId);
  const mod = storeA ? modules.find((m) => m.id === storeA.moduleId) : null;
  const cls = storeA ? classes.find((c) => c.id === storeA.classId) : null;

  // Resolve data — prefer store, fall back to demo
  const title        = storeA?.title        ?? "Web Dev Test 1";
  const category     = storeA?.category     ?? "test1";
  const type         = storeA?.type         ?? "mixed";
  const maxScore     = storeA?.maxScore     ?? 100;
  const passMark     = storeA?.passMark     ?? 50;
  const attemptLimit = storeA?.attemptLimit ?? 2;
  const dueDate      = storeA?.dueDate      ?? "2025-07-10";
  const theoryPrompt = storeA?.theoryPrompt ?? DEMO_THEORY_PROMPT;
  const mcqQuestions: MCQQuestion[] = (storeA?.questions && storeA.questions.length > 0) ? storeA.questions : DEMO_MCQ;
  const hasMCQ    = type === "mcq"    || type === "mixed";
  const hasTheory = type === "theory" || type === "mixed";
  const moduleCode  = mod?.code  ?? "WEB101";
  const moduleTitle = mod?.title ?? "Intro to Web Development";
  const classLabel  = cls ? `${cls.code} ${cls.year}` : "DIT 1 2025-2026";

  const priorAttempts = submissions.filter((s) => s.assignmentId === assignmentId && s.studentId === authUser?.id).length;

  // State
  const [phase, setPhase]             = useState<Phase>("intro");
  const [currentQ, setCurrentQ]       = useState(0);
  const [mcqAnswers, setMcqAnswers]   = useState<MCQAnswer[]>([]);
  const [theoryAnswer, setTheoryAnswer] = useState("");
  const [showTheory, setShowTheory]   = useState(!hasMCQ); // if MCQ+theory, show theory after MCQ
  const [score, setScore]             = useState<ReturnType<typeof calcScore> | null>(null);

  const { display: timerDisplay, expired } = useTimer(60 * 45, phase === "taking");

  // Auto-submit on timer expiry
  useEffect(() => {
    if (expired && phase === "taking") handleSubmit();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [expired]);

  function selectAnswer(questionId: string, selected: string) {
    setMcqAnswers((prev) => {
      const existing = prev.findIndex((a) => a.questionId === questionId);
      if (existing >= 0) {
        const copy = [...prev]; copy[existing] = { questionId, selected }; return copy;
      }
      return [...prev, { questionId, selected }];
    });
  }

  function getSelected(questionId: string) {
    return mcqAnswers.find((a) => a.questionId === questionId)?.selected ?? null;
  }

  function handleSubmit() {
    const s = hasMCQ ? calcScore(mcqQuestions, mcqAnswers) : { correct: 0, total: 0, pct: 0 };
    setScore(s);

    addSubmission({
      assignmentId,
      studentId: authUser?.id ?? "u1",
      files: [],
      note: "",
      answers: hasMCQ ? mcqAnswers : undefined,
      mcqScore: hasMCQ ? s.pct : undefined,
      theoryAnswer: hasTheory ? theoryAnswer : undefined,
      attemptNumber: priorAttempts + 1,
      status: new Date(dueDate) < new Date() ? "late" : "submitted",
    });

    toast.success("Test submitted", { description: hasMCQ ? `MCQ score: ${s.pct}%` : "Awaiting manual grading." });
    setPhase("submitted");
  }

  function startAttempt() {
    setPhase("taking");
    setCurrentQ(0);
    setMcqAnswers([]);
    setTheoryAnswer("");
    setShowTheory(!hasMCQ);
    setScore(null);
  }

  const answeredCount = mcqAnswers.length;
  const allMCQAnswered = !hasMCQ || answeredCount === mcqQuestions.length;
  const canSubmit = allMCQAnswered && (!hasTheory || theoryAnswer.trim().length > 10);

  // ── INTRO ──────────────────────────────────────────────────────────────────
  if (phase === "intro") {
    return (
      <div className="max-w-lg mx-auto pt-6 space-y-5">
        <Link href="/dashboard/student/assignments" className="flex items-center gap-1 text-sm text-slate-500 hover:text-slate-700">
          <ChevronLeft className="w-4 h-4" /> Back to Assignments
        </Link>

        <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-5">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="px-2 py-0.5 rounded text-xs font-bold bg-amber-50 text-amber-700">{CAT_LABEL[category] ?? category}</span>
              <span className="text-xs text-slate-400">{CAT_WEIGHT[category]}</span>
            </div>
            <h1 className="text-xl font-bold text-slate-800">{title}</h1>
            <div className="flex items-center gap-2 mt-1 text-xs text-slate-500 flex-wrap">
              <span className="font-mono font-bold text-indigo-600">{moduleCode}</span>
              <span>{moduleTitle}</span>
              <span>·</span>
              <span>{classLabel}</span>
            </div>
          </div>

          <div className="divide-y divide-slate-100 text-sm">
            {[
              ["Total marks", `${maxScore}`],
              ["Pass mark", `${passMark}`],
              ["Question types", [hasMCQ && "MCQ (auto-marked)", hasTheory && "Theory (manual grading)"].filter(Boolean).join(" + ")],
              ["MCQ questions", hasMCQ ? String(mcqQuestions.length) : "—"],
              ["Attempt limit", attemptLimit === 99 ? "Unlimited" : String(attemptLimit)],
              ["Attempts used", String(priorAttempts)],
              ["Time allowed", "45 minutes"],
            ].map(([k, v]) => (
              <div key={k as string} className="flex justify-between py-2.5">
                <span className="text-slate-500">{k}</span>
                <span className="font-semibold text-slate-800">{v}</span>
              </div>
            ))}
          </div>

          {priorAttempts >= attemptLimit && attemptLimit !== 99 ? (
            <div className="flex items-center gap-2 bg-red-50 border border-red-200 text-red-700 text-sm rounded-xl px-4 py-3">
              <AlertCircle className="w-4 h-4 shrink-0" />
              You have used all {attemptLimit} attempt{attemptLimit > 1 ? "s" : ""} for this test.
            </div>
          ) : (
            <>
              <div className="bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 text-xs text-amber-800">
                <strong>Important:</strong> Once you start, the timer begins. Do not close this page. Submit before time runs out.
              </div>
              <button onClick={startAttempt}
                className="w-full py-3 rounded-xl text-sm font-bold text-white"
                style={{ background: "oklch(0.28 0.09 255)" }}>
                Start Test — Attempt {priorAttempts + 1}{attemptLimit !== 99 ? ` of ${attemptLimit}` : ""}
              </button>
            </>
          )}
        </div>
      </div>
    );
  }

  // ── SUBMITTED ─────────────────────────────────────────────────────────────
  if (phase === "submitted") {
    const passed = score ? score.pct >= passMark : false;
    return (
      <div className="max-w-xl mx-auto pt-6 space-y-5">
        <div className={`bg-white rounded-xl border-2 p-6 space-y-5 ${passed ? "border-green-300" : "border-amber-300"}`}>
          <div className="flex flex-col items-center text-center gap-3">
            <div className={`w-16 h-16 rounded-full flex items-center justify-center ${passed ? "bg-green-100" : "bg-amber-100"}`}>
              {passed ? <CheckCircle2 className="w-8 h-8 text-green-600" /> : <AlertCircle className="w-8 h-8 text-amber-600" />}
            </div>
            <h2 className="text-xl font-bold text-slate-800">Test Submitted!</h2>
          </div>

          {hasMCQ && score && (
            <div className="bg-slate-50 rounded-xl border border-slate-200 p-5">
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-3">MCQ Auto-Score</p>
              <div className="flex items-end gap-3 mb-4">
                <span className="text-5xl font-black" style={{ color: passed ? "oklch(0.52 0.14 148)" : "oklch(0.6 0.17 32)" }}>
                  {score.pct}%
                </span>
                <span className="text-slate-500 text-sm mb-2">{score.correct}/{score.total} correct</span>
              </div>

              {/* Per-question breakdown */}
              <div className="space-y-2 mt-3">
                {mcqQuestions.map((q, i) => {
                  const studentAnswer = mcqAnswers.find((a) => a.questionId === q.id)?.selected ?? null;
                  const correctAnswer = q.options.find((o) => o.isCorrect)?.text ?? "";
                  const isCorrect = studentAnswer === correctAnswer;
                  return (
                    <div key={q.id} className={`rounded-lg border px-3 py-2.5 text-xs ${isCorrect ? "border-green-200 bg-green-50" : "border-red-200 bg-red-50"}`}>
                      <p className="font-medium text-slate-700 mb-1">Q{i + 1}: {q.text}</p>
                      <div className="flex flex-col gap-0.5">
                        <span className={isCorrect ? "text-green-700" : "text-red-600"}>
                          Your answer: <strong>{studentAnswer ?? "No answer"}</strong>
                        </span>
                        {!isCorrect && (
                          <span className="text-green-700">Correct answer: <strong>{correctAnswer}</strong></span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {hasTheory && (
            <div className="bg-slate-50 rounded-xl border border-slate-200 p-4">
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">Theory Answer — Awaiting Manual Grading</p>
              <p className="text-xs text-slate-500 italic border border-slate-200 rounded-lg p-3 bg-white">{theoryAnswer || "(No answer submitted)"}</p>
            </div>
          )}

          <div className="flex gap-3">
            {priorAttempts < attemptLimit && (
              <button onClick={startAttempt}
                className="flex-1 py-2.5 rounded-xl text-sm font-semibold border border-slate-200 text-slate-700 hover:bg-slate-50">
                Retry (Attempt {priorAttempts + 1}{attemptLimit !== 99 ? `/${attemptLimit}` : ""})
              </button>
            )}
            <Link href="/dashboard/student/assignments"
              className="flex-1 py-2.5 rounded-xl text-sm font-bold text-white text-center"
              style={{ background: "oklch(0.28 0.09 255)" }}>
              Back to Assignments
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // ── TAKING ────────────────────────────────────────────────────────────────
  const inMCQPhase  = hasMCQ && !showTheory;
  const inTheoryPhase = hasTheory && showTheory;
  const q = inMCQPhase ? mcqQuestions[currentQ] : null;
  const progress = inMCQPhase ? ((currentQ) / mcqQuestions.length) * 100 : 100;

  return (
    <div className="max-w-2xl mx-auto space-y-0">
      {/* Sticky header */}
      <div className="bg-white border-b border-slate-200 px-5 py-3 -mx-6 sticky top-0 z-20 flex items-center justify-between gap-4">
        <div>
          <p className="text-sm font-bold text-slate-800">{title}</p>
          <p className="text-xs text-slate-400">{CAT_LABEL[category]} · {moduleCode}</p>
        </div>
        <div className="flex items-center gap-3">
          <span className={`flex items-center gap-1.5 text-sm font-bold px-3 py-1.5 rounded-lg ${expired ? "bg-red-100 text-red-700" : "bg-amber-50 text-amber-700"}`}>
            <Clock className="w-4 h-4" />{timerDisplay}
          </span>
          {inMCQPhase && (
            <span className="text-xs text-slate-500 font-medium">
              {answeredCount}/{mcqQuestions.length} answered
            </span>
          )}
        </div>
      </div>

      <div className="pt-5 space-y-5">
        {/* Progress bar */}
        {inMCQPhase && (
          <div>
            <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
              <div className="h-full rounded-full transition-all duration-500"
                style={{ width: `${progress}%`, background: "oklch(0.53 0.12 183)" }} />
            </div>
            <div className="flex justify-between text-xs text-slate-400 mt-1">
              <span>Question {currentQ + 1} of {mcqQuestions.length}</span>
              <span>{Math.round(progress)}%</span>
            </div>
          </div>
        )}

        {/* MCQ question */}
        {inMCQPhase && q && (
          <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-5">
            <div className="flex items-start gap-3">
              <span className="w-8 h-8 rounded-lg text-white text-sm font-bold flex items-center justify-center shrink-0"
                style={{ background: "oklch(0.28 0.09 255)" }}>{currentQ + 1}</span>
              <p className="text-slate-800 font-medium text-base leading-relaxed pt-1">{q.text}</p>
            </div>
            <div className="space-y-2.5">
              {q.options.map((opt, oi) => {
                const selected = getSelected(q.id) === opt.text;
                return (
                  <button key={oi} onClick={() => selectAnswer(q.id, opt.text)}
                    className="w-full text-left px-4 py-3.5 rounded-xl border-2 text-sm font-medium transition-all"
                    style={selected
                      ? { borderColor: "oklch(0.53 0.12 183)", background: "oklch(0.97 0.03 183)", color: "oklch(0.28 0.09 255)" }
                      : { borderColor: "#e2e8f0", background: "white", color: "#475569" }}>
                    <span className="flex items-center gap-3">
                      <span className="w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0"
                        style={selected ? { borderColor: "oklch(0.53 0.12 183)", background: "oklch(0.53 0.12 183)" } : { borderColor: "#cbd5e1" }}>
                        {selected && <span className="w-2 h-2 rounded-full bg-white" />}
                      </span>
                      {opt.text}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* MCQ navigation */}
            <div className="flex items-center justify-between pt-2">
              <button onClick={() => setCurrentQ((n) => Math.max(0, n - 1))} disabled={currentQ === 0}
                className="flex items-center gap-2 px-4 py-2 rounded-xl border border-slate-200 text-sm font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-40">
                <ChevronLeft className="w-4 h-4" /> Previous
              </button>

              {/* Dot navigation */}
              <div className="flex gap-1.5">
                {mcqQuestions.map((_, i) => (
                  <button key={i} onClick={() => setCurrentQ(i)}
                    className="w-2.5 h-2.5 rounded-full transition-all"
                    style={{ background: i === currentQ ? "oklch(0.28 0.09 255)" : mcqAnswers.find((a) => a.questionId === mcqQuestions[i].id) ? "oklch(0.53 0.12 183)" : "#e2e8f0" }} />
                ))}
              </div>

              {currentQ < mcqQuestions.length - 1 ? (
                <button onClick={() => setCurrentQ((n) => n + 1)}
                  className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold text-white"
                  style={{ background: "oklch(0.28 0.09 255)" }}>
                  Next <ChevronRight className="w-4 h-4" />
                </button>
              ) : hasTheory ? (
                <button onClick={() => setShowTheory(true)}
                  className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold text-white"
                  style={{ background: "oklch(0.53 0.12 183)" }}>
                  <BookOpen className="w-4 h-4" /> Theory Section
                </button>
              ) : (
                <button onClick={handleSubmit}
                  className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold text-white"
                  style={{ background: "oklch(0.53 0.12 183)" }}>
                  <CheckCircle2 className="w-4 h-4" /> Submit
                </button>
              )}
            </div>
          </div>
        )}

        {/* Theory section */}
        {inTheoryPhase && (
          <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-4">
            {hasMCQ && (
              <button onClick={() => setShowTheory(false)}
                className="flex items-center gap-1 text-xs text-slate-500 hover:text-slate-700 mb-2">
                <ChevronLeft className="w-3.5 h-3.5" /> Back to MCQ
              </button>
            )}
            <div>
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-1">Theory Question</p>
              <p className="text-slate-800 font-medium text-base leading-relaxed">{theoryPrompt}</p>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5">Your Answer</label>
              <textarea value={theoryAnswer} onChange={(e) => setTheoryAnswer(e.target.value)}
                rows={8} placeholder="Write your answer here…"
                className="w-full border border-slate-200 rounded-xl px-4 py-3 text-sm resize-none focus:outline-none focus:ring-2"
                style={{ "--tw-ring-color": "oklch(0.53 0.12 183)" } as React.CSSProperties} />
              <p className="text-xs text-slate-400 mt-1">{theoryAnswer.trim().split(/\s+/).filter(Boolean).length} words</p>
            </div>
            <button onClick={handleSubmit} disabled={!canSubmit}
              className="w-full py-3 rounded-xl text-sm font-bold text-white disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              style={{ background: "oklch(0.53 0.12 183)" }}>
              <CheckCircle2 className="w-4 h-4" /> Submit Test
            </button>
          </div>
        )}

        {/* Pure MCQ submit (no theory) */}
        {inMCQPhase && !hasTheory && currentQ === mcqQuestions.length - 1 && (
          <div className="bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 flex items-center justify-between gap-3">
            <p className="text-sm text-amber-800">
              {answeredCount < mcqQuestions.length
                ? `${mcqQuestions.length - answeredCount} question(s) unanswered.`
                : "All questions answered — ready to submit."}
            </p>
            <button onClick={handleSubmit}
              className="px-4 py-2 rounded-xl text-sm font-bold text-white shrink-0"
              style={{ background: "oklch(0.53 0.12 183)" }}>
              Submit
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
