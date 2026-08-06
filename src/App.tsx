import React, { useState, useEffect, useCallback } from 'react';
import { SchoolInfo, ParsedMeal, ViewMode } from './types';
import { DEFAULT_SCHOOL } from './constants/allergies';
import { fetchMealService } from './services/neisApi';
import {
  formatDateToYmd,
  parseMealRow,
  formatYmdToReadable,
} from './utils/parser';

import { Header } from './components/Header';
import { DateNavigator } from './components/DateNavigator';
import { AllergyFilter } from './components/AllergyFilter';
import { DailyMealView } from './components/DailyMealView';
import { WeeklyMealView } from './components/WeeklyMealView';
import { MonthlyMealView } from './components/MonthlyMealView';
import { SchoolSearchModal } from './components/SchoolSearchModal';
import { NutritionModal } from './components/NutritionModal';
import { MealRatingMemo } from './components/MealRatingMemo';

import { Sparkles, HeartHandshake, Info, ShieldAlert } from 'lucide-react';

export default function App() {
  // Current active school state (Defaults to 성일여자고등학교 from prompt parameter or saved)
  const [currentSchool, setCurrentSchool] = useState<SchoolInfo>(() => {
    try {
      const saved = localStorage.getItem('neis_active_school');
      return saved ? JSON.parse(saved) : DEFAULT_SCHOOL;
    } catch {
      return DEFAULT_SCHOOL;
    }
  });

  // Date YYYYMMDD state
  const [currentYmd, setCurrentYmd] = useState<string>(() => {
    return formatDateToYmd(new Date());
  });

  // View Mode: daily, weekly, monthly
  const [viewMode, setViewMode] = useState<ViewMode>('daily');

  // Allergy Filter state
  const [userAllergies, setUserAllergies] = useState<number[]>(() => {
    try {
      const saved = localStorage.getItem('neis_user_allergies');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [isAllergyPanelOpen, setIsAllergyPanelOpen] = useState(false);

  // Meals data for Daily view
  const [dailyMeals, setDailyMeals] = useState<ParsedMeal[]>([]);
  const [isLoadingDaily, setIsLoadingDaily] = useState(false);
  const [fetchError, setFetchError] = useState('');

  // Modals
  const [isSchoolSearchOpen, setIsSchoolSearchOpen] = useState(false);
  const [selectedNutritionMeal, setSelectedNutritionMeal] = useState<ParsedMeal | null>(null);
  const [selectedRatingMeal, setSelectedRatingMeal] = useState<ParsedMeal | null>(null);

  // Fetch Daily Meals
  const loadDailyMeals = useCallback(async () => {
    setIsLoadingDaily(true);
    setFetchError('');

    try {
      const rows = await fetchMealService({
        officeCode: currentSchool.ATPT_OFCDC_SC_CODE,
        schoolCode: currentSchool.SD_SCHUL_CODE,
        ymd: currentYmd,
      });

      const parsedList = rows.map((r) => parseMealRow(r, userAllergies));
      setDailyMeals(parsedList);
    } catch (err: unknown) {
      console.error('Meal fetch error:', err);
      const msg =
        err instanceof Error
          ? err.message
          : '급식 정보를 불러오는 도중 오류가 발생했습니다.';
      setFetchError(msg);
      setDailyMeals([]);
    } finally {
      setIsLoadingDaily(false);
    }
  }, [currentSchool, currentYmd, userAllergies]);

  useEffect(() => {
    loadDailyMeals();
  }, [loadDailyMeals]);

  // Allergy handlers
  const handleToggleAllergy = (code: number) => {
    setUserAllergies((prev) => {
      const exists = prev.includes(code);
      const updated = exists ? prev.filter((c) => c !== code) : [...prev, code];
      localStorage.setItem('neis_user_allergies', JSON.stringify(updated));
      return updated;
    });
  };

  const handleClearAllergies = () => {
    setUserAllergies([]);
    localStorage.removeItem('neis_user_allergies');
  };

  const handleSetAllergyPreset = (codes: number[]) => {
    setUserAllergies(codes);
    localStorage.setItem('neis_user_allergies', JSON.stringify(codes));
  };

  // School Selection handler
  const handleSelectSchool = (school: SchoolInfo) => {
    setCurrentSchool(school);
    localStorage.setItem('neis_active_school', JSON.stringify(school));
  };

  // Jump to next school day if current day has no meal
  const handleNextSchoolDay = async () => {
    const year = parseInt(currentYmd.substring(0, 4), 10);
    const month = parseInt(currentYmd.substring(4, 6), 10) - 1;
    const day = parseInt(currentYmd.substring(6, 8), 10);

    const nextDate = new Date(year, month, day + 1);
    setCurrentYmd(formatDateToYmd(nextDate));
  };

  // Check if today's meal contains any selected user allergy
  const detectedAllergiesInToday = React.useMemo(() => {
    let count = 0;
    const dishNames: string[] = [];

    for (const meal of dailyMeals) {
      for (const dish of meal.dishes) {
        if (dish.containsUserAllergies.length > 0) {
          count++;
          if (!dishNames.includes(dish.cleanName)) {
            dishNames.push(dish.cleanName);
          }
        }
      }
    }

    return { count, dishNames };
  }, [dailyMeals]);

  return (
    <div className="min-h-screen bg-slate-100/70 text-slate-900 font-sans antialiased flex flex-col selection:bg-emerald-200 selection:text-emerald-900">
      {/* App Header */}
      <Header
        currentSchool={currentSchool}
        onOpenSchoolSearch={() => setIsSchoolSearchOpen(true)}
        viewMode={viewMode}
        onViewModeChange={setViewMode}
        activeAllergyCount={userAllergies.length}
        onToggleAllergyPanel={() => setIsAllergyPanelOpen((prev) => !prev)}
        isAllergyPanelOpen={isAllergyPanelOpen}
      />

      {/* Main App Container */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-5 space-y-5">
        {/* Allergy Filter Panel */}
        <AllergyFilter
          selectedAllergies={userAllergies}
          onToggleAllergy={handleToggleAllergy}
          onClearAllergies={handleClearAllergies}
          onSetPreset={handleSetAllergyPreset}
          isOpen={isAllergyPanelOpen}
          onClose={() => setIsAllergyPanelOpen(false)}
          detectedInTodayMeal={detectedAllergiesInToday}
        />

        {/* Date Navigator */}
        <DateNavigator currentYmd={currentYmd} onYmdChange={setCurrentYmd} />

        {/* Fetch Error Banner */}
        {fetchError && (
          <div className="p-4 bg-amber-50 border border-amber-200 rounded-3xl text-xs sm:text-sm text-amber-900 font-medium flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ShieldAlert className="w-5 h-5 text-amber-600 shrink-0" />
              <span>{fetchError}</span>
            </div>
            <button
              onClick={loadDailyMeals}
              className="px-3 py-1 bg-amber-200/80 hover:bg-amber-300 rounded-xl text-xs font-bold text-amber-950 transition-colors shrink-0"
            >
              다시 시도
            </button>
          </div>
        )}

        {/* Main Content View according to ViewMode */}
        {viewMode === 'daily' && (
          <DailyMealView
            meals={dailyMeals}
            isLoading={isLoadingDaily}
            currentYmd={currentYmd}
            currentSchool={currentSchool}
            userAllergies={userAllergies}
            onOpenNutritionModal={(meal) => setSelectedNutritionMeal(meal)}
            onOpenRatingModal={(meal) => setSelectedRatingMeal(meal)}
            onNextSchoolDay={handleNextSchoolDay}
          />
        )}

        {viewMode === 'weekly' && (
          <WeeklyMealView
            currentSchool={currentSchool}
            currentYmd={currentYmd}
            userAllergies={userAllergies}
            onSelectDate={(ymd) => {
              setCurrentYmd(ymd);
              setViewMode('daily');
            }}
          />
        )}

        {viewMode === 'monthly' && (
          <MonthlyMealView
            currentSchool={currentSchool}
            currentYmd={currentYmd}
            userAllergies={userAllergies}
            onSelectDate={(ymd) => {
              setCurrentYmd(ymd);
              setViewMode('daily');
            }}
          />
        )}
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 py-6 mt-10 text-xs text-slate-500">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-center sm:text-left">
          <div>
            <p className="font-bold text-slate-700">
              급식 알리미 · NEIS Open API 연동 서비스
            </p>
            <p className="text-[11px] text-slate-400 mt-0.5">
              본 서비스에서 제공되는 식단 정보는 교육부 나이스(NEIS) 대국민 서비스 오픈 API 기반입니다.
            </p>
          </div>

          <div className="flex items-center gap-2 text-[11px]">
            <span className="px-2 py-1 bg-slate-100 rounded-lg text-slate-600 font-medium">
              버전 1.0.0
            </span>
            <span className="px-2 py-1 bg-emerald-50 text-emerald-800 rounded-lg font-bold">
              Vercel Ready
            </span>
          </div>
        </div>
      </footer>

      {/* Modals */}
      <SchoolSearchModal
        isOpen={isSchoolSearchOpen}
        onClose={() => setIsSchoolSearchOpen(false)}
        currentSchool={currentSchool}
        onSelectSchool={handleSelectSchool}
      />

      <NutritionModal
        meal={selectedNutritionMeal}
        onClose={() => setSelectedNutritionMeal(null)}
      />

      <MealRatingMemo
        meal={selectedRatingMeal}
        currentSchool={currentSchool}
        onClose={() => setSelectedRatingMeal(null)}
      />
    </div>
  );
}
