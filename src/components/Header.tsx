import React from 'react';
import { SchoolInfo, ViewMode } from '../types';
import { Utensils, Search, Calendar, CalendarDays, CalendarRange, ShieldAlert, Sparkles, MapPin } from 'lucide-react';

interface HeaderProps {
  currentSchool: SchoolInfo;
  onOpenSchoolSearch: () => void;
  viewMode: ViewMode;
  onViewModeChange: (mode: ViewMode) => void;
  activeAllergyCount: number;
  onToggleAllergyPanel: () => void;
  isAllergyPanelOpen: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  currentSchool,
  onOpenSchoolSearch,
  viewMode,
  onViewModeChange,
  activeAllergyCount,
  onToggleAllergyPanel,
  isAllergyPanelOpen,
}) => {
  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-30 shadow-xs">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3 sm:py-4">
        {/* Top row: Brand & School Selection */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          {/* Logo & School Info */}
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-2xl bg-emerald-600 text-white flex items-center justify-center shadow-md shadow-emerald-600/20 shrink-0">
                <Utensils className="w-5 h-5 sm:w-6 sm:h-6" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="text-lg sm:text-xl font-bold text-slate-900 tracking-tight">
                    급식 알리미
                  </h1>
                  <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                    NEIS
                  </span>
                </div>
                <p className="text-xs text-slate-500 font-medium hidden sm:block">
                  전국 학교 급식 식단표 및 영양 정보
                </p>
              </div>
            </div>

            {/* Mobile School Change Button */}
            <button
              onClick={onOpenSchoolSearch}
              className="md:hidden flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-emerald-50 text-emerald-800 rounded-xl border border-emerald-200 active:bg-emerald-100 transition-colors"
            >
              <Search className="w-3.5 h-3.5" />
              <span>학교 변경</span>
            </button>
          </div>

          {/* School Selector Card & Allergy Toggle */}
          <div className="flex items-center gap-2 sm:gap-3 flex-wrap sm:flex-nowrap">
            {/* Active School Badge */}
            <div className="flex-1 md:flex-none flex items-center justify-between gap-3 px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-2xl text-xs sm:text-sm">
              <div className="flex items-center gap-2 min-w-0">
                <MapPin className="w-4 h-4 text-emerald-600 shrink-0" />
                <div className="min-w-0">
                  <div className="font-semibold text-slate-800 truncate max-w-[180px] sm:max-w-[220px]">
                    {currentSchool.SCHUL_NM}
                  </div>
                  <div className="text-[11px] text-slate-500 truncate">
                    {currentSchool.ATPT_OFCDC_SC_NM}
                  </div>
                </div>
              </div>

              <button
                onClick={onOpenSchoolSearch}
                className="hidden md:flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium bg-white text-slate-700 hover:text-emerald-700 hover:bg-emerald-50 border border-slate-200 rounded-xl transition-all shadow-2xs hover:border-emerald-300"
                title="다른 학교 검색하기"
              >
                <Search className="w-3.5 h-3.5 text-slate-500" />
                <span>학교 변경</span>
              </button>
            </div>

            {/* Allergy Filter Button */}
            <button
              onClick={onToggleAllergyPanel}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-2xl text-xs sm:text-sm font-medium border transition-all shrink-0 ${
                isAllergyPanelOpen || activeAllergyCount > 0
                  ? 'bg-amber-50 text-amber-900 border-amber-300 shadow-2xs'
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
              }`}
            >
              <ShieldAlert className={`w-4 h-4 ${activeAllergyCount > 0 ? 'text-amber-600 fill-amber-100' : 'text-slate-500'}`} />
              <span>알레르기 필터</span>
              {activeAllergyCount > 0 && (
                <span className="w-5 h-5 rounded-full bg-amber-500 text-white font-bold text-[11px] flex items-center justify-center ml-0.5">
                  {activeAllergyCount}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* View Mode Navigation Tabs */}
        <div className="mt-3.5 pt-3 border-t border-slate-100 flex items-center justify-between gap-2 overflow-x-auto no-scrollbar">
          <div className="flex items-center bg-slate-100/80 p-1 rounded-2xl border border-slate-200/60">
            <button
              onClick={() => onViewModeChange('daily')}
              className={`flex items-center gap-1.5 px-3 sm:px-4 py-1.5 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
                viewMode === 'daily'
                  ? 'bg-white text-emerald-800 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Calendar className="w-4 h-4" />
              <span>일간 보기</span>
            </button>

            <button
              onClick={() => onViewModeChange('weekly')}
              className={`flex items-center gap-1.5 px-3 sm:px-4 py-1.5 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
                viewMode === 'weekly'
                  ? 'bg-white text-emerald-800 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <CalendarDays className="w-4 h-4" />
              <span>주간 식단</span>
            </button>

            <button
              onClick={() => onViewModeChange('monthly')}
              className={`flex items-center gap-1.5 px-3 sm:px-4 py-1.5 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
                viewMode === 'monthly'
                  ? 'bg-white text-emerald-800 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <CalendarRange className="w-4 h-4" />
              <span>월간 달력</span>
            </button>
          </div>

          <div className="text-xs text-slate-500 font-medium hidden lg:flex items-center gap-1">
            <Sparkles className="w-3.5 h-3.5 text-amber-500" />
            <span>교육청 실시간 연결 완료</span>
          </div>
        </div>
      </div>
    </header>
  );
};
