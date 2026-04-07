import { Link } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { BookOpen, Calculator, Brain, ArrowRight } from "lucide-react";

export default function Index() {
  const { user } = useAuth();

  return (
    <div className="flex flex-col">
      {/* Hero Section */}
      <section className="gradient-hero px-4 py-20 text-primary-foreground md:py-32">
        <div className="container mx-auto text-center">
          <h1 className="font-display text-4xl font-bold md:text-6xl">
            Master English & Math
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-lg opacity-90">
            Challenge yourself with curated quizzes across 5 levels. Track your progress and become a QuizMaster!
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            {user ? (
              <Link to="/dashboard">
                <Button size="lg" variant="secondary" className="gap-2 font-display font-semibold">
                  Go to Dashboard <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            ) : (
              <>
                <Link to="/signup">
                  <Button size="lg" variant="secondary" className="gap-2 font-display font-semibold">
                    Get Started <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
                <Link to="/login">
                  <Button size="lg" variant="outline" className="gap-2 border-primary-foreground/30 font-display font-semibold text-primary-foreground hover:bg-primary-foreground/10">
                    Login
                  </Button>
                </Link>
              </>
            )}
          </div>
        </div>
      </section>

      {/* Categories Preview */}
      <section className="container mx-auto px-4 py-16">
        <h2 className="text-center font-display text-3xl font-bold">Choose Your Subject</h2>
        <p className="mx-auto mt-2 max-w-md text-center text-muted-foreground">
          Two categories, five levels each, and 20 questions per level.
        </p>
        <div className="mt-10 grid gap-6 md:grid-cols-2">
          <CategoryCard
            title="English"
            description="Grammar, vocabulary, reading comprehension and more"
            icon={<BookOpen className="h-8 w-8" />}
            gradient="gradient-english"
          />
          <CategoryCard
            title="Mathematics"
            description="Arithmetic, algebra, geometry and problem solving"
            icon={<Calculator className="h-8 w-8" />}
            gradient="gradient-math"
          />
        </div>
      </section>

      {/* How it works */}
      <section className="bg-muted/50 px-4 py-16">
        <div className="container mx-auto">
          <h2 className="text-center font-display text-3xl font-bold">How It Works</h2>
          <div className="mt-10 grid gap-8 md:grid-cols-3">
            <StepCard step={1} title="Sign Up" desc="Create your free account in seconds" />
            <StepCard step={2} title="Take Quizzes" desc="Pick a subject and level, answer 20 questions" />
            <StepCard step={3} title="Track Progress" desc="Review your results and improve" />
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t bg-card px-4 py-8">
        <div className="container mx-auto flex items-center justify-between text-sm text-muted-foreground">
          <div className="flex items-center gap-2 font-display font-semibold text-foreground">
            <Brain className="h-5 w-5 text-primary" /> QuizMaster
          </div>
          <p>© {new Date().getFullYear()} QuizMaster. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}

function CategoryCard({ title, description, icon, gradient }: { title: string; description: string; icon: React.ReactNode; gradient: string }) {
  return (
    <div className={`${gradient} rounded-2xl p-8 text-primary-foreground shadow-elevated transition-transform hover:scale-[1.02]`}>
      <div className="mb-4">{icon}</div>
      <h3 className="font-display text-2xl font-bold">{title}</h3>
      <p className="mt-2 opacity-90">{description}</p>
    </div>
  );
}

function StepCard({ step, title, desc }: { step: number; title: string; desc: string }) {
  return (
    <div className="rounded-xl bg-card p-6 text-center shadow-card">
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-primary font-display text-lg font-bold text-primary-foreground">
        {step}
      </div>
      <h3 className="mt-4 font-display text-lg font-semibold">{title}</h3>
      <p className="mt-2 text-sm text-muted-foreground">{desc}</p>
    </div>
  );
}
