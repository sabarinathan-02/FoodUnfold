import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Pause,
  Play,
  RotateCcw,
  Timer,
  X,
} from 'lucide-react';
import { foodService } from '@/services/foodService';
import { useAppState } from '@/context/AppStateContext';
import { Button } from '@/components/ui/button';
import { SafeFoodImage } from '@/components/ui/safe-image';
import { formatTimer } from '@/lib/utils';

export function GuidedCookingPage() {
  const { slug = '' } = useParams();
  const navigate = useNavigate();
  const recipe = foodService.getRecipeByFoodSlug(slug);
  const food = foodService.getFoodBySlug(slug);
  const { triedFoodIds, toggleTriedFood } = useAppState();

  const [stepIndex, setStepIndex] = useState(0);
  const [completed, setCompleted] = useState(false);

  const currentStep = recipe?.steps[stepIndex];
  const defaultSeconds = (currentStep?.durationMinutes ?? 0) * 60;

  const [secondsLeft, setSecondsLeft] = useState(defaultSeconds);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    setSecondsLeft((recipe?.steps[stepIndex]?.durationMinutes ?? 0) * 60);
    setRunning(false);
  }, [stepIndex, recipe]);

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [running]);

  if (!recipe || !currentStep) {
    return (
      <div className="mx-auto max-w-lg px-4 py-20 text-center space-y-4">
        <h1 className="font-serif text-2xl font-semibold">Guided cooking unavailable</h1>
        <p className="text-sm text-[#6B675E]">We couldn't load steps for this dish.</p>
        <Button asChild>
          <Link to="/recipes">Back to Recipes</Link>
        </Button>
      </div>
    );
  }

  const totalSteps = recipe.steps.length;
  const progress = completed ? 100 : Math.round(((stepIndex + 1) / totalSteps) * 100);
  const isTried = food ? triedFoodIds.includes(food.id) : false;

  if (completed) {
    return (
      <div className="min-h-screen bg-[#F6F1E7] flex flex-col">
        <header className="border-b border-[#DED5C2] bg-[#FFFDF8] px-4 py-3 flex items-center justify-between">
          <span className="font-serif text-base font-semibold text-[#2B2A27]">{recipe.title}</span>
          <Button variant="ghost" size="sm" onClick={() => navigate(`/recipes/${slug}`)}>
            <X className="h-4 w-4" />
            Exit
          </Button>
        </header>

        <div className="flex-1 flex items-center justify-center p-6">
          <div className="w-full max-w-md rounded-3xl border border-[#DED5C2] bg-[#FFFDF8] p-7 text-center space-y-5 shadow-sm">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#E8F0EC] text-[#1F4D3A]">
              <CheckCircle2 className="h-9 w-9" />
            </div>

            <div className="space-y-1.5">
              <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-[#2B2A27]">
                Dish complete!
              </h1>
              <p className="text-sm text-[#6B675E]">
                You finished all {totalSteps} steps for <strong>{recipe.title}</strong>. Serve warm and enjoy.
              </p>
            </div>

            <div className="overflow-hidden rounded-2xl border border-[#EFE9DC]">
              <SafeFoodImage src={recipe.image} alt={recipe.title} aspectClass="aspect-[16/10]" />
            </div>

            <div className="flex flex-col gap-2.5">
              {food && (
                <Button
                  size="lg"
                  variant={isTried ? 'secondary' : 'default'}
                  onClick={() => toggleTriedFood(food.id, food.name)}
                >
                  <Check className="h-4 w-4" />
                  {isTried ? 'Marked as tried' : 'Mark dish as tried'}
                </Button>
              )}
              <Button variant="outline" size="lg" onClick={() => navigate(`/food/${slug}`)}>
                Back to dish overview
              </Button>
              <Button variant="ghost" size="sm" onClick={() => { setCompleted(false); setStepIndex(0); }}>
                Cook again from step 1
              </Button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F6F1E7] flex flex-col">
      {/* Focused Cooking Top Bar */}
      <header className="sticky top-0 z-30 border-b border-[#DED5C2] bg-[#FFFDF8]">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 h-14 flex items-center justify-between gap-4">
          <div className="min-w-0">
            <p className="text-xs font-medium text-[#6B675E] truncate">{recipe.title}</p>
            <p className="text-sm font-semibold text-[#2B2A27]">
              Step {currentStep.stepNumber} of {totalSteps}
            </p>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => navigate(`/recipes/${slug}`)}
          >
            <X className="h-4 w-4" />
            Exit guided mode
          </Button>
        </div>
        <div className="h-1.5 w-full bg-[#EFE9DC]">
          <div
            className="h-full bg-[#1F4D3A] transition-all duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>
      </header>

      {/* Main Single-Step Focus Card */}
      <main className="flex-1 flex items-center justify-center px-4 py-6 sm:py-10">
        <div className="w-full max-w-3xl rounded-3xl border border-[#DED5C2] bg-[#FFFDF8] p-5 sm:p-8 space-y-6 shadow-xs">
          <div className="overflow-hidden rounded-2xl border border-[#EFE9DC]">
            <SafeFoodImage
              src={currentStep.image ?? recipe.image}
              alt={currentStep.title}
              aspectClass="aspect-[16/9]"
              priority
            />
          </div>

          <div className="space-y-3">
            <span className="inline-flex items-center rounded-full bg-[#E8F0EC] px-3 py-1 text-xs font-semibold text-[#1F4D3A]">
              Step {currentStep.stepNumber} · {currentStep.title}
            </span>
            <p className="text-xl sm:text-2xl leading-relaxed font-medium text-[#2B2A27]">
              {currentStep.instruction}
            </p>
            {currentStep.tip && (
              <p className="rounded-xl bg-[#F6F1E7] px-4 py-3 text-sm text-[#6B675E]">
                <strong className="text-[#1F4D3A]">Kitchen tip:</strong> {currentStep.tip}
              </p>
            )}
          </div>

          {/* Interactive Step Timer */}
          {defaultSeconds > 0 && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#DED5C2] bg-[#F6F1E7] px-4 py-3">
              <div className="flex items-center gap-3">
                <Timer className="h-5 w-5 text-[#B5573B]" />
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[#6B675E]">
                    Suggested timer
                  </p>
                  <p className="text-2xl font-bold tabular-nums text-[#2B2A27]">
                    {formatTimer(secondsLeft)}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {secondsLeft === 0 && (
                  <span className="text-xs font-semibold text-[#1F4D3A] mr-1">Time's up!</span>
                )}
                <Button
                  type="button"
                  size="sm"
                  variant={running ? 'accent' : 'default'}
                  onClick={() => setRunning((r) => !r)}
                  disabled={secondsLeft === 0}
                >
                  {running ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                  {running ? 'Pause' : 'Start timer'}
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    setRunning(false);
                    setSecondsLeft(defaultSeconds);
                  }}
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Reset
                </Button>
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Bottom Step Navigation */}
      <footer className="sticky bottom-0 border-t border-[#DED5C2] bg-[#FFFDF8] px-4 py-3.5">
        <div className="mx-auto max-w-3xl flex items-center justify-between gap-3">
          <Button
            variant="outline"
            size="lg"
            disabled={stepIndex === 0}
            onClick={() => setStepIndex((i) => Math.max(0, i - 1))}
            className="flex-1 sm:flex-none sm:min-w-[140px]"
          >
            <ArrowLeft className="h-4 w-4" />
            Previous
          </Button>

          <span className="hidden sm:inline text-xs font-medium text-[#6B675E]">
            {progress}% complete
          </span>

          <Button
            size="lg"
            onClick={() => {
              if (stepIndex === totalSteps - 1) setCompleted(true);
              else setStepIndex((i) => Math.min(totalSteps - 1, i + 1));
            }}
            className="flex-1 sm:flex-none sm:min-w-[160px]"
          >
            {stepIndex === totalSteps - 1 ? 'Finish cooking' : 'Next step'}
            {stepIndex === totalSteps - 1 ? (
              <Check className="h-4 w-4" />
            ) : (
              <ArrowRight className="h-4 w-4" />
            )}
          </Button>
        </div>
      </footer>
    </div>
  );
}
