import { useEffect, useState } from "react";
import { useParams, Navigate, Link } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { getQuestions, saveQuizResult } from "@/lib/supabase-helpers";
import { Button } from "@/components/ui/button";
import { CheckCircle, XCircle, ArrowRight, RotateCcw } from "lucide-react";

interface Question {
  id: string;
  question_text: string;
  option_a: string;
  option_b: string;
  option_c: string;
  option_d: string;
  correct_option: string;
}

interface AnswerRecord {
  questionId: string;
  selected: string;
  correct: string;
  isCorrect: boolean;
}

export default function Quiz() {
  const { category, level } = useParams<{ category: string; level: string }>();
  const { user, loading: authLoading } = useAuth();
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [answers, setAnswers] = useState<AnswerRecord[]>([]);
  const [finished, setFinished] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const levelNum = parseInt(level || "1");
  const cat = category || "english";

  useEffect(() => {
    async function load() {
      setLoading(true);
      const { data } = await getQuestions(cat, levelNum);
      setQuestions(data || []);
      setLoading(false);
    }
    load();
  }, [cat, levelNum]);

  if (authLoading) return <div className="flex min-h-[60vh] items-center justify-center text-muted-foreground">Loading...</div>;
  if (!user) return <Navigate to="/login" />;

  const currentQuestion = questions[currentIndex];
  const correctCount = answers.filter(a => a.isCorrect).length;
  const incorrectCount = answers.filter(a => !a.isCorrect).length;

  const handleSelect = (option: string) => {
    if (selected) return; // already answered
    setSelected(option);
  };

  const handleNext = async () => {
    if (!selected || !currentQuestion) return;

    const record: AnswerRecord = {
      questionId: currentQuestion.id,
      selected,
      correct: currentQuestion.correct_option,
      isCorrect: selected === currentQuestion.correct_option,
    };
    const newAnswers = [...answers, record];
    setAnswers(newAnswers);
    setSelected(null);

    if (currentIndex + 1 >= questions.length) {
      // Quiz complete — save results
      setFinished(true);
      setSaving(true);
      const correct = newAnswers.filter(a => a.isCorrect).length;
      const incorrect = newAnswers.filter(a => !a.isCorrect).length;
      await saveQuizResult(user.id, cat, levelNum, correct, incorrect, newAnswers);
      setSaving(false);
    } else {
      setCurrentIndex(currentIndex + 1);
    }
  };

  if (loading) {
    return <div className="flex min-h-[60vh] items-center justify-center text-muted-foreground">Loading questions...</div>;
  }

  if (questions.length === 0) {
    return (
      <div className="container mx-auto flex min-h-[60vh] flex-col items-center justify-center px-4 text-center">
        <h2 className="font-display text-2xl font-bold">No Questions Yet</h2>
        <p className="mt-2 text-muted-foreground">
          This level doesn't have questions yet. Check back soon!
        </p>
        <Link to="/dashboard" className="mt-4">
          <Button>Back to Dashboard</Button>
        </Link>
      </div>
    );
  }

  // ---- RESULTS SCREEN ----
  if (finished) {
    return (
      <div className="container mx-auto px-4 py-10">
        <div className="mx-auto max-w-2xl rounded-2xl bg-card p-8 shadow-elevated">
          <h1 className="text-center font-display text-3xl font-bold">Quiz Complete!</h1>
          <p className="mt-1 text-center text-muted-foreground capitalize">
            {cat} — Level {levelNum}
          </p>

          {/* Score Summary */}
          <div className="mt-6 grid grid-cols-2 gap-4">
            <div className="rounded-xl bg-accent p-4 text-center">
              <CheckCircle className="mx-auto h-8 w-8 text-primary" />
              <p className="mt-2 font-display text-2xl font-bold text-primary">{correctCount}</p>
              <p className="text-sm text-muted-foreground">Correct</p>
            </div>
            <div className="rounded-xl bg-destructive/10 p-4 text-center">
              <XCircle className="mx-auto h-8 w-8 text-destructive" />
              <p className="mt-2 font-display text-2xl font-bold text-destructive">{incorrectCount}</p>
              <p className="text-sm text-muted-foreground">Incorrect</p>
            </div>
          </div>

          {/* Detailed Answers */}
          <h2 className="mt-8 font-display text-xl font-semibold">Answer Review</h2>
          <div className="mt-4 space-y-4">
            {answers.map((ans, i) => {
              const q = questions[i];
              return (
                <div key={ans.questionId} className={`rounded-lg border p-4 ${ans.isCorrect ? "border-primary/30 bg-accent/50" : "border-destructive/30 bg-destructive/5"}`}>
                  <p className="font-medium">
                    {i + 1}. {q.question_text}
                  </p>
                  <div className="mt-2 grid grid-cols-2 gap-2 text-sm">
                    {(["A", "B", "C", "D"] as const).map(opt => {
                      const optionText = q[`option_${opt.toLowerCase()}` as keyof Question] as string;
                      const isCorrect = opt === ans.correct;
                      const isSelected = opt === ans.selected;
                      return (
                        <div
                          key={opt}
                          className={`rounded-md px-3 py-2 ${
                            isCorrect ? "bg-primary/15 font-semibold text-primary" :
                            isSelected && !ans.isCorrect ? "bg-destructive/15 text-destructive line-through" :
                            "bg-muted"
                          }`}
                        >
                          {opt}. {optionText}
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Actions */}
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to={`/quiz/${cat}/${levelNum}`} onClick={() => window.location.reload()}>
              <Button variant="outline" className="gap-2">
                <RotateCcw className="h-4 w-4" /> Retry Level
              </Button>
            </Link>
            {levelNum < 5 && (
              <Link to={`/quiz/${cat}/${levelNum + 1}`}>
                <Button className="gap-2">
                  Next Level <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            )}
            <Link to="/dashboard">
              <Button variant="ghost">Back to Dashboard</Button>
            </Link>
          </div>
          {saving && <p className="mt-4 text-sm text-muted-foreground">Saving results...</p>}
        </div>
      </div>
    );
  }

  // ---- QUIZ QUESTION SCREEN ----
  const options = [
    { key: "A", text: currentQuestion.option_a },
    { key: "B", text: currentQuestion.option_b },
    { key: "C", text: currentQuestion.option_c },
    { key: "D", text: currentQuestion.option_d },
  ];

  return (
    <div className="container mx-auto px-4 py-10">
      <div className="mx-auto max-w-2xl">
        {/* Progress bar */}
        <div className="mb-2 flex items-center justify-between text-sm text-muted-foreground">
          <span className="capitalize">{cat} — Level {levelNum}</span>
          <span>{currentIndex + 1} / {questions.length}</span>
        </div>
        <div className="mb-6 h-2 w-full overflow-hidden rounded-full bg-muted">
          <div
            className="h-full rounded-full bg-primary transition-all"
            style={{ width: `${((currentIndex + 1) / questions.length) * 100}%` }}
          />
        </div>

        {/* Question */}
        <div className="rounded-2xl bg-card p-8 shadow-elevated">
          <h2 className="font-display text-xl font-bold">
            Question {currentIndex + 1}
          </h2>
          <p className="mt-3 text-lg">{currentQuestion.question_text}</p>

          {/* Options */}
          <div className="mt-6 space-y-3">
            {options.map(opt => {
              let optionClass = "cursor-pointer border-2 rounded-xl p-4 transition-all hover:border-primary/50";
              if (selected) {
                if (opt.key === currentQuestion.correct_option) {
                  optionClass = "border-2 rounded-xl p-4 border-primary bg-primary/10";
                } else if (opt.key === selected) {
                  optionClass = "border-2 rounded-xl p-4 border-destructive bg-destructive/10";
                } else {
                  optionClass = "border-2 rounded-xl p-4 opacity-50";
                }
              } else if (opt.key === selected) {
                optionClass = "border-2 rounded-xl p-4 border-primary bg-primary/10";
              }

              return (
                <button
                  key={opt.key}
                  onClick={() => handleSelect(opt.key)}
                  className={`${optionClass} block w-full text-left`}
                  disabled={!!selected}
                >
                  <span className="font-semibold text-primary">{opt.key}.</span>{" "}
                  {opt.text}
                </button>
              );
            })}
          </div>

          {/* Next Button */}
          {selected && (
            <div className="mt-6 flex justify-end">
              <Button onClick={handleNext} className="gap-2">
                {currentIndex + 1 >= questions.length ? "Finish Quiz" : "Next"} <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
