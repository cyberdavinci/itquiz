'use client';
import { useState, useMemo, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import {
  ChevronLeft, ChevronRight, SkipForward, Save, Lock,
  FileCode, Eye, Flag, User, Download, CheckCircle2,
  FileText, ClipboardList
} from "lucide-react";
import { useAuthStore } from "@/lib/auth";
import { useDataStore, type Submission, type Assignment } from "@/lib/data";

type TabType = 'preview' | 'code' | 'download';

function gradeBadge(total: number) {
  if (total >= 70) return { label: 'A', color: 'bg-emerald-100 text-emerald-700' };
  if (total >= 60) return { label: 'B', color: 'bg-blue-100 text-blue-700' };
  if (total >= 50) return { label: 'C', color: 'bg-yellow-100 text-yellow-700' };
  return { label: 'F', color: 'bg-red-100 text-red-700' };
}

function formatDate(iso: string) {
  const d = new Date(iso);
  return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
}

function initials(name: string) {
  return name.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase();
}

export default function TeacherGrading() {
  const router = useRouter();
  const authUser = useAuthStore((s) => s.user);
  const { users, assignments, submissions, grades, modules, addGrade } = useDataStore();

  // Submissions that are submitted but not yet graded
  const ungradedSubmissions = useMemo(() => {
    const gradedIds = new Set(grades.map((g) => g.submissionId));
    return submissions.filter((s) => !gradedIds.has(s.id));
  }, [submissions, grades]);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [layout, setLayout] = useState(0);
  const [css, setCss] = useState(0);
  const [quality, setQuality] = useState(0);
  const [theoryScore, setTheoryScore] = useState(0);
  const [comments, setComments] = useState('');
  const [activeTab, setActiveTab] = useState<TabType>('preview');
  const [activeFile, setActiveFile] = useState(0);
  const [codeContent, setCodeContent] = useState('');
  const [codeLoading, setCodeLoading] = useState(false);
  const [codeError, setCodeError] = useState('');

  const submission = ungradedSubmissions[currentIndex];
  const assignment: Assignment | undefined = submission
    ? assignments.find((a) => a.id === submission.assignmentId)
    : undefined;
  const student = submission ? users.find((u) => u.id === submission.studentId) : undefined;
  const moduleInfo = assignment ? modules.find((m) => m.id === assignment.moduleId) : undefined;

  const isPractical = assignment?.type === 'practical';
  const isTest = assignment && assignment.type !== 'practical';
  const hasTheory = assignment?.type === 'theory' || assignment?.type === 'mixed';

  const total = isPractical
    ? Math.min(layout + css + quality, assignment?.maxScore ?? 100)
    : isTest
      ? Math.min((submission?.mcqScore ?? 0) + theoryScore, assignment?.maxScore ?? 100)
      : 0;
  const badge = gradeBadge(total);

  function resetForm() {
    setLayout(0);
    setCss(0);
    setQuality(0);
    setTheoryScore(0);
    setComments('');
    setActiveTab('preview');
    setActiveFile(0);
  }

  function goTo(index: number) {
    setCurrentIndex(index);
    resetForm();
  }

  function handleSave() {
    if (!submission) return;
    addGrade({
      submissionId: submission.id,
      rubric: isPractical
        ? { layout, css, quality }
        : { mcq: submission.mcqScore, theory: theoryScore },
      totalScore: total,
      feedback: comments,
      gradedBy: authUser?.id ?? 'u2',
    });
    toast.success(`Grade saved for ${student?.name ?? 'student'}`);
    setTimeout(() => {
      if (currentIndex < ungradedSubmissions.length - 1) {
        goTo(currentIndex + 1);
      } else {
        router.push('/dashboard/teacher/assignments');
      }
    }, 400);
  }

  const submissionFiles = submission?.files ?? [];
  const fileNames = submissionFiles.map((f) => f.name);
  const activeFileObj = submissionFiles[activeFile];

  const TEXT_EXT = /\.(html|htm|css|js|jsx|ts|tsx|json|xml|svg|txt|md|csv)$/i;

  useEffect(() => {
    setCodeContent('');
    setCodeError('');
    if (activeTab !== 'code' || !activeFileObj) return;
    if (!activeFileObj.url) {
      setCodeError('This file was not stored as downloadable content.');
      return;
    }
    if (!TEXT_EXT.test(activeFileObj.name)) {
      setCodeError('Preview is only available for text-based files. Use the Download tab.');
      return;
    }
    let cancelled = false;
    setCodeLoading(true);
    fetch(activeFileObj.url)
      .then((r) => {
        if (!r.ok) throw new Error('Failed to load file');
        return r.text();
      })
      .then((text) => {
        if (!cancelled) setCodeContent(text);
      })
      .catch((err) => {
        if (!cancelled) setCodeError(err?.message ?? 'Failed to load file');
      })
      .finally(() => {
        if (!cancelled) setCodeLoading(false);
      });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab, activeFile, submission?.id]);

  if (ungradedSubmissions.length === 0) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center text-slate-400">
        <ClipboardList className="w-12 h-12 mb-4 text-slate-300" />
        <p className="font-medium text-lg text-slate-600">No submissions to grade</p>
        <p className="text-sm mt-1">All caught up — new submissions will appear here.</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen" style={{ background: '#F8FAFC' }}>
      {/* Top Bar */}
      <div className="bg-white border-b border-slate-200 px-6 py-3 flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2 text-sm text-slate-500">
            <span>Assignments</span>
            <ChevronRight size={14} />
            <span className="font-semibold" style={{ color: 'oklch(0.28 0.09 255)' }}>
              {assignment?.title ?? 'Grading Queue'}
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            {moduleInfo?.code ?? '—'} · {ungradedSubmissions.length} remaining
          </p>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-sm text-slate-600 font-medium">{currentIndex + 1} / {ungradedSubmissions.length}</span>
          <button onClick={() => goTo(Math.max(0, currentIndex - 1))} disabled={currentIndex === 0}
            className="flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 text-sm text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed">
            <ChevronLeft size={15} /> Prev
          </button>
          <button onClick={() => goTo(Math.min(ungradedSubmissions.length - 1, currentIndex + 1))} disabled={currentIndex === ungradedSubmissions.length - 1}
            className="flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 text-sm text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed">
            Next <ChevronRight size={15} />
          </button>
          <button onClick={() => goTo(Math.min(ungradedSubmissions.length - 1, currentIndex + 1))}
            className="flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 text-sm text-slate-500 hover:bg-slate-50">
            <SkipForward size={15} /> Skip
          </button>
          <button onClick={handleSave}
            className="flex items-center gap-1 px-4 py-1.5 rounded-lg text-sm font-semibold text-white"
            style={{ background: 'oklch(0.53 0.12 183)' }}>
            <Save size={15} /> Save &amp; Next
          </button>
        </div>
      </div>

      {/* Split Pane */}
      <div className="flex h-[calc(100vh-72px)]">
        {/* LEFT: Submission Viewer 60% */}
        <div className="w-[60%] border-r border-slate-200 flex flex-col bg-white">
          {/* Tab Bar */}
          <div className="flex border-b border-slate-200 px-4 pt-3 gap-1">
            {([
              { key: 'preview',  label: 'Preview',  icon: Eye      },
              { key: 'code',     label: 'Code',     icon: FileCode },
              { key: 'download', label: 'Download', icon: Download },
            ] as { key: TabType; label: string; icon: React.ElementType }[]).map(({ key, label, icon: Icon }) => (
              <button
                key={key}
                onClick={() => setActiveTab(key)}
                className={`flex items-center gap-1.5 px-4 py-2 text-sm font-medium rounded-t-lg transition-colors ${
                  activeTab === key ? 'text-white' : 'text-slate-500 hover:text-slate-700 hover:bg-slate-50'
                }`}
                style={activeTab === key ? { background: 'oklch(0.28 0.09 255)' } : {}}
              >
                <Icon size={14} />{label}
              </button>
            ))}
          </div>

          <div className="flex-1 overflow-auto p-4">
            {isTest ? (
              <div className="space-y-4">
                {submission?.mcqScore !== undefined && (
                  <div className="bg-slate-50 border border-slate-200 rounded-xl p-4">
                    <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">MCQ Auto-Score</p>
                    <div className="flex items-end gap-3">
                      <span className="text-4xl font-black" style={{ color: 'oklch(0.28 0.09 255)' }}>{submission.mcqScore}%</span>
                      <span className="text-slate-500 text-sm mb-1">
                        {submission.answers?.filter((a) => {
                          const q = assignment?.questions?.find((q) => q.id === a.questionId);
                          return q?.options.find((o) => o.isCorrect)?.text === a.selected;
                        }).length ?? 0} / {assignment?.questions?.length ?? 0} correct
                      </span>
                    </div>
                  </div>
                )}
                {submission?.theoryAnswer && (
                  <div className="bg-white border border-slate-200 rounded-xl p-4">
                    <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">Theory Answer</p>
                    <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">{submission.theoryAnswer}</p>
                  </div>
                )}
                {submission?.note && (
                  <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 text-sm text-amber-800">
                    <strong>Student note:</strong> {submission.note}
                  </div>
                )}
              </div>
            ) : activeTab === 'download' ? (
              <div className="space-y-3">
                <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide">Submitted Files — click to download</p>
                {submissionFiles.length === 0 && (
                  <p className="text-sm text-slate-400">No files were submitted.</p>
                )}
                {submissionFiles.map((f) => (
                  <div key={f.name} className="flex items-center justify-between px-4 py-3 rounded-xl border border-slate-200 bg-white hover:bg-slate-50">
                    <div className="flex items-center gap-2">
                      <FileCode size={16} className="text-slate-400" />
                      <span className="text-sm font-mono font-medium text-slate-700">{f.name}</span>
                    </div>
                    {f.url ? (
                      <a href={f.url} target="_blank" rel="noreferrer" download
                        className="flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg text-white"
                        style={{ background: 'oklch(0.53 0.12 183)' }}>
                        <Download size={12} /> Download
                      </a>
                    ) : (
                      <span className="text-xs text-slate-400 italic">Preview only</span>
                    )}
                  </div>
                ))}
                <div className="mt-4 px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 text-xs text-slate-500">
                  <strong>Note:</strong> Web projects are shown on the Preview tab; individual folder files are not downloadable.
                </div>
              </div>
            ) : activeTab === 'preview' ? (
              <div className="flex flex-col gap-3 h-full">
                {submission?.previewUrl ? (
                  <div className="flex-1 min-h-0 rounded-xl border border-slate-200 overflow-hidden bg-white flex flex-col">
                    <div className="px-3 py-2 border-b border-slate-100 flex items-center justify-between bg-slate-50">
                      <span className="text-xs font-medium text-slate-500 flex items-center gap-1">
                        <Lock size={12} /> sandboxed preview
                      </span>
                      <a href={submission.previewUrl} target="_blank" rel="noreferrer" className="text-xs text-indigo-600 hover:underline">Open in new tab</a>
                    </div>
                    <iframe
                      src={submission.previewUrl}
                      sandbox="allow-scripts"
                      className="flex-1 w-full border-0"
                      title="Student project preview"
                    />
                  </div>
                ) : (
                  <div className="rounded-xl border border-slate-200 bg-slate-100 h-[200px] flex flex-col items-center justify-center gap-2 text-slate-500">
                    <Eye size={28} className="text-slate-400" />
                    <span className="font-medium text-sm">No live preview available</span>
                    <span className="text-xs text-center px-6">The student did not submit a deployable .zip preview.</span>
                  </div>
                )}
                <div className="rounded-xl border border-slate-200 bg-white p-4">
                  <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-2">Submitted Files</p>
                  <div className="flex flex-wrap gap-2">
                    {fileNames.map(f => (
                      <span key={f} className="flex items-center gap-1 text-xs px-2.5 py-1 rounded-md bg-slate-100 text-slate-600 font-mono">
                        <FileCode size={12} /> {f}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex flex-col gap-3">
                <div className="flex gap-1 flex-wrap">
                  {fileNames.map((f, i) => (
                    <button
                      key={f}
                      onClick={() => setActiveFile(i)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-mono font-medium border transition-colors ${
                        activeFile === i
                          ? 'border-transparent text-white'
                          : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                      }`}
                      style={activeFile === i ? { background: 'oklch(0.28 0.09 255)' } : {}}
                    >
                      {f}
                    </button>
                  ))}
                </div>
                {codeLoading ? (
                  <div className="rounded-xl border border-slate-200 bg-slate-50 p-6 text-sm text-slate-500">Loading file…</div>
                ) : codeError ? (
                  <div className="rounded-xl border border-slate-200 bg-slate-50 p-6 text-sm text-slate-500">{codeError}</div>
                ) : (
                  <pre className="rounded-xl bg-slate-900 text-emerald-300 text-xs p-4 overflow-auto font-mono leading-relaxed">
                    <code>{codeContent}</code>
                  </pre>
                )}
              </div>
            )}
          </div>
        </div>

        {/* RIGHT: Grading Panel 40% */}
        <div className="w-[40%] flex flex-col overflow-auto bg-white p-5 gap-4">
          {/* Student Info */}
          <div className="flex items-center gap-3 p-4 rounded-xl border border-slate-200 bg-slate-50">
            <div
              className="w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold text-white shrink-0"
              style={{ background: 'oklch(0.28 0.09 255)' }}
            >
              {student ? initials(student.name) : '?'}
            </div>
            <div>
              <p className="font-semibold text-slate-800">{student?.name ?? 'Unknown'}</p>
              <p className="text-xs text-slate-400 flex items-center gap-1"><User size={11} /> Submitted {submission ? formatDate(submission.submittedAt) : '—'}</p>
            </div>
            <div className={`ml-auto text-lg font-black px-3 py-1 rounded-lg ${badge.color}`}>
              {badge.label}
            </div>
          </div>

          {/* Rubric */}
          <div className="rounded-xl border border-slate-200 overflow-hidden">
            <div className="px-4 py-2.5 border-b border-slate-100" style={{ background: 'oklch(0.28 0.09 255)' }}>
              <p className="text-xs font-semibold text-white uppercase tracking-wide">Rubric</p>
            </div>
            <div className="divide-y divide-slate-100">
              {isPractical ? (
                <>
                  {([
                    { key: 'layout', label: 'Layout & Structure', max: 30, val: layout, set: setLayout },
                    { key: 'css', label: 'CSS Techniques', max: 40, val: css, set: setCss },
                    { key: 'quality', label: 'Code Quality', max: 30, val: quality, set: setQuality },
                  ] as { key: string; label: string; max: number; val: number; set: (n: number) => void }[]).map(({ key, label, max, val, set }) => (
                    <div key={key} className="flex items-center justify-between px-4 py-3">
                      <div>
                        <p className="text-sm text-slate-700">{label}</p>
                        <p className="text-xs text-slate-400">0 – {max} pts</p>
                      </div>
                      <input
                        type="number"
                        min={0}
                        max={max}
                        value={val}
                        onChange={(e) => set(Math.min(max, Math.max(0, parseInt(e.target.value) || 0)))}
                        className="w-16 text-center border border-slate-200 rounded-lg py-1.5 text-sm font-semibold focus:outline-none focus:ring-2"
                        style={{ '--tw-ring-color': 'oklch(0.53 0.12 183)' } as React.CSSProperties}
                      />
                    </div>
                  ))}
                </>
              ) : (
                <>
                  {submission?.mcqScore !== undefined && (
                    <div className="flex items-center justify-between px-4 py-3">
                      <div>
                        <p className="text-sm text-slate-700">MCQ Auto-Score</p>
                        <p className="text-xs text-slate-400">Already calculated</p>
                      </div>
                      <span className="text-sm font-bold text-slate-700">{submission.mcqScore}%</span>
                    </div>
                  )}
                  {hasTheory && (
                    <div className="flex items-center justify-between px-4 py-3">
                      <div>
                        <p className="text-sm text-slate-700">Theory Grade</p>
                        <p className="text-xs text-slate-400">0 – {assignment?.maxScore ?? 100} pts</p>
                      </div>
                      <input
                        type="number"
                        min={0}
                        max={assignment?.maxScore ?? 100}
                        value={theoryScore}
                        onChange={(e) => setTheoryScore(Math.min(assignment?.maxScore ?? 100, Math.max(0, parseInt(e.target.value) || 0)))}
                        className="w-16 text-center border border-slate-200 rounded-lg py-1.5 text-sm font-semibold focus:outline-none focus:ring-2"
                        style={{ '--tw-ring-color': 'oklch(0.53 0.12 183)' } as React.CSSProperties}
                      />
                    </div>
                  )}
                </>
              )}
              <div className="flex items-center justify-between px-4 py-3 bg-slate-50">
                <p className="text-sm font-bold text-slate-700">Total <span className="text-xs font-normal text-slate-400 ml-1">Pass: {assignment?.passMark ?? 50}/{assignment?.maxScore ?? 100}</span></p>
                <span className="text-sm font-black px-3 py-1 rounded-lg" style={{ color: 'oklch(0.28 0.09 255)' }}>
                  {total} / {assignment?.maxScore ?? 100}
                </span>
              </div>
            </div>
          </div>

          {/* Comments */}
          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5">
              Feedback
            </label>
            <textarea
              value={comments}
              onChange={(e) => setComments(e.target.value)}
              placeholder="Feedback for student..."
              rows={4}
              className="w-full border border-slate-200 rounded-xl p-3 text-sm text-slate-700 resize-none focus:outline-none focus:ring-2"
              style={{ '--tw-ring-color': 'oklch(0.53 0.12 183)' } as React.CSSProperties}
            />
          </div>

          {/* Save */}
          <button onClick={handleSave}
            className="w-full py-2.5 rounded-xl text-sm font-bold text-white flex items-center justify-center gap-2"
            style={{ background: 'oklch(0.53 0.12 183)' }}
          >
            <Save size={16} /> Save Grade
          </button>
          <button className="flex items-center justify-center gap-1 text-xs text-rose-500 hover:underline mx-auto">
            <Flag size={12} /> Flag for Review
          </button>
        </div>
      </div>
    </div>
  );
}
