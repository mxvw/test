import { Link, Navigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { BookOpen, Calculator, ArrowRight, Trophy } from "lucide-react";

export default function Dashboard() {
  const { user, loading } = useAuth();

  if (loading) return <div className="flex min-h-[60vh] items-center justify-center text-muted-foreground">Loading...</div>;
  if (!user) return <Navigate to="/login" />;

  return (
    <div className="container mx-auto px-4 py-10">
      <h1 className="font-display text-3xl font-bold">Dashboard</h1>
      <p className="mt-1 text-muted-foreground">Pick a subject and start quizzing!</p>

      <div className="mt-8 grid gap-6 md:grid-cols-2">
        {/* English Card */}
        <SubjectCard
          title="English"
          description="Grammar, vocabulary, and reading"
          icon={<BookOpen className="h-8 w-8" />}
          gradient="gradient-english"
          linkBase="/quiz/english"
        />
        {/* Math Card */}
        <SubjectCard
          title="Mathematics"
          description="Numbers, algebra, and geometry"
          icon={<Calculator className="h-8 w-8" />}
          gradient="gradient-math"
          linkBase="/quiz/math"
        />
      </div>

      {/* Level Selection */}
      <div className="mt-12">
        <h2 className="font-display text-2xl font-bold">English Levels</h2>
        <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-5">
          {[1, 2, 3, 4, 5].map(level => (
            <LevelCard key={level} category="english" level={level} />
          ))}
        </div>
      </div>

      <div className="mt-10">
        <h2 className="font-display text-2xl font-bold">Mathematics Levels</h2>
        <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-5">
          {[1, 2, 3, 4, 5].map(level => (
            <LevelCard key={level} category="math" level={level} />
          ))}
        </div>
      </div>
    </div>
  );
}

function SubjectCard({ title, description, icon, gradient, linkBase }: {
  title: string; description: string; icon: React.ReactNode; gradient: string; linkBase: string;
}) {
  return (
    <Link to={`${linkBase}/1`} className={`${gradient} block rounded-2xl p-8 text-primary-foreground shadow-elevated transition-transform hover:scale-[1.02]`}>
      <div className="mb-3">{icon}</div>
      <h3 className="font-display text-2xl font-bold">{title}</h3>
      <p className="mt-1 opacity-90">{description}</p>
      <div className="mt-4 flex items-center gap-1 text-sm font-medium opacity-80">
        Start Level 1 <ArrowRight className="h-4 w-4" />
      </div>
    </Link>
  );
}

function LevelCard({ category, level }: { category: string; level: number }) {
  return (
    <Link
      to={`/quiz/${category}/${level}`}
      className="flex flex-col items-center rounded-xl bg-card p-5 shadow-card transition-all hover:shadow-elevated hover:-translate-y-1"
    >
      <Trophy className="h-6 w-6 text-primary" />
      <span className="mt-2 font-display text-lg font-bold">Level {level}</span>
      <span className="text-xs text-muted-foreground">20 Questions</span>
    </Link>
  );
}
