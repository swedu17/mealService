import React, { useState, useEffect } from 'react';
import { ParsedMeal, SchoolInfo, UserRatingMemo } from '../types';
import { X, Star, Save, Check, MessageSquare, Trash2 } from 'lucide-react';

interface MealRatingMemoProps {
  meal: ParsedMeal | null;
  currentSchool: SchoolInfo;
  onClose: () => void;
}

export const MealRatingMemo: React.FC<MealRatingMemoProps> = ({
  meal,
  currentSchool,
  onClose,
}) => {
  const [rating, setRating] = useState<number>(5);
  const [memoText, setMemoText] = useState<string>('');
  const [savedSuccess, setSavedSuccess] = useState(false);

  useEffect(() => {
    if (!meal) return;
    const storageKey = `meal_rating_${currentSchool.SD_SCHUL_CODE}_${meal.dateYmd}_${meal.typeCode}`;
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved) {
        const parsed: UserRatingMemo = JSON.parse(saved);
        setRating(parsed.rating || 5);
        setMemoText(parsed.memo || '');
      } else {
        setRating(5);
        setMemoText('');
      }
    } catch {
      setRating(5);
      setMemoText('');
    }
  }, [meal, currentSchool]);

  if (!meal) return null;

  const storageKey = `meal_rating_${currentSchool.SD_SCHUL_CODE}_${meal.dateYmd}_${meal.typeCode}`;

  const handleSave = () => {
    const data: UserRatingMemo = {
      dateYmd: meal.dateYmd,
      mealTypeCode: meal.typeCode,
      rating,
      memo: memoText.trim(),
      updatedAt: new Date().toISOString(),
    };

    localStorage.setItem(storageKey, JSON.stringify(data));
    setSavedSuccess(true);
    setTimeout(() => {
      setSavedSuccess(false);
      onClose();
    }, 1200);
  };

  const handleDelete = () => {
    localStorage.removeItem(storageKey);
    setRating(5);
    setMemoText('');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 animate-in fade-in duration-200">
      <div className="bg-white rounded-3xl shadow-2xl max-w-md w-full p-5 sm:p-6 space-y-4 border border-slate-100">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div>
            <span className="px-2.5 py-0.5 rounded-lg text-xs font-bold bg-amber-100 text-amber-900">
              {meal.typeName}
            </span>
            <h3 className="text-base font-bold text-slate-900 mt-1">
              급식 평가 및 개인 메모
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Star Rating selector */}
        <div className="space-y-1.5 text-center py-2">
          <label className="text-xs font-semibold text-slate-600 block">
            오늘 급식 만족도를 평가해주세요
          </label>
          <div className="flex items-center justify-center gap-1.5">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                onClick={() => setRating(star)}
                className="p-1 rounded-xl transition-transform hover:scale-110 active:scale-95"
              >
                <Star
                  className={`w-8 h-8 ${
                    star <= rating
                      ? 'text-amber-400 fill-amber-400 drop-shadow-xs'
                      : 'text-slate-200'
                  }`}
                />
              </button>
            ))}
          </div>
        </div>

        {/* Note Textarea */}
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-slate-600 flex items-center gap-1">
            <MessageSquare className="w-3.5 h-3.5 text-slate-400" />
            <span>식단 메모 (나만 보는 공간)</span>
          </label>
          <textarea
            value={memoText}
            onChange={(e) => setMemoText(e.target.value)}
            placeholder="예: 마라탕이랑 꿔바로우 맛있었다! 후식 젤리 최고."
            rows={3}
            className="w-full p-3 bg-slate-50 border border-slate-200 rounded-2xl text-xs font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 transition-all"
          />
        </div>

        {/* Save/Delete buttons */}
        <div className="flex items-center justify-between pt-2">
          <button
            type="button"
            onClick={handleDelete}
            className="text-xs text-rose-600 hover:text-rose-800 font-medium flex items-center gap-1"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>삭제</span>
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-800"
            >
              취소
            </button>
            <button
              type="button"
              onClick={handleSave}
              className="px-5 py-2 bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs rounded-xl shadow-xs transition-colors flex items-center gap-1.5"
            >
              {savedSuccess ? (
                <>
                  <Check className="w-4 h-4" />
                  <span>저장됨!</span>
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  <span>저장하기</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
