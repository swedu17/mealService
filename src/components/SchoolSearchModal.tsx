import React, { useState, useEffect } from 'react';
import { SchoolInfo } from '../types';
import { EDUCATION_OFFICES, DEFAULT_SCHOOL } from '../constants/allergies';
import { searchSchoolByName } from '../services/neisApi';
import { Search, X, MapPin, Building2, Phone, ExternalLink, Star, History, Check, Loader2, Sparkles } from 'lucide-react';

interface SchoolSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentSchool: SchoolInfo;
  onSelectSchool: (school: SchoolInfo) => void;
}

export const SchoolSearchModal: React.FC<SchoolSearchModalProps> = ({
  isOpen,
  onClose,
  currentSchool,
  onSelectSchool,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedOfficeCode, setSelectedOfficeCode] = useState<string>('');
  const [searchResults, setSearchResults] = useState<SchoolInfo[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Favorites & Recent Schools from LocalStorage
  const [favorites, setFavorites] = useState<SchoolInfo[]>(() => {
    try {
      const saved = localStorage.getItem('neis_favorite_schools');
      return saved ? JSON.parse(saved) : [DEFAULT_SCHOOL];
    } catch {
      return [DEFAULT_SCHOOL];
    }
  });

  const [recents, setRecents] = useState<SchoolInfo[]>(() => {
    try {
      const saved = localStorage.getItem('neis_recent_schools');
      return saved ? JSON.parse(saved) : [DEFAULT_SCHOOL];
    } catch {
      return [DEFAULT_SCHOOL];
    }
  });

  useEffect(() => {
    if (!isOpen) return;
    setErrorMsg('');
  }, [isOpen]);

  const handleSearch = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const query = searchTerm.trim();
    if (!query) return;

    setIsLoading(true);
    setErrorMsg('');
    setSearchResults([]);

    try {
      const results = await searchSchoolByName(query, selectedOfficeCode || undefined);
      setSearchResults(results);
      if (results.length === 0) {
        setErrorMsg('검색 조건에 해당되는 학교가 없습니다.');
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : '학교 정보를 불러오는 도중 오류가 발생했습니다.';
      setErrorMsg(msg);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSelect = (school: SchoolInfo) => {
    onSelectSchool(school);

    // Update Recents
    setRecents((prev) => {
      const filtered = prev.filter((s) => s.SD_SCHUL_CODE !== school.SD_SCHUL_CODE);
      const updated = [school, ...filtered].slice(0, 5);
      localStorage.setItem('neis_recent_schools', JSON.stringify(updated));
      return updated;
    });

    onClose();
  };

  const toggleFavorite = (e: React.MouseEvent, school: SchoolInfo) => {
    e.stopPropagation();
    setFavorites((prev) => {
      const exists = prev.some((s) => s.SD_SCHUL_CODE === school.SD_SCHUL_CODE);
      const updated = exists
        ? prev.filter((s) => s.SD_SCHUL_CODE !== school.SD_SCHUL_CODE)
        : [school, ...prev];
      localStorage.setItem('neis_favorite_schools', JSON.stringify(updated));
      return updated;
    });
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 animate-in fade-in duration-200">
      <div className="bg-white rounded-3xl shadow-2xl max-w-2xl w-full max-h-[90vh] flex flex-col overflow-hidden border border-slate-100">
        {/* Header */}
        <div className="p-4 sm:p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
          <div>
            <h2 className="text-lg sm:text-xl font-bold text-slate-900 flex items-center gap-2">
              <Building2 className="w-5 h-5 text-emerald-600" />
              학교 검색 및 설정
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              전국 초·중·고등학교를 검색하여 급식 정보를 조회할 수 있습니다.
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Search Input Body */}
        <div className="p-4 sm:p-6 space-y-4 overflow-y-auto flex-1">
          {/* Education Office Filter Chips */}
          <div>
            <label className="text-xs font-semibold text-slate-600 mb-1.5 block">
              지역 교육청 선택
            </label>
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
              <button
                type="button"
                onClick={() => setSelectedOfficeCode('')}
                className={`px-3 py-1 rounded-xl text-xs font-semibold shrink-0 transition-colors ${
                  selectedOfficeCode === ''
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                전국 (전체)
              </button>
              {EDUCATION_OFFICES.map((office) => (
                <button
                  key={office.code}
                  type="button"
                  onClick={() => setSelectedOfficeCode(office.code)}
                  className={`px-3 py-1 rounded-xl text-xs font-semibold shrink-0 transition-colors ${
                    selectedOfficeCode === office.code
                      ? 'bg-emerald-600 text-white shadow-xs'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {office.location}
                </button>
              ))}
            </div>
          </div>

          {/* Search Bar */}
          <form onSubmit={handleSearch} className="flex items-center gap-2">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="학교 이름을 입력하세요 (예: 성일여고, 사직고, 부산)"
                className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all"
                autoFocus
              />
            </div>
            <button
              type="submit"
              disabled={isLoading || !searchTerm.trim()}
              className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-semibold text-sm rounded-2xl transition-colors shadow-xs flex items-center gap-1.5 shrink-0"
            >
              {isLoading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <>
                  <span>검색</span>
                </>
              )}
            </button>
          </form>

          {/* Prompt Default Quick Restore Button */}
          <div className="flex items-center justify-between text-xs text-slate-500 pt-1">
            <span className="flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5 text-amber-500" />
              기본 제공 학교: 성일여자고등학교 (부산)
            </span>
            <button
              onClick={() => handleSelect(DEFAULT_SCHOOL)}
              className="text-emerald-700 font-medium hover:underline hover:text-emerald-800"
            >
              기본 학교 선택하기
            </button>
          </div>

          {/* Error / Status Message */}
          {errorMsg && (
            <div className="p-3 bg-amber-50 border border-amber-200 rounded-2xl text-xs text-amber-800 font-medium">
              {errorMsg}
            </div>
          )}

          {/* Search Results List */}
          {searchResults.length > 0 && (
            <div className="space-y-2">
              <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                검색 결과 ({searchResults.length}건)
              </h3>
              <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                {searchResults.map((school) => {
                  const isCurrent = school.SD_SCHUL_CODE === currentSchool.SD_SCHUL_CODE;
                  const isFav = favorites.some((f) => f.SD_SCHUL_CODE === school.SD_SCHUL_CODE);

                  return (
                    <div
                      key={school.SD_SCHUL_CODE}
                      onClick={() => handleSelect(school)}
                      className={`p-3.5 rounded-2xl border transition-all cursor-pointer flex items-center justify-between gap-3 ${
                        isCurrent
                          ? 'bg-emerald-50/80 border-emerald-300 ring-1 ring-emerald-500/20'
                          : 'bg-white border-slate-200 hover:border-emerald-300 hover:bg-slate-50'
                      }`}
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-bold text-slate-900 text-sm">
                            {school.SCHUL_NM}
                          </span>
                          {school.SCHUL_KND_SC_NM && (
                            <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-slate-100 text-slate-600">
                              {school.SCHUL_KND_SC_NM}
                            </span>
                          )}
                          <span className="text-xs text-emerald-700 font-medium bg-emerald-50 px-2 py-0.5 rounded-md">
                            {school.ATPT_OFCDC_SC_NM}
                          </span>
                        </div>

                        {school.ORG_RDNMA && (
                          <div className="flex items-center gap-1 text-xs text-slate-500 mt-1">
                            <MapPin className="w-3.5 h-3.5 shrink-0" />
                            <span className="truncate">{school.ORG_RDNMA}</span>
                          </div>
                        )}
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          onClick={(e) => toggleFavorite(e, school)}
                          className="p-2 rounded-xl text-slate-400 hover:text-amber-500 hover:bg-amber-50 transition-colors"
                          title="즐겨찾기 추가/해제"
                        >
                          <Star className={`w-4 h-4 ${isFav ? 'fill-amber-400 text-amber-500' : ''}`} />
                        </button>
                        {isCurrent && (
                          <span className="flex items-center gap-1 text-xs font-bold text-emerald-700 bg-emerald-100 px-2.5 py-1 rounded-xl">
                            <Check className="w-3.5 h-3.5" />
                            선택됨
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Favorite & Recent Schools */}
          {searchResults.length === 0 && (
            <div className="space-y-4 pt-2">
              {/* Favorites */}
              {favorites.length > 0 && (
                <div>
                  <h3 className="text-xs font-bold text-slate-500 flex items-center gap-1 mb-2">
                    <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-400" />
                    즐겨찾는 학교
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {favorites.map((school) => (
                      <button
                        key={`fav-${school.SD_SCHUL_CODE}`}
                        onClick={() => handleSelect(school)}
                        className={`px-3 py-1.5 rounded-2xl text-xs font-medium border flex items-center gap-1.5 transition-all ${
                          school.SD_SCHUL_CODE === currentSchool.SD_SCHUL_CODE
                            ? 'bg-emerald-50 text-emerald-800 border-emerald-300 font-bold'
                            : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                        }`}
                      >
                        <span>{school.SCHUL_NM}</span>
                        <span className="text-[10px] text-slate-400">
                          ({school.ATPT_OFCDC_SC_NM.substring(0, 2)})
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Recents */}
              {recents.length > 0 && (
                <div>
                  <h3 className="text-xs font-bold text-slate-500 flex items-center gap-1 mb-2">
                    <History className="w-3.5 h-3.5 text-slate-400" />
                    최근 검색한 학교
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {recents.map((school) => (
                      <button
                        key={`rec-${school.SD_SCHUL_CODE}`}
                        onClick={() => handleSelect(school)}
                        className={`px-3 py-1.5 rounded-2xl text-xs font-medium border flex items-center gap-1.5 transition-all ${
                          school.SD_SCHUL_CODE === currentSchool.SD_SCHUL_CODE
                            ? 'bg-emerald-50 text-emerald-800 border-emerald-300 font-bold'
                            : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                        }`}
                      >
                        <span>{school.SCHUL_NM}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-100 bg-slate-50/50 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 text-sm font-semibold text-slate-600 hover:text-slate-900 transition-colors"
          >
            닫기
          </button>
        </div>
      </div>
    </div>
  );
};
