export interface SchoolInfo {
  ATPT_OFCDC_SC_CODE: string;
  ATPT_OFCDC_SC_NM: string;
  SD_SCHUL_CODE: string;
  SCHUL_NM: string;
  SCHUL_KND_SC_NM?: string;
  LCTN_SC_NM?: string;
  ORG_RDNMA?: string;
  HMPG_ADRES?: string;
  ORG_TELNO?: string;
}

export interface MealRow {
  ATPT_OFCDC_SC_CODE: string;
  ATPT_OFCDC_SC_NM: string;
  SD_SCHUL_CODE: string;
  SCHUL_NM: string;
  MMEAL_SC_CODE: string; // 1: 조식, 2: 중식, 3: 석식
  MMEAL_SC_NM: string;   // 조식, 중식, 석식
  MLSV_YMD: string;      // YYYYMMDD
  MLSV_FGR?: number | string;
  DDISH_NM: string;      // 메뉴 정보 (HTML <br/> 분리)
  ORPLC_INFO?: string;   // 원산지 정보
  ORGC_INFO?: string;    // 원산지 정보 대안
  CAL_INFO: string;      // 칼로리 정보 (예: 809.9 Kcal)
  NTR_INFO?: string;     // 영양 정보
}

export interface NeisMealResponse {
  mealServiceDietInfo?: [
    { head: [{ list_total_count: number }, { RESULT: { CODE: string; MESSAGE: string } }] },
    { row: MealRow[] }
  ];
  RESULT?: {
    CODE: string;
    MESSAGE: string;
  };
}

export interface NeisSchoolResponse {
  schoolInfo?: [
    { head: [{ list_total_count: number }, { RESULT: { CODE: string; MESSAGE: string } }] },
    { row: SchoolInfo[] }
  ];
  RESULT?: {
    CODE: string;
    MESSAGE: string;
  };
}

export interface ParsedDish {
  id: string;
  originalText: string;
  cleanName: string;
  allergyCodes: number[];
  containsUserAllergies: number[];
  category: 'rice' | 'soup' | 'main' | 'side' | 'dessert' | 'other';
}

export interface OriginItem {
  ingredient: string;
  origin: string;
}

export interface NutritionItem {
  name: string;
  amount: number;
  unit: string;
  rawString: string;
  recommendedDailyPct?: number;
}

export interface ParsedMeal {
  typeCode: string; // "1", "2", "3"
  typeName: string; // "조식", "중식", "석식"
  dateYmd: string;  // YYYYMMDD
  dishes: ParsedDish[];
  caloriesRaw: string;
  calorieNum: number;
  servings?: string;
  origins: OriginItem[];
  nutritionalInfo: NutritionItem[];
  rawRow: MealRow;
}

export interface AllergyMeta {
  code: number;
  name: string;
  emoji: string;
}

export type ViewMode = 'daily' | 'weekly' | 'monthly';

export interface UserRatingMemo {
  dateYmd: string;
  mealTypeCode: string;
  rating: number; // 1~5
  memo: string;
  updatedAt: string;
}
