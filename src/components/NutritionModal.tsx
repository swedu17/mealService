import React, { useState } from 'react';
import { ParsedMeal } from '../types';
import { X, PieChart, MapPin, Shield, Flame, Activity, Check } from 'lucide-react';

interface NutritionModalProps {
  meal: ParsedMeal | null;
  onClose: () => void;
}

export const NutritionModal: React.FC<NutritionModalProps> = ({ meal, onClose }) => {
  const [activeTab, setActiveTab] = useState<'nutrition' | 'origin'>('nutrition');

  if (!meal) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 animate-in fade-in duration-200">
      <div className="bg-white rounded-3xl shadow-2xl max-w-xl w-full max-h-[90vh] flex flex-col overflow-hidden border border-slate-100">
        {/* Modal Header */}
        <div className="p-4 sm:p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-lg text-xs font-bold bg-emerald-100 text-emerald-800">
                {meal.typeName}
              </span>
              <h2 className="text-lg font-bold text-slate-900">영양성분 및 원산지 정보</h2>
            </div>
            <p className="text-xs text-slate-500 mt-1">
              칼로리: <strong className="text-slate-800">{meal.caloriesRaw}</strong>
              {meal.servings && ` · 예상 식수: ${meal.servings}명`}
            </p>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Toggle */}
        <div className="px-6 pt-4 flex border-b border-slate-100 gap-4">
          <button
            onClick={() => setActiveTab('nutrition')}
            className={`pb-3 text-xs sm:text-sm font-bold flex items-center gap-1.5 border-b-2 transition-all ${
              activeTab === 'nutrition'
                ? 'border-emerald-600 text-emerald-700'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <PieChart className="w-4 h-4" />
            <span>영양 성분 분석</span>
          </button>

          <button
            onClick={() => setActiveTab('origin')}
            className={`pb-3 text-xs sm:text-sm font-bold flex items-center gap-1.5 border-b-2 transition-all ${
              activeTab === 'origin'
                ? 'border-emerald-600 text-emerald-700'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <MapPin className="w-4 h-4" />
            <span>식재료 원산지 ({meal.origins.length}건)</span>
          </button>
        </div>

        {/* Modal Content */}
        <div className="p-4 sm:p-6 overflow-y-auto space-y-4 flex-1">
          {activeTab === 'nutrition' && (
            <div className="space-y-4">
              <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-2xl flex items-center gap-3">
                <Flame className="w-6 h-6 text-emerald-600 shrink-0" />
                <div className="text-xs text-emerald-900">
                  <div className="font-bold text-sm">총 열량: {meal.caloriesRaw}</div>
                  <p className="text-emerald-700">
                    청소년/성인 일일 권장 섭취 열량(약 2,000~2,400 kcal)의 약 35% 수준입니다.
                  </p>
                </div>
              </div>

              {meal.nutritionalInfo.length > 0 ? (
                <div className="space-y-3">
                  {meal.nutritionalInfo.map((item, idx) => (
                    <div key={idx} className="space-y-1">
                      <div className="flex justify-between text-xs font-semibold">
                        <span className="text-slate-700">{item.name}</span>
                        <span className="text-slate-900 font-bold">
                          {item.amount} {item.unit}
                          {item.recommendedDailyPct !== undefined && (
                            <span className="text-slate-400 font-normal ml-1">
                              ({item.recommendedDailyPct}%)
                            </span>
                          )}
                        </span>
                      </div>

                      {item.recommendedDailyPct !== undefined && (
                        <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-emerald-500 rounded-full transition-all duration-500"
                            style={{
                              width: `${Math.min(item.recommendedDailyPct, 100)}%`,
                            }}
                          />
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-xs text-slate-400">
                  세부 영양 성분 정보가 제공되지 않는 급식입니다.
                </div>
              )}
            </div>
          )}

          {activeTab === 'origin' && (
            <div>
              {meal.origins.length > 0 ? (
                <div className="border border-slate-200 rounded-2xl overflow-hidden divide-y divide-slate-100 text-xs">
                  {meal.origins.map((item, idx) => (
                    <div key={idx} className="p-3 flex justify-between items-center bg-white">
                      <span className="font-semibold text-slate-800">{item.ingredient}</span>
                      <span className="font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-xl border border-emerald-200">
                        {item.origin}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-xs text-slate-400">
                  원산지 표시 정보가 존재하지 않습니다.
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-100 bg-slate-50/50 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 text-sm font-semibold bg-slate-900 hover:bg-slate-800 text-white rounded-2xl transition-colors shadow-xs"
          >
            확인 및 닫기
          </button>
        </div>
      </div>
    </div>
  );
};
