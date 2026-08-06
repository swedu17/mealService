import { NeisMealResponse, NeisSchoolResponse, SchoolInfo, MealRow } from '../types';

const NEIS_BASE_URL = 'https://open.neis.go.kr/hub';

// Cache in memory to speed up repeated queries
const mealCache = new Map<string, MealRow[]>();
const schoolCache = new Map<string, SchoolInfo[]>();

export async function fetchMealService(params: {
  officeCode: string;
  schoolCode: string;
  ymd?: string;
  fromYmd?: string;
  toYmd?: string;
}): Promise<MealRow[]> {
  const { officeCode, schoolCode, ymd, fromYmd, toYmd } = params;

  const cacheKey = `meal_${officeCode}_${schoolCode}_${ymd || ''}_${fromYmd || ''}_${toYmd || ''}`;
  if (mealCache.has(cacheKey)) {
    return mealCache.get(cacheKey)!;
  }

  const queryParams = new URLSearchParams({
    ATPT_OFCDC_SC_CODE: officeCode,
    SD_SCHUL_CODE: schoolCode,
    type: 'json',
    pIndex: '1',
    pSize: '100',
  });

  if (ymd) {
    queryParams.append('MLSV_YMD', ymd);
  } else {
    if (fromYmd) queryParams.append('MLSV_FROM_YMD', fromYmd);
    if (toYmd) queryParams.append('MLSV_TO_YMD', toYmd);
  }

  const url = `${NEIS_BASE_URL}/mealServiceDietInfo?${queryParams.toString()}`;

  try {
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`HTTP Error: ${response.status}`);
    }

    const data: NeisMealResponse = await response.json();

    if (data.RESULT && data.RESULT.CODE !== 'INFO-000') {
      if (data.RESULT.CODE === 'INFO-200') {
        // No meal data found for this date
        return [];
      }
      throw new Error(data.RESULT.MESSAGE || '급식 정보 조회 실패');
    }

    if (data.mealServiceDietInfo && data.mealServiceDietInfo[1] && data.mealServiceDietInfo[1].row) {
      const rows = data.mealServiceDietInfo[1].row;
      mealCache.set(cacheKey, rows);
      return rows;
    }

    return [];
  } catch (error) {
    console.warn('NEIS Direct Fetch Notice:', error);
    // If browser block or network issue occurs, check if server proxy exists or rethrow
    throw error;
  }
}

export async function searchSchoolByName(
  schoolName: string,
  officeCode?: string
): Promise<SchoolInfo[]> {
  const trimmed = schoolName.trim();
  if (!trimmed) return [];

  const cacheKey = `school_${officeCode || 'all'}_${trimmed}`;
  if (schoolCache.has(cacheKey)) {
    return schoolCache.get(cacheKey)!;
  }

  const queryParams = new URLSearchParams({
    SCHUL_NM: trimmed,
    type: 'json',
    pIndex: '1',
    pSize: '30',
  });

  if (officeCode) {
    queryParams.append('ATPT_OFCDC_SC_CODE', officeCode);
  }

  const url = `${NEIS_BASE_URL}/schoolInfo?${queryParams.toString()}`;

  try {
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`HTTP Error: ${response.status}`);
    }

    const data: NeisSchoolResponse = await response.json();

    if (data.RESULT && data.RESULT.CODE !== 'INFO-000') {
      if (data.RESULT.CODE === 'INFO-200') {
        return [];
      }
      throw new Error(data.RESULT.MESSAGE || '학교 검색 실패');
    }

    if (data.schoolInfo && data.schoolInfo[1] && data.schoolInfo[1].row) {
      const rows = data.schoolInfo[1].row;
      schoolCache.set(cacheKey, rows);
      return rows;
    }

    return [];
  } catch (error) {
    console.error('NEIS School Search Error:', error);
    throw error;
  }
}
