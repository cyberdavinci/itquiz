"use client";
import { useState } from "react";
import { Plus, BookOpen, Trash2, ChevronDown, ChevronUp } from "lucide-react";

type QType = "mcq" | "short";

interface Question {
  id: number;
  text: string;
  type: QType;
  course: string;
  options?: string[];
  answer?: string;
}

export default function QuestionBank() {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [expanded, setExpanded] = useState<number | null>(null);
  const [filter, setFilter] = useState("all");

  const courses = ["all", ...Array.from(new Set(questions.map((q) => q.course)))];
  const filtered = questions.filter((q) => filter === "all" || q.course === filter);

  function remove(id: number) {
    setQuestions((qs) => qs.filter((q) => q.id !== id));
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight" style={{ color: "oklch(0.2 0.03 248)" }}>Question Bank</h1>
          <p className="text-slate-500 text-sm mt-1">{questions.length} questions across all courses</p>
        </div>
        <button className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold text-white"
          style={{ background: "oklch(0.53 0.12 183)" }}>
          <Plus className="w-4 h-4" /> Add Question
        </button>
      </div>

      {/* Filter */}
      <div className="flex gap-2 flex-wrap">
        {courses.map((c) => (
          <button key={c} onClick={() => setFilter(c)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize transition-all border ${filter === c ? "text-white border-transparent" : "border-slate-200 text-slate-500 bg-white hover:bg-slate-50"}`}
            style={filter === c ? { background: "oklch(0.28 0.09 255)" } : {}}>
            {c === "all" ? "All Courses" : c}
          </button>
        ))}
      </div>

      <div className="space-y-3">
        {filtered.map((q) => (
          <div key={q.id} className="bg-white rounded-xl border border-slate-200 overflow-hidden">
            <div className="flex items-start gap-3 px-5 py-4">
              <div className={`shrink-0 mt-0.5 px-2 py-0.5 rounded text-xs font-bold ${q.type === "mcq" ? "bg-purple-50 text-purple-700" : "bg-amber-50 text-amber-700"}`}>
                {q.type === "mcq" ? "MCQ" : "Short"}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-slate-800 font-medium text-sm leading-relaxed">{q.text}</p>
                <p className="text-xs text-slate-400 mt-1">{q.course}</p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button onClick={() => setExpanded(expanded === q.id ? null : q.id)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100">
                  {expanded === q.id ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                </button>
                <button onClick={() => remove(q.id)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            {expanded === q.id && q.type === "mcq" && q.options && (
              <div className="px-5 pb-4 border-t border-slate-100 pt-3">
                <p className="text-xs text-slate-400 font-semibold uppercase tracking-wide mb-2">Options</p>
                <div className="grid grid-cols-2 gap-2">
                  {q.options.map((opt) => (
                    <div key={opt}
                      className={`px-3 py-2 rounded-lg text-xs border font-medium ${opt === q.answer ? "border-green-300 bg-green-50 text-green-700" : "border-slate-200 text-slate-600"}`}>
                      {opt === q.answer && "✓ "}{opt}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {expanded === q.id && q.type === "short" && (
              <div className="px-5 pb-4 border-t border-slate-100 pt-3">
                <p className="text-xs text-slate-400 font-semibold uppercase tracking-wide mb-1">Answer type</p>
                <p className="text-sm text-slate-500">Free-text — flagged for manual review after submission.</p>
              </div>
            )}
          </div>
        ))}

        {filtered.length === 0 && (
          <div className="flex flex-col items-center justify-center py-16 text-slate-400">
            <BookOpen className="w-10 h-10 mb-3 text-slate-300" />
            <p className="font-medium">No questions for this course yet</p>
            <p className="text-sm mt-1">Click "Add Question" to create one.</p>
          </div>
        )}
      </div>
    </div>
  );
}
