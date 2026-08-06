import React from 'react';
import {
  formatYmdToInputDate,
  parseInputDateToYmd,
  formatYmdToReadable,
  formatDateToYmd,
  getWeekdayName,
  isWeekend,
} from '../utils/parser';
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon, RotateCcw, Sparkles } from 'lucide-react';

interface DateNavigatorProps {
  currentYmd: string;
  onYmdChange: (newYmd: string) => void;
}

export const DateNavigator: React.FC<DateNavigatorProps> = ({ currentYmd, onYmdChange }) => {
  const todayYmd = formatDateToYmd(new Date());
  const isToday = currentYmd === todayYmd;
  const weekend = isWeekend(currentYmd);

  const handlePrevDay = () => {
    const y = parseInt(currentYmd.substring(0, 4), 10);
    const m = parseInt(currentYmd.substring(4, 6), 10) - 1;
    const d = parseInt(currentYmd.substring(6, 8), 10);
    const dt = new Date(y, m, d - 1);
    onYmdChange(formatDateToYmd(dt));
  };

  const handleNextDay = () => {
    const y = parseInt(currentYmd.substring(0, 4), 10);
    const m = parseInt(currentYmd.substring(4, 6), 10) - 1;
    const d = parseInt(currentYmd.substring(6, 8), 10);
    const dt = new Date(y, m, d + 1);
    onYmdChange(formatDateToYmd(dt));
  };

  const handleQuickJump = (offsetDays: number) => {
    const dt = new Date();
    dt.setDate(dt.getDate() + offsetDays);
    onYmdChange(formatDateToYmd(dt));
  };

  const handleDateInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    if (val) {
      onYmdChange(parseInputDateToYmd(val));
    }
  };

  return (
    <div className="bg-white rounded-3xl border border-slate-200/80 p-4 sm:p-5 shadow-xs space-y-3">
      {/* Date Navigation Control Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        {/* Navigation Arrows & Readable Date */}
        <div className="flex items-center justify-between sm:justify-start gap-2 sm:gap-4">
          <button
            onClick={handlePrevDay}
            className="w-10 h-10 rounded-2xl bg-slate-50 border border-slate-200 text-slate-700 hover:bg-emerald-50 hover:text-emerald-700 hover:border-emerald-300 transition-all flex items-center justify-center shrink-0"
            title="이전 날짜"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          {/* Date Text & Picker */}
          <div className="relative group flex items-center gap-2">
            <div className="text-center sm:text-left">
              <div className="flex items-center justify-center sm:justify-start gap-2">
                <h2 className="text-lg sm:text-2xl font-black text-slate-900 tracking-tight">
                  {formatYmdToReadable(currentYmd)}
                </h2>
                {isToday && (
                  <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 border border-emerald-200 shrink-0">
                    오늘
                  </span>
                )}
                {weekend && (
                  <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-rose-50 text-rose-700 border border-rose-200 shrink-0">
                    주말
                  </span>
                )}
              </div>
            </div>

            {/* Hidden Input Native Date Picker */}
            <div className="relative cursor-pointer shrink-0">
              <input
                type="date"
                value={formatYmdToInputDate(currentYmd)}
                onChange={handleDateInput}
                className="absolute inset-0 opacity-0 w-full h-full cursor-pointer z-10"
                title="날짜 직접 선택하기"
              />
              <div className="w-9 h-9 rounded-xl bg-slate-100 group-hover:bg-emerald-100 group-hover:text-emerald-800 text-slate-600 flex items-center justify-center transition-colors">
                <CalendarIcon className="w-4 h-4" />
              </div>
            </div>
          </div>

          <button
            onClick={handleNextDay}
            className="w-10 h-10 rounded-2xl bg-slate-50 border border-slate-200 text-slate-700 hover:bg-emerald-50 hover:text-emerald-700 hover:border-emerald-300 transition-all flex items-center justify-center shrink-0"
            title="다음 날짜"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>

        {/* Quick Date Chips */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 no-scrollbar justify-start sm:justify-end">
          {!isToday && (
            <button
              onClick={() => onYmdChange(todayYmd)}
              className="flex items-center gap-1 px-3 py-1.5 bg-emerald-600 text-white rounded-xl text-xs font-bold shadow-xs hover:bg-emerald-700 transition-colors shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>오늘로 이동</span>
            </button>
          )}

          <button
            onClick={() => handleQuickJump(0)}
            className={`px-3 py-1.5 rounded-xl text-xs font-medium border transition-colors shrink-0 ${
              isToday
                ? 'bg-emerald-50 border-emerald-300 text-emerald-800 font-bold'
                : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
            }`}
          >
            오늘
          </button>

          <button
            onClick={() => handleQuickJump(1)}
            className="px-3 py-1.5 bg-slate-50 border border-slate-200 text-slate-700 hover:bg-slate-100 rounded-xl text-xs font-medium transition-colors shrink-0"
          >
            내일
          </button>

          <button
            onClick={() => handleQuickJump(2)}
            className="px-3 py-1.5 bg-slate-50 border border-slate-200 text-slate-700 hover:bg-slate-100 rounded-xl text-xs font-medium transition-colors shrink-0"
          >
            글피 (+2일)
          </button>
        </div>
      </div>
    </div>
  );
};
