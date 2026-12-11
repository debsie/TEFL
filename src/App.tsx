import { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  GraduationCap,
  Layers,
  PlayCircle,
  Sparkles,
  Star,
} from 'lucide-react';
import {
  LESSON_MODULES,
  LEVELS,
  type LessonModule,
  type LevelNumber,
  type Period,
} from './data/lessons';
import { StudentPlayer } from './components/StudentPlayer';

const STORAGE_KEY = 'tefl_completed_stars_v1';

const PERIOD_STYLES: Record<Period, string> = {
  Starting: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Emerging: 'bg-sky-50 text-sky-700 border-sky-200',
  Developing: 'bg-amber-50 text-amber-700 border-amber-200',
  Expanding: 'bg-violet-50 text-violet-700 border-violet-200',
};

function loadSavedStars(): Record<string, number> {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, number>;
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export function App() {
  const [selectedLevel, setSelectedLevel] = useState<'all' | LevelNumber>('all');
  const [activeModule, setActiveModule] = useState<LessonModule | null>(null);
  const [starsByModule, setStarsByModule] = useState<Record<string, number>>(() => loadSavedStars());

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(starsByModule));
    } catch {
      // Ignore storage quota errors
    }
  }, [starsByModule]);

  const filteredModules = useMemo(() => {
    if (selectedLevel === 'all') return LESSON_MODULES;
    return LESSON_MODULES.filter((mod) => mod.level === selectedLevel);
  }, [selectedLevel]);

  const totalStars = useMemo(
    () => Object.values(starsByModule).reduce((sum, s) => sum + s, 0),
    [starsByModule]
  );

  const completedCount = useMemo(
    () => Object.values(starsByModule).filter((s) => s > 0).length,
    [starsByModule]
  );

  const handleCompleteModule = (moduleId: string, stars: number) => {
    setStarsByModule((prev) => ({
      ...prev,
      [moduleId]: Math.max(prev[moduleId] ?? 0, stars),
    }));
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-indigo-600 text-white shadow-sm">
              <GraduationCap className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-lg font-bold tracking-tight text-slate-900 sm:text-xl">
                TEFL Interactive Learning Platform
              </h1>
              <p className="text-xs text-slate-500">
                Tiered English curriculum from Pre-A1 (Ages 4–6) through C1 (Adults)
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-3.5 py-1.5 text-sm font-semibold text-amber-800">
              <Star className="h-4 w-4 fill-amber-400 text-amber-500" />
              <span>{totalStars} Stars</span>
            </div>
            <div className="hidden items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3.5 py-1.5 text-xs font-semibold text-slate-600 sm:flex">
              <Sparkles className="h-3.5 w-3.5 text-indigo-600" />
              <span>
                {completedCount} / {LESSON_MODULES.length} Completed
              </span>
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        {activeModule ? (
          <StudentPlayer
            module={activeModule}
            previousStars={starsByModule[activeModule.id] ?? 0}
            onBack={() => setActiveModule(null)}
            onComplete={handleCompleteModule}
          />
        ) : (
          <div className="space-y-8">
            {/* Level Filter Bar */}
            <section aria-label="Filter lessons by level">
              <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-slate-700">
                <Layers className="h-4 w-4 text-indigo-600" />
                <span>Filter by Level</span>
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedLevel('all')}
                  className={`flex flex-col items-start rounded-2xl border px-3.5 py-2 text-left transition ${
                    selectedLevel === 'all'
                      ? 'border-indigo-600 bg-indigo-600 text-white shadow-sm'
                      : 'border-slate-200 bg-white text-slate-700 hover:border-indigo-300'
                  }`}
                >
                  <span className="text-xs font-bold">All Levels</span>
                  <span
                    className={`text-[11px] ${
                      selectedLevel === 'all' ? 'text-indigo-100' : 'text-slate-500'
                    }`}
                  >
                    Pre-A1 – C1 · All Ages
                  </span>
                </button>

                {LEVELS.map((lvl) => {
                  const isActive = selectedLevel === lvl.level;
                  return (
                    <button
                      key={lvl.level}
                      type="button"
                      onClick={() => setSelectedLevel(lvl.level)}
                      className={`flex flex-col items-start rounded-2xl border px-3.5 py-2 text-left transition ${
                        isActive
                          ? 'border-indigo-600 bg-indigo-600 text-white shadow-sm'
                          : 'border-slate-200 bg-white text-slate-700 hover:border-indigo-300'
                      }`}
                    >
                      <span className="text-xs font-bold">{lvl.levelLabel}</span>
                      <span
                        className={`text-[11px] ${
                          isActive ? 'text-indigo-100' : 'text-slate-500'
                        }`}
                      >
                        {lvl.cefr} · {lvl.ageRange}
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Lesson Cards Grid */}
            {filteredModules.length === 0 ? (
              <div className="rounded-3xl border border-dashed border-slate-300 bg-white p-10 text-center">
                <BookOpen className="mx-auto h-10 w-10 text-slate-300" />
                <h2 className="mt-3 text-lg font-bold text-slate-800">
                  No starter modules seeded for Level {selectedLevel} yet
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Starter modules are currently available for Levels 0 through 9.
                </p>
                <button
                  type="button"
                  onClick={() => setSelectedLevel('all')}
                  className="mt-5 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
                >
                  Show All Levels
                </button>
              </div>
            ) : (
              <section className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {filteredModules.map((mod) => {
                  const earnedStars = starsByModule[mod.id] ?? 0;
                  return (
                    <article
                      key={mod.id}
                      className="flex flex-col justify-between rounded-3xl border border-slate-200 bg-white p-6 shadow-xs transition hover:border-indigo-200 hover:shadow-md"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-bold uppercase tracking-wider text-indigo-600">
                            {mod.levelLabel}
                          </span>
                          <div className="flex items-center gap-0.5" aria-label={`${earnedStars} of 3 stars`}>
                            {[1, 2, 3].map((s) => (
                              <Star
                                key={s}
                                className={`h-4 w-4 ${
                                  s <= earnedStars
                                    ? 'fill-amber-400 text-amber-400'
                                    : 'text-slate-200'
                                }`}
                              />
                            ))}
                          </div>
                        </div>

                        <h2 className="mt-2 text-lg font-bold text-slate-900">{mod.title}</h2>
                        <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                          {mod.description}
                        </p>

                        {/* Badges: period, CEFR, ageRange, method */}
                        <div className="mt-4 flex flex-wrap gap-1.5">
                          <span
                            className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${PERIOD_STYLES[mod.period]}`}
                          >
                            {mod.period}
                          </span>
                          <span className="rounded-full border border-indigo-200 bg-indigo-50 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-700">
                            CEFR {mod.cefr}
                          </span>
                          <span className="rounded-full border border-slate-200 bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-700">
                            {mod.ageRange}
                          </span>
                          <span className="rounded-full border border-slate-200 bg-white px-2.5 py-0.5 text-[11px] font-semibold text-slate-600">
                            {mod.method}
                          </span>
                        </div>

                        {/* Skill Split */}
                        <div className="mt-4 rounded-2xl bg-slate-50 p-3">
                          <div className="mb-1.5 flex items-center justify-between text-[11px] font-semibold text-slate-500">
                            <span>Skill Focus</span>
                            <span>{mod.items.length} activities</span>
                          </div>
                          {mod.skillSplit.listeningAndSpeaking ? (
                            <div className="grid grid-cols-3 gap-1 text-center text-[11px] font-medium text-slate-600">
                              <div className="rounded-lg bg-white py-1 shadow-2xs">
                                L&amp;S {mod.skillSplit.listeningAndSpeaking}
                              </div>
                              <div className="rounded-lg bg-white py-1 shadow-2xs">
                                R {mod.skillSplit.reading}%
                              </div>
                              <div className="rounded-lg bg-white py-1 shadow-2xs">
                                W {mod.skillSplit.writing}%
                              </div>
                            </div>
                          ) : (
                            <div className="grid grid-cols-4 gap-1 text-center text-[11px] font-medium text-slate-600">
                              <div className="rounded-lg bg-white py-1 shadow-2xs">
                                L {mod.skillSplit.listening}%
                              </div>
                              <div className="rounded-lg bg-white py-1 shadow-2xs">
                                S {mod.skillSplit.speaking}%
                              </div>
                              <div className="rounded-lg bg-white py-1 shadow-2xs">
                                R {mod.skillSplit.reading}%
                              </div>
                              <div className="rounded-lg bg-white py-1 shadow-2xs">
                                W {mod.skillSplit.writing}%
                              </div>
                            </div>
                          )}
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => setActiveModule(mod)}
                        className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-600"
                      >
                        <PlayCircle className="h-4 w-4" />
                        {earnedStars > 0 ? 'Replay Lesson' : 'Start Lesson'}
                      </button>
                    </article>
                  );
                })}
              </section>
            )}
          </div>
        )}
      </main>
    </div>
  );
}

export default App;
