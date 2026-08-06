import React, { useState } from 'react';
import { ParsedMeal, ParsedDish, SchoolInfo } from '../types';
import { NEIS_ALLERGIES } from '../constants/allergies';
import { formatYmdToReadable, isWeekend } from '../utils/parser';
import {
  Flame,
  Users,
  Copy,
  Check,
  Info,
  ShieldAlert,
  Star,
  Utensils,
  Share2,
  PieChart,
  Apple,
  Soup,
  Beef,
  Wheat,
  Smile,
  CalendarCheck2,
  CalendarX,
  MessageSquarePlus,
} from 'lucide-react';

interface DailyMealViewProps {
  meals: ParsedMeal[];
  isLoading: boolean;
  currentYmd: string;
  currentSchool: SchoolInfo;
  userAllergies: number[];
  onOpenNutritionModal: (meal: ParsedMeal) => void;
  onOpenRatingModal: (meal: ParsedMeal) => void;
  onNextSchoolDay?: () => void;
}

export const DailyMealView: React.FC<DailyMealViewProps> = ({
  meals,
  isLoading,
  currentYmd,
  currentSchool,
  userAllergies,
  onOpenNutritionModal,
  onOpenRatingModal,
  onNextSchoolDay,
}) => {
  const [copiedMealType, setCopiedMealType] = useState<string | null>(null);

  const getDishCategoryIcon = (category: ParsedDish['category']) => {
    switch (category) {
      case 'rice':
        return <Wheat className="w-3.5 h-3.5 text-amber-600" />;
      case 'soup':
        return <Soup className="w-3.5 h-3.5 text-blue-600" />;
      case 'main':
        return <Beef className="w-3.5 h-3.5 text-rose-600" />;
      case 'dessert':
        return <Apple className="w-3.5 h-3.5 text-emerald-600" />;
      default:
        return <Utensils className="w-3.5 h-3.5 text-slate-500" />;
    }
  };

  const getDishCategoryBadge = (category: ParsedDish['category']) => {
    switch (category) {
      case 'rice':
        return 'bg-amber-50 text-amber-800 border-amber-200';
      case 'soup':
        return 'bg-blue-50 text-blue-800 border-blue-200';
      case 'main':
        return 'bg-rose-50 text-rose-800 border-rose-200';
      case 'dessert':
        return 'bg-emerald-50 text-emerald-800 border-emerald-200';
      default:
        return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  };

  const handleCopyMealText = (meal: ParsedMeal) => {
    const dishListStr = meal.dishes.map((d) => `• ${d.cleanName}`).join('\n');
    const textToCopy = `🍱 [${currentSchool.SCHUL_NM}] ${formatYmdToReadable(
      currentYmd
    )} ${meal.typeName} 식단표\n\n${dishListStr}\n\n🔥 열량: ${meal.caloriesRaw}`;

    navigator.clipboard.writeText(textToCopy);
    setCopiedMealType(meal.typeCode);
    setTimeout(() => setCopiedMealType(null), 2000);
  };

  if (isLoading) {
    return (
      <div className="space-y-4">
        {[1, 2].map((i) => (
          <div
            key={i}
            className="bg-white rounded-3xl border border-slate-200 p-6 animate-pulse space-y-4 shadow-xs"
          >
            <div className="flex items-center justify-between">
              <div className="h-7 w-28 bg-slate-200 rounded-xl" />
              <div className="h-6 w-20 bg-slate-200 rounded-xl" />
            </div>
            <div className="space-y-2 pt-2">
              {[1, 2, 3, 4, 5].map((j) => (
                <div key={j} className="h-5 bg-slate-100 rounded-lg w-3/4" />
              ))}
            </div>
          </div>
        ))}
      </div>
    );
  }

  // If no meals are scheduled for today
  if (!meals || meals.length === 0) {
    const weekend = isWeekend(currentYmd);

    return (
      <div className="bg-white rounded-3xl border border-slate-200 p-8 sm:p-12 text-center shadow-xs space-y-4">
        <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto text-slate-400">
          <CalendarX className="w-8 h-8" />
        </div>

        <div className="space-y-1">
          <h3 className="text-lg font-bold text-slate-900">
            {formatYmdToReadable(currentYmd)} 식단 정보가 없습니다
          </h3>
          <p className="text-xs sm:text-sm text-slate-500 max-w-md mx-auto">
            {weekend
              ? '주말 또는 휴일에는 학식이 운영되지 않거나 NEIS에 등록된 급식 정보가 존재하지 않습니다.'
              : '해당 날짜는 재량휴업일, 시험기간, 방학 등으로 인해 급식이 제공되지 않거나 아직 등록되지 않았습니다.'}
          </p>
        </div>

        {onNextSchoolDay && (
          <div className="pt-2">
            <button
              onClick={onNextSchoolDay}
              className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-bold rounded-2xl transition-colors shadow-xs inline-flex items-center gap-2"
            >
              <CalendarCheck2 className="w-4 h-4" />
              <span>다음 급식일 보기</span>
            </button>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {meals.map((meal) => {
        // Check if meal contains any user allergy
        const hasUserAllergyInMeal = meal.dishes.some(
          (d) => d.containsUserAllergies.length > 0
        );

        return (
          <div
            key={`meal-${meal.typeCode}`}
            className={`bg-white rounded-3xl border transition-all shadow-xs overflow-hidden ${
              hasUserAllergyInMeal
                ? 'border-amber-300 ring-2 ring-amber-400/20'
                : 'border-slate-200/90 hover:border-slate-300'
            }`}
          >
            {/* Meal Header */}
            <div className="p-4 sm:p-5 border-b border-slate-100 bg-slate-50/60 flex items-center justify-between gap-3 flex-wrap">
              <div className="flex items-center gap-3">
                <span
                  className={`px-3 py-1 rounded-2xl text-xs font-black tracking-wide ${
                    meal.typeCode === '1'
                      ? 'bg-amber-100 text-amber-900 border border-amber-300'
                      : meal.typeCode === '2'
                      ? 'bg-emerald-100 text-emerald-900 border border-emerald-300'
                      : 'bg-indigo-100 text-indigo-900 border border-indigo-300'
                  }`}
                >
                  {meal.typeName}
                </span>

                <div className="flex items-center gap-1.5 text-xs sm:text-sm font-bold text-slate-800">
                  <Flame className="w-4 h-4 text-rose-500 fill-rose-100" />
                  <span>{meal.caloriesRaw}</span>
                </div>

                {meal.servings && (
                  <div className="hidden sm:flex items-center gap-1 text-xs text-slate-500">
                    <Users className="w-3.5 h-3.5" />
                    <span>식수 {meal.servings}명</span>
                  </div>
                )}
              </div>

              {/* Top Action Buttons */}
              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleCopyMealText(meal)}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-white border border-slate-200 hover:border-emerald-300 hover:bg-emerald-50 text-slate-700 hover:text-emerald-800 rounded-xl text-xs font-semibold transition-all shadow-2xs"
                  title="식단표 텍스트 복사"
                >
                  {copiedMealType === meal.typeCode ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                      <span className="text-emerald-700 font-bold">복사됨!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5 text-slate-500" />
                      <span>복사</span>
                    </>
                  )}
                </button>

                <button
                  onClick={() => onOpenNutritionModal(meal)}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-white border border-slate-200 hover:border-emerald-300 hover:bg-emerald-50 text-slate-700 hover:text-emerald-800 rounded-xl text-xs font-semibold transition-all shadow-2xs"
                >
                  <PieChart className="w-3.5 h-3.5 text-emerald-600" />
                  <span>영양·원산지</span>
                </button>

                <button
                  onClick={() => onOpenRatingModal(meal)}
                  className="p-1.5 bg-white border border-slate-200 hover:border-amber-300 hover:bg-amber-50 text-slate-700 hover:text-amber-800 rounded-xl text-xs font-semibold transition-all shadow-2xs"
                  title="오늘 급식 평가 및 메모"
                >
                  <MessageSquarePlus className="w-4 h-4 text-amber-500" />
                </button>
              </div>
            </div>

            {/* Allergy Warning Banner */}
            {hasUserAllergyInMeal && (
              <div className="bg-amber-50 px-4 py-2 border-b border-amber-200 text-xs font-medium text-amber-900 flex items-center gap-2">
                <ShieldAlert className="w-4 h-4 text-amber-600 shrink-0 fill-amber-100" />
                <span>
                  주의: 설정하신 알레르기 유발 성분이 포함된 메뉴가 있습니다.
                </span>
              </div>
            )}

            {/* Dish List */}
            <div className="p-4 sm:p-6 space-y-2.5">
              {meal.dishes.map((dish) => {
                const isAllergicDish = dish.containsUserAllergies.length > 0;

                return (
                  <div
                    key={dish.id}
                    className={`p-3 rounded-2xl border transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-2 ${
                      isAllergicDish
                        ? 'bg-amber-50/70 border-amber-300'
                        : 'bg-slate-50/50 border-slate-100 hover:bg-slate-50'
                    }`}
                  >
                    {/* Dish Name & Category Icon */}
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="p-1.5 rounded-xl bg-white border border-slate-200 shadow-2xs shrink-0">
                        {getDishCategoryIcon(dish.category)}
                      </div>

                      <span className="font-bold text-slate-900 text-sm sm:text-base tracking-tight">
                        {dish.cleanName}
                      </span>

                      {isAllergicDish && (
                        <span className="px-2 py-0.5 rounded-md text-[10px] font-black bg-amber-500 text-white shrink-0 flex items-center gap-1">
                          <ShieldAlert className="w-3 h-3" />
                          알레르기 주의
                        </span>
                      )}
                    </div>

                    {/* Allergy Badges */}
                    {dish.allergyCodes.length > 0 && (
                      <div className="flex items-center gap-1 flex-wrap shrink-0">
                        {dish.allergyCodes.map((code) => {
                          const meta = NEIS_ALLERGIES.find((a) => a.code === code);
                          const isHighlighted = dish.containsUserAllergies.includes(code);

                          return (
                            <span
                              key={`code-${code}`}
                              className={`px-1.5 py-0.5 rounded-md text-[11px] font-bold border transition-all cursor-help ${
                                isHighlighted
                                  ? 'bg-amber-500 text-white border-amber-600 shadow-2xs'
                                  : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100'
                              }`}
                              title={meta ? `${meta.code}. ${meta.name}` : `알레르기 ${code}`}
                            >
                              {meta ? `${meta.emoji} ${meta.code}` : code}
                            </span>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
};
