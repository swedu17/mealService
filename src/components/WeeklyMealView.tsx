import React, { useEffect, useState } from 'react';
import { SchoolInfo, ParsedMeal } from '../types';
import { fetchMealService } from '../services/neisApi';
import {
  getWeekDateRange,
  formatYmdToReadable,
  parseMealRow,
  formatDateToYmd,
  getWeekdayName,
} from '../utils/parser';
import {
  Flame,
  Calendar,
  ChevronRight,
  Loader2,
  Utensils,
  CalendarDays,
  ShieldAlert,
} from 'lucide-react';

interface WeeklyMealViewProps {
  currentSchool: SchoolInfo;
  currentYmd: string;
  userAllergies: number[];
  onSelectDate: (ymd: string) => void;
}

export const WeeklyMealView: React.FC<WeeklyMealViewProps> = ({
  currentSchool,
  currentYmd,
  userAllergies,
  onSelectDate,
}) => {
  const [weeklyMealsMap, setWeeklyMealsMap] = useState<Record<string, ParsedMeal[]>>({});
  const [isLoading, setIsLoading] = useState(false);
  const [weekRangeStr, setWeekRangeStr] = useState('');

  const year = parseInt(currentYmd.substring(0, 4), 10);
  const month = parseInt(currentYmd.substring(4, 6), 10) - 1;
  const day = parseInt(currentYmd.substring(6, 8), 10);
  const currentDate = new Date(year, month, day);

  const { startYmd, endYmd, datesYmd } = getWeekDateRange(currentDate);

  useEffect(() => {
    let isMounted = true;
    setIsLoading(true);

    const loadWeeklyMeals = async () => {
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

        setWeeklyMealsMap(map);
        setWeekRangeStr(
          `${formatYmdToReadable(startYmd)} ~ ${formatYmdToReadable(endYmd)}`
        );
      } catch (err) {
        console.error('Failed to load weekly meals:', err);
      } finally {
        if (isMounted) setIsLoading(false);
      }
    };

    loadWeeklyMeals();

    return () => {
      isMounted = false;
    };
  }, [currentSchool, startYmd, endYmd, userAllergies]);

  if (isLoading) {
    return (
      <div className="bg-white rounded-3xl border border-slate-200 p-8 text-center space-y-3">
        <Loader2 className="w-8 h-8 text-emerald-600 animate-spin mx-auto" />
        <p className="text-sm font-semibold text-slate-700">
          주간 급식 정보를 불러오는 중입니다...
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Week Header */}
      <div className="bg-emerald-900 text-white rounded-3xl p-5 sm:p-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <CalendarDays className="w-5 h-5 text-emerald-300" />
            <h2 className="text-lg sm:text-xl font-bold">주간 식단표</h2>
          </div>
          <p className="text-xs text-emerald-200 mt-1">{weekRangeStr}</p>
        </div>

        <div className="text-xs bg-emerald-800/80 px-3 py-1.5 rounded-xl border border-emerald-700/50 self-start sm:self-auto font-medium">
          {currentSchool.SCHUL_NM}
        </div>
      </div>

      {/* Week Grid (Monday ~ Friday + Weekend if meals exist) */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {datesYmd.map((ymd) => {
          const dayMeals = weeklyMealsMap[ymd] || [];
          const isSelectedDay = ymd === currentYmd;
          const isToday = ymd === formatDateToYmd(new Date());
          const weekdayName = getWeekdayName(ymd);

          return (
            <div
              key={ymd}
              onClick={() => onSelectDate(ymd)}
              className={`bg-white rounded-3xl border transition-all p-4 flex flex-col justify-between cursor-pointer hover:shadow-md ${
                isSelectedDay
                  ? 'border-emerald-500 ring-2 ring-emerald-500/20 bg-emerald-50/30'
                  : 'border-slate-200/90 hover:border-emerald-300'
              }`}
            >
              {/* Card Header */}
              <div>
                <div className="flex items-center justify-between pb-2.5 border-b border-slate-100">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-slate-900 text-sm sm:text-base">
                      {formatYmdToReadable(ymd).replace(/\d{4}년\s*/, '')}
                    </span>
                    {isToday && (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
                        오늘
                      </span>
                    )}
                  </div>

                  <ChevronRight className="w-4 h-4 text-slate-400" />
                </div>

                {/* Day Meals Summary */}
                {dayMeals.length > 0 ? (
                  <div className="space-y-3 pt-3">
                    {dayMeals.map((meal) => (
                      <div key={meal.typeCode} className="space-y-1">
                        <div className="flex items-center justify-between text-xs font-bold text-slate-800">
                          <span className="text-emerald-800 font-extrabold bg-emerald-50 px-2 py-0.5 rounded-md">
                            {meal.typeName}
                          </span>
                          <span className="text-slate-500 font-medium">
                            {meal.caloriesRaw}
                          </span>
                        </div>

                        <ul className="text-xs text-slate-600 space-y-0.5 pl-1">
                          {meal.dishes.slice(0, 5).map((d) => (
                            <li
                              key={d.id}
                              className={`truncate ${
                                d.containsUserAllergies.length > 0
                                  ? 'text-amber-700 font-bold'
                                  : ''
                              }`}
                            >
                              • {d.cleanName}
                              {d.containsUserAllergies.length > 0 && ' ⚠️'}
                            </li>
                          ))}
                          {meal.dishes.length > 5 && (
                            <li className="text-[11px] text-slate-400 font-medium pt-0.5">
                              외 {meal.dishes.length - 5}개 메뉴...
                            </li>
                          )}
                        </ul>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="py-8 text-center text-xs text-slate-400 space-y-1">
                    <Utensils className="w-6 h-6 mx-auto text-slate-300" />
                    <p>급식 정보 없음</p>
                  </div>
                )}
              </div>

              {/* Action Link */}
              <div className="pt-3 mt-3 border-t border-slate-100 text-right">
                <span className="text-xs font-semibold text-emerald-700 group-hover:underline">
                  상세 보기 →
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
