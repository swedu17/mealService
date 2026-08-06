import React from 'react';
import { NEIS_ALLERGIES } from '../constants/allergies';
import { ShieldAlert, Check, X, RotateCcw, AlertTriangle } from 'lucide-react';

interface AllergyFilterProps {
  selectedAllergies: number[];
  onToggleAllergy: (code: number) => void;
  onClearAllergies: () => void;
  onSetPreset: (codes: number[]) => void;
  isOpen: boolean;
  onClose: () => void;
  detectedInTodayMeal?: { count: number; dishNames: string[] };
}

export const AllergyFilter: React.FC<AllergyFilterProps> = ({
  selectedAllergies,
  onToggleAllergy,
  onClearAllergies,
  onSetPreset,
  isOpen,
  onClose,
  detectedInTodayMeal,
}) => {
  if (!isOpen) return null;

  // Common Presets
  const commonEggMilkPork = [1, 2, 10]; // 계란, 우유, 돼지고기
  const commonNuts = [4, 14, 19]; // 땅콩, 호두, 잣
  const commonSeafood = [7, 8, 9, 17, 18]; // 생선, 게, 새우, 오징어, 조개

  return (
    <div className="bg-amber-50/90 border border-amber-200/80 rounded-3xl p-4 sm:p-5 shadow-xs space-y-3 animate-in fade-in duration-200">
      {/* Header */}
      <div className="flex items-center justify-between gap-3 pb-2 border-b border-amber-200/60">
        <div className="flex items-center gap-2">
          <ShieldAlert className="w-5 h-5 text-amber-600 fill-amber-100" />
          <h3 className="text-sm sm:text-base font-bold text-amber-950">
            개인 알레르기 유발물질 필터 설정
          </h3>
          <span className="px-2 py-0.5 rounded-full bg-amber-200/60 text-amber-900 text-xs font-bold">
            {selectedAllergies.length}개 선택됨
          </span>
        </div>

        <button
          onClick={onClose}
          className="p-1.5 rounded-full text-amber-800 hover:bg-amber-100 transition-colors"
          title="필터 닫기"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <p className="text-xs text-amber-900/80">
        자신이나 자녀의 알레르기 항목을 선택하시면 식단표에서 해당 성분이 포함된 요리를 자동으로
        강조 표시하고 경고 알림을 제공합니다.
      </p>

      {/* Quick Presets */}
      <div className="flex items-center gap-2 flex-wrap text-xs">
        <span className="font-semibold text-amber-900 shrink-0">빠른 선택:</span>
        <button
          onClick={() => onSetPreset(commonEggMilkPork)}
          className="px-2.5 py-1 bg-white hover:bg-amber-100 border border-amber-300 rounded-xl text-amber-900 font-medium transition-colors"
        >
          🥚 계란·우유·돼지고기
        </button>
        <button
          onClick={() => onSetPreset(commonNuts)}
          className="px-2.5 py-1 bg-white hover:bg-amber-100 border border-amber-300 rounded-xl text-amber-900 font-medium transition-colors"
        >
          🥜 견과류 전체
        </button>
        <button
          onClick={() => onSetPreset(commonSeafood)}
          className="px-2.5 py-1 bg-white hover:bg-amber-100 border border-amber-300 rounded-xl text-amber-900 font-medium transition-colors"
        >
          🦐 갑각류·해산물
        </button>
        {selectedAllergies.length > 0 && (
          <button
            onClick={onClearAllergies}
            className="px-2.5 py-1 bg-rose-100 hover:bg-rose-200 border border-rose-300 rounded-xl text-rose-800 font-semibold transition-colors flex items-center gap-1"
          >
            <RotateCcw className="w-3 h-3" />
            전체 해제
          </button>
        )}
      </div>

      {/* 19 Allergy Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-2 pt-1">
        {NEIS_ALLERGIES.map((item) => {
          const isSelected = selectedAllergies.includes(item.code);

          return (
            <button
              key={item.code}
              onClick={() => onToggleAllergy(item.code)}
              className={`p-2 rounded-2xl text-xs font-semibold flex items-center justify-between border transition-all ${
                isSelected
                  ? 'bg-amber-500 text-white border-amber-600 shadow-2xs font-bold'
                  : 'bg-white text-slate-700 border-amber-200/80 hover:bg-amber-100/50'
              }`}
            >
              <div className="flex items-center gap-1.5 truncate">
                <span className="text-sm">{item.emoji}</span>
                <span className="truncate">{item.code}. {item.name}</span>
              </div>
              {isSelected && <Check className="w-3.5 h-3.5 shrink-0 ml-1" />}
            </button>
          );
        })}
      </div>

      {/* Detection Warning banner if found in today's meal */}
      {detectedInTodayMeal && detectedInTodayMeal.count > 0 && (
        <div className="p-3 bg-amber-50 border border-amber-300 rounded-2xl flex items-start gap-2.5 text-xs text-amber-900 font-medium shadow-xs">
          <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
          <div>
            <span className="font-bold">선택하신 알레르기 성분이 식단에 포함되어 있습니다!</span>
            <div className="mt-0.5 text-amber-800">
              주의 요리: {detectedInTodayMeal.dishNames.join(', ')}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
