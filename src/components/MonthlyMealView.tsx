import React, { useEffect, useState } from 'react';
import { SchoolInfo, ParsedMeal } from '../types';
import { fetchMealService } from '../services/neisApi';
import {
  getMonthDateRange,
  parseMealRow,
  formatDateToYmd,
  formatYmdToReadable,
} from '../utils/parser';
import { ChevronLeft, ChevronRight, Loader2, Calendar, Utensils } from 'lucide-react';

interface MonthlyMealViewProps {
  currentSchool: SchoolInfo;
  currentYmd: string;
  userAllergies: number[];
  onSelectDate: (ymd: string) => void;
}

export const MonthlyMealView: React.FC<MonthlyMealViewProps> = ({
  currentSchool,
  currentYmd,
  userAllergies,
  onSelectDate,
}) => {
  const [viewYear, setViewYear] = useState(() =>
    parseInt(currentYmd.substring(0, 4), 10)
  );
  const [viewMonth, setViewMonth] = useState(() =>
    parseInt(currentYmd.substring(4, 6), 10)
  );

  const [monthlyMealsMap, setMonthlyMealsMap] = useState<Record<string, ParsedMeal[]>>({});
  const [isLoading, setIsLoading] = useState(false);

  const { startYmd, endYmd, daysInMonth } = getMonthDateRange(viewYear, viewMonth);

  useEffect(() => {
    let isMounted = true;
    setIsLoading(true);

    const loadMonthlyMeals = async () => {
      try {
        const rows = await fetchMealService({
          officeCode: currentSchool.ATPT_OFCDC_SC_CODE,
          schoolCode: currentSchool.SD_SCHUL_CODE,
          fromYmd: startYmd,
          toYmd: endYmd,
        });

        if (!isMounted) return;

        const map: Record<string, ParsedMeal[]> = {};
        for (const row of rows) {
          const parsed = parseMealRow(row, userAllergies);
          if (!map[parsed.dateYmd]) map[parsed.dateYmd] = [];
          map[parsed.dateYmd].push(parsed);
        }

        setMonthlyMealsMap(map);
      } catch (err) {
        console.error('Failed to fetch monthly meals:', err);
      } finally {
        if (isMounted) setIsLoading(false);
      }
    };

    loadMonthlyMeals();

    return () => {
      isMounted = false;
    };
  }, [currentSchool, startYmd, endYmd, userAllergies]);

  const handlePrevMonth = () => {
    if (viewMonth === 1) {
      setViewYear((y) => y - 1);
      setViewMonth(12);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (viewMonth === 12) {
      setViewYear((y) => y + 1);
      setViewMonth(1);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  // Calendar matrix calculation
  const firstDayOfWeek = new Date(viewYear, viewMonth - 1, 1).getDay(); // 0 = Sun
  const todayYmd = formatDateToYmd(new Date());

  const calendarDays: Array<{ dayNum: number | null; ymd: string | null }> = [];
  for (let i = 0; i < firstDayOfWeek; i++) {
    calendarDays.push({ dayNum: null, ymd: null });
  }
  for (let d = 1; d <= daysInMonth; d++) {
    const mm = String(viewMonth).padStart(2, '0');
    const dd = String(d).padStart(2, '0');
    calendarDays.push({
      dayNum: d,
      ymd: `${viewYear}${mm}${dd}`,
    });
  }

  return (
    <div className="bg-white rounded-3xl border border-slate-200/90 shadow-xs overflow-hidden">
      {/* Month Navigation Header */}
      <div className="p-4 sm:p-6 border-b border-slate-100 flex items-center justify-between gap-3 bg-slate-50/50">
        <div className="flex items-center gap-3">
          <button
            onClick={handlePrevMonth}
            className="w-9 h-9 rounded-2xl bg-white border border-slate-200 text-slate-700 hover:bg-emerald-50 hover:text-emerald-800 transition-colors flex items-center justify-center shadow-2xs"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          <h2 className="text-lg sm:text-xl font-black text-slate-900 tracking-tight">
            {viewYear}년 {viewMonth}월 급식 달력
          </h2>

          <button
            onClick={handleNextMonth}
            className="w-9 h-9 rounded-2xl bg-white border border-slate-200 text-slate-700 hover:bg-emerald-50 hover:text-emerald-800 transition-colors flex items-center justify-center shadow-2xs"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>

        <div className="text-xs text-slate-500 font-medium hidden sm:block">
          {currentSchool.SCHUL_NM}
        </div>
      </div>

      {isLoading ? (
        <div className="p-12 text-center space-y-3">
          <Loader2 className="w-8 h-8 text-emerald-600 animate-spin mx-auto" />
          <p className="text-sm font-semibold text-slate-700">
            {viewYear}년 {viewMonth}월 월간 급식 정보를 불러오는 중입니다...
          </p>
        </div>
      ) : (
        <div className="p-3 sm:p-5">
          {/* Weekday Labels Header */}
          <div className="grid grid-cols-7 gap-1 text-center font-bold text-xs text-slate-500 pb-2 border-b border-slate-100">
            <span className="text-rose-500">일</span>
            <span>월</span>
            <span>화</span>
            <span>수</span>
            <span>목</span>
            <span>금</span>
            <span className="text-blue-500">토</span>
          </div>

          {/* Calendar Day Grid */}
          <div className="grid grid-cols-7 gap-1.5 pt-2">
            {calendarDays.map((cell, idx) => {
              if (!cell.ymd) {
                return (
                  <div
                    key={`blank-${idx}`}
                    className="h-24 sm:h-28 bg-slate-50/40 rounded-2xl border border-transparent"
                  />
                );
              }

              const dayMeals = monthlyMealsMap[cell.ymd] || [];
              const isToday = cell.ymd === todayYmd;
              const isSelected = cell.ymd === currentYmd;
              const isSun = idx % 7 === 0;
              const isSat = idx % 7 === 6;

              // Extract main dish text preview from lunch (or first meal)
              const lunchMeal = dayMeals.find((m) => m.typeCode === '2') || dayMeals[0];
              const mainDishes = lunchMeal ? lunchMeal.dishes.slice(0, 3) : [];

              return (
                <div
                  key={cell.ymd}
                  onClick={() => onSelectDate(cell.ymd!)}
                  className={`h-28 sm:h-32 p-1.5 sm:p-2 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between overflow-hidden hover:shadow-md ${
                    isSelected
                      ? 'bg-emerald-50/80 border-emerald-500 ring-2 ring-emerald-500/20'
                      : isToday
                      ? 'bg-amber-50/50 border-amber-300'
                      : 'bg-white border-slate-100 hover:border-emerald-300 hover:bg-slate-50/50'
                  }`}
                >
                  {/* Top Day Number & Badge */}
                  <div className="flex items-center justify-between">
                    <span
                      className={`text-xs sm:text-sm font-black ${
                        isSun
                          ? 'text-rose-500'
                          : isSat
                          ? 'text-blue-500'
                          : 'text-slate-800'
                      }`}
                    >
                      {cell.dayNum}
                    </span>

                    {isToday && (
                      <span className="text-[9px] font-bold bg-amber-400 text-amber-950 px-1.5 py-0.2 rounded-md">
                        오늘
                      </span>
                    )}
                  </div>

                  {/* Meals Preview */}
                  {dayMeals.length > 0 ? (
                    <div className="space-y-1 overflow-hidden my-1">
                      <div className="flex items-center gap-1 text-[10px] font-bold text-emerald-800">
                        <span>{lunchMeal?.typeName || '급식'}</span>
                        <span className="text-[9px] text-slate-400 font-normal">
                          ({lunchMeal?.caloriesRaw})
                        </span>
                      </div>

                      <div className="text-[10px] text-slate-600 space-y-0.5 font-medium leading-tight hidden sm:block">
                        {mainDishes.map((d) => (
                          <div key={d.id} className="truncate">
                            • {d.cleanName}
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <div className="text-[10px] text-slate-300 text-center my-auto">
                      -
                    </div>
                  )}

                  {/* Bottom indicator */}
                  {dayMeals.length > 0 && (
                    <div className="text-[9px] text-emerald-700 font-bold text-right pt-0.5 border-t border-slate-100/60">
                      상세 보기
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
