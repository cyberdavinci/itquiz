'use client';
import { useState } from 'react';
import { ChevronLeft, ChevronRight, CheckCircle2, Clock, BookOpen } from 'lucide-react';

const QUESTIONS = [
  {
    text: 'Which keyword declares a block-scoped variable in JavaScript?',
    options: ['var', 'let', 'const', 'function'],
    correct: 'let',
  },
  {
    text: 'What does the === operator do?',
    options: ['Assigns a value', 'Compares value only', 'Compares value AND type', 'Declares a variable'],
    correct: 'Compares value AND type',
  },
  {
    text: 'What will console.log(typeof null) output?',
    options: ['"null"', '"object"', '"undefined"', '"string"'],
    correct: '"object"',
  },
  {
    text: 'Which method adds an element to the end of an array?',
    options: ['push()', 'pop()', 'shift()', 'splice()'],
    correct: 'push()',
  },
  {
    text: 'What is the output of: console.log(2 + \'2\')?',
    options: ['4', '22', '"4"', 'Error'],
    correct: '22',
  },
];

export default function QuizPage() {
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [submitted, setSubmitted] = useState(false);

  const timeLeft = 1800;
  const minutes = Math.floor(timeLeft / 60).toString().padStart(2, '0');
  const seconds = (timeLeft % 60).toString().padStart(2, '0');
  const progress = ((currentQuestion) / QUESTIONS.length) * 100;
  const question = QUESTIONS[currentQuestion];
  const isLast = currentQuestion === QUESTIONS.length - 1;
  const isFirst = currentQuestion === 0;

  function selectAnswer(opt: string) {
    setAnswers(prev => ({ ...prev, [currentQuestion]: opt }));
  }

  if (submitted) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6" style={{ background: '#F8FAFC' }}>
        <div className="w-full max-w-lg bg-white border border-slate-200 rounded-xl p-8 flex flex-col items-center gap-6 text-center shadow-sm">
          <div
            className="w-16 h-16 rounded-full flex items-center justify-center"
            style={{ background: 'oklch(0.53 0.12 183)' }}
          >
            <CheckCircle2 size={32} className="text-white" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-slate-800">Quiz Submitted!</h2>
            <p className="text-slate-500 mt-2 text-sm leading-relaxed">
              Your answers have been recorded. Results will be available after grading.
            </p>
          </div>
          <div className="w-full rounded-xl border border-slate-100 bg-slate-50 p-4 text-left divide-y divide-slate-100">
            <div className="flex justify-between py-2.5 text-sm">
              <span className="text-slate-500">Questions answered</span>
              <span className="font-semibold text-slate-800">{Object.keys(answers).length} / {QUESTIONS.length}</span>
            </div>
            <div className="flex justify-between py-2.5 text-sm">
              <span className="text-slate-500">Grading method</span>
              <span className="font-semibold text-slate-800">MCQ auto-graded</span>
            </div>
            <div className="flex justify-between py-2.5 text-sm">
              <span className="text-slate-500">Time limit</span>
              <span className="font-semibold text-slate-800 flex items-center gap-1"><Clock size={13} /> 30:00</span>
            </div>
          </div>
          <a
            href="/dashboard/student/assignments"
            className="px-6 py-2.5 rounded-xl text-sm font-semibold border border-slate-200 text-slate-600 hover:bg-slate-50 transition-colors"
          >
            ← Back to Assignments
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen" style={{ background: '#F8FAFC' }}>
      {/* Header */}
      <div className="bg-white border-b border-slate-200 px-6 py-4">
        <div className="max-w-2xl mx-auto">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h1 className="text-base font-bold" style={{ color: 'oklch(0.28 0.09 255)' }}>
                JavaScript Basics Quiz
              </h1>
              <p className="text-xs text-slate-400 flex items-center gap-1 mt-0.5">
                <BookOpen size={11} /> Assignment: JavaScript Fundamentals
              </p>
            </div>
            <div className="flex items-center gap-4">
              <span className="flex items-center gap-1.5 text-sm font-medium text-slate-600">
                <Clock size={14} style={{ color: 'oklch(0.53 0.12 183)' }} />
                {minutes}:{seconds} remaining
              </span>
              <span
                className="text-xs font-bold px-3 py-1.5 rounded-lg text-white"
                style={{ background: 'oklch(0.28 0.09 255)' }}
              >
                Q{currentQuestion + 1} of {QUESTIONS.length}
              </span>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-500"
              style={{ width: `${progress}%`, background: 'oklch(0.53 0.12 183)' }}
            />
          </div>
          <div className="flex justify-between text-xs text-slate-400 mt-1">
            <span>{currentQuestion} of {QUESTIONS.length} answered</span>
            <span>{Math.round(progress)}% complete</span>
          </div>
        </div>
      </div>

      {/* Question Area */}
      <div className="max-w-2xl mx-auto px-6 py-8 flex flex-col gap-6">
        <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm">
          <div className="flex items-start gap-3 mb-6">
            <span
              className="shrink-0 w-8 h-8 rounded-lg flex items-center justify-center text-xs font-black text-white"
              style={{ background: 'oklch(0.28 0.09 255)' }}
            >
              {currentQuestion + 1}
            </span>
            <p className="text-slate-800 font-medium text-base leading-relaxed pt-1">
              {question.text}
            </p>
          </div>

          <div className="flex flex-col gap-3">
            {question.options.map((opt) => {
              const selected = answers[currentQuestion] === opt;
              return (
                <button
                  key={opt}
                  onClick={() => selectAnswer(opt)}
                  className="w-full text-left px-4 py-3.5 rounded-xl border-2 text-sm font-medium transition-all duration-150"
                  style={
                    selected
                      ? {
                          borderColor: 'oklch(0.53 0.12 183)',
                          background: 'oklch(0.97 0.03 183)',
                          color: 'oklch(0.28 0.09 255)',
                        }
                      : {
                          borderColor: '#e2e8f0',
                          background: 'white',
                          color: '#475569',
                        }
                  }
                >
                  <span className="flex items-center gap-3">
                    <span
                      className="w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0"
                      style={
                        selected
                          ? { borderColor: 'oklch(0.53 0.12 183)', background: 'oklch(0.53 0.12 183)' }
                          : { borderColor: '#cbd5e1' }
                      }
                    >
                      {selected && <span className="w-2 h-2 rounded-full bg-white" />}
                    </span>
                    {opt}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Navigation */}
        <div className="flex items-center justify-between">
          <button
            onClick={() => setCurrentQuestion(q => Math.max(0, q - 1))}
            disabled={isFirst}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          >
            <ChevronLeft size={16} /> Previous
          </button>

          <div className="flex gap-1">
            {QUESTIONS.map((_, i) => (
              <button
                key={i}
                onClick={() => setCurrentQuestion(i)}
                className="w-2.5 h-2.5 rounded-full transition-all"
                style={{
                  background:
                    i === currentQuestion
                      ? 'oklch(0.28 0.09 255)'
                      : answers[i]
                      ? 'oklch(0.53 0.12 183)'
                      : '#e2e8f0',
                }}
              />
            ))}
          </div>

          {isLast ? (
            <button
              onClick={() => setSubmitted(true)}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold text-white transition-colors"
              style={{ background: 'oklch(0.53 0.12 183)' }}
            >
              <CheckCircle2 size={16} /> Submit Quiz
            </button>
          ) : (
            <button
              onClick={() => setCurrentQuestion(q => Math.min(QUESTIONS.length - 1, q + 1))}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold text-white transition-colors"
              style={{ background: 'oklch(0.28 0.09 255)' }}
            >
              Next <ChevronRight size={16} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
