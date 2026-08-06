import { MealRow, OriginItem, NutritionItem, ParsedDish, ParsedMeal } from '../types';

export function formatDateToYmd(date: Date): string {
  const yyyy = date.getFullYear();
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const dd = String(date.getDate()).padStart(2, '0');
  return `${yyyy}${mm}${dd}`;
}

export function formatYmdToInputDate(ymd: string): string {
  if (!ymd || ymd.length !== 8) return '';
  return `${ymd.substring(0, 4)}-${ymd.substring(4, 6)}-${ymd.substring(6, 8)}`;
}

export function parseInputDateToYmd(inputStr: string): string {
  if (!inputStr) return '';
  return inputStr.replace(/-/g, '');
}

export function formatYmdToReadable(ymd: string): string {
  if (!ymd || ymd.length !== 8) return ymd || '';
  const year = parseInt(ymd.substring(0, 4), 10);
  const month = parseInt(ymd.substring(4, 6), 10);
  const day = parseInt(ymd.substring(6, 8), 10);
  
  const dateObj = new Date(year, month - 1, day);
  const weekdays = ['일', '월', '화', '수', '목', '금', '토'];
  const dayName = weekdays[dateObj.getDay()];

  return `${year}년 ${month}월 ${day}일 (${dayName})`;
}

export function getWeekdayName(ymd: string): string {
  if (!ymd || ymd.length !== 8) return '';
  const year = parseInt(ymd.substring(0, 4), 10);
  const month = parseInt(ymd.substring(4, 6), 10);
  const day = parseInt(ymd.substring(6, 8), 10);
  const dateObj = new Date(year, month - 1, day);
  const weekdays = ['일요일', '월요일', '화요일', '수요일', '목요일', '금요일', '토요일'];
  return weekdays[dateObj.getDay()];
}

export function isWeekend(ymd: string): boolean {
  if (!ymd || ymd.length !== 8) return false;
  const year = parseInt(ymd.substring(0, 4), 10);
  const month = parseInt(ymd.substring(4, 6), 10);
  const day = parseInt(ymd.substring(6, 8), 10);
  const dateObj = new Date(year, month - 1, day);
  const dayOfWeek = dateObj.getDay();
  return dayOfWeek === 0 || dayOfWeek === 6;
}

export function parseDishCategory(name: string): ParsedDish['category'] {
  const clean = name.replace(/\s+/g, '');
  if (/밥|죽|라이스|볶음밥|덮밥|비빔밥|함박|스파게티|파스타|카레|짜장/.test(clean)) return 'rice';
  if (/국|찌개|탕|스프|수제비|우동|라멘|짬뽕|전골|시래기|미역국|소고기국/.test(clean)) return 'soup';
  if (/불고기|갈비|조림|구이|튀김|까스|까츠|스테이크|치킨|꿔바로우|탕수육|돈가스|찜|볶음|강정/.test(clean)) return 'main';
  if (/김치|무침|나물|생채|장아찌|깍두기|겉절이|석박지|동치미|샐러드|무쌈/.test(clean)) return 'side';
  if (/우유|주스|에이드|케이크|푸딩|과일|사과|바나나|포도|요거트|요구르트|아이스크림|떡|빵|만두|핫도그|파이|타르트|음료/.test(clean)) return 'dessert';
  return 'side';
}

export function parseDishText(rawDishText: string, userSelectedAllergies: number[] = []): ParsedDish[] {
  if (!rawDishText) return [];

  // Split by <br/>, <br>, <br />, or newlines
  const rawLines = rawDishText.split(/<br\s*\/?>|\n/gi);

  return rawLines
    .map((line) => line.trim())
    .filter((line) => line.length > 0)
    .map((line, idx) => {
      // Extract allergy numbers inside parenthesis, e.g., (1.2.5.6.10.13)
      const allergyMatch = line.match(/\(([\d\.]+)\)/);
      let allergyCodes: number[] = [];

      if (allergyMatch && allergyMatch[1]) {
        allergyCodes = allergyMatch[1]
          .split('.')
          .map((n) => parseInt(n.trim(), 10))
          .filter((n) => !isNaN(n));
      }

      // Clean dish name by removing (allergy codes) and symbols like *, **, #
      let cleanName = line
        .replace(/\(([\d\.]+)\)/g, '')
        .replace(/[*#]/g, '')
        .trim();

      const category = parseDishCategory(cleanName);

      const containsUserAllergies = allergyCodes.filter((code) =>
        userSelectedAllergies.includes(code)
      );

      return {
        id: `dish-${idx}-${cleanName}`,
        originalText: line,
        cleanName,
        allergyCodes,
        containsUserAllergies,
        category,
      };
    });
}

export function parseOrigins(originText?: string): OriginItem[] {
  if (!originText) return [];

  const lines = originText.split(/<br\s*\/?>|\n/gi);
  const result: OriginItem[] = [];

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('비고')) continue;

    const parts = trimmed.split(':');
    if (parts.length >= 2) {
      const ingredient = parts[0].trim();
      const origin = parts.slice(1).join(':').trim();
      if (ingredient && origin) {
        result.push({ ingredient, origin });
      }
    }
  }

  return result;
}

export function parseNutritionalInfo(nutritionText?: string): NutritionItem[] {
  if (!nutritionText) return [];

  const lines = nutritionText.split(/<br\s*\/?>|\n/gi);
  const result: NutritionItem[] = [];

  const dailyReferenceMap: Record<string, number> = {
    탄수화물: 324, // g
    단백질: 55,   // g
    지방: 54,     // g
    비타민A: 700, // R.E
    티아민: 1.2,  // mg
    리보플라빈: 1.4, // mg
    비타민C: 100, // mg
    칼슘: 700,    // mg
    철분: 12,     // mg
  };

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) continue;

    // Pattern: "탄수화물(g) : 124.4"
    const match = trimmed.match(/^([^(:\s]+)(?:\(([^)]+)\))?\s*:\s*([\d.]+)/);
    if (match) {
      const name = match[1].trim();
      const unit = match[2] ? match[2].trim() : 'g';
      const amount = parseFloat(match[3]);

      let recommendedDailyPct: number | undefined;
      const refKey = Object.keys(dailyReferenceMap).find((k) => name.includes(k));
      if (refKey && dailyReferenceMap[refKey]) {
        recommendedDailyPct = Math.round((amount / dailyReferenceMap[refKey]) * 100);
      }

      result.push({
        name,
        amount,
        unit,
        rawString: trimmed,
        recommendedDailyPct,
      });
    }
  }

  return result;
}

export function parseMealRow(row: MealRow, userAllergies: number[] = []): ParsedMeal {
  const dishes = parseDishText(row.DDISH_NM, userAllergies);
  const origins = parseOrigins(row.ORPLC_INFO || row.ORGC_INFO);
  const nutritionalInfo = parseNutritionalInfo(row.NTR_INFO);

  const calMatch = row.CAL_INFO ? row.CAL_INFO.match(/([\d.]+)/) : null;
  const calorieNum = calMatch ? parseFloat(calMatch[1]) : 0;

  return {
    typeCode: row.MMEAL_SC_CODE,
    typeName: row.MMEAL_SC_NM || (row.MMEAL_SC_CODE === '1' ? '조식' : row.MMEAL_SC_CODE === '2' ? '중식' : '석식'),
    dateYmd: row.MLSV_YMD,
    dishes,
    caloriesRaw: row.CAL_INFO || '0 Kcal',
    calorieNum,
    servings: row.MLSV_FGR ? String(row.MLSV_FGR) : undefined,
    origins,
    nutritionalInfo,
    rawRow: row,
  };
}

export function getWeekDateRange(currentDate: Date): { startYmd: string; endYmd: string; datesYmd: string[] } {
  const dateCopy = new Date(currentDate);
  const day = dateCopy.getDay();
  // Monday is day 1. If Sunday (0), go back 6 days to Monday
  const diffToMonday = day === 0 ? -6 : 1 - day;
  
  const monday = new Date(dateCopy);
  monday.setDate(dateCopy.getDate() + diffToMonday);

  const datesYmd: string[] = [];
  for (let i = 0; i < 7; i++) {
    const d = new Date(monday);
    d.setDate(monday.getDate() + i);
    datesYmd.push(formatDateToYmd(d));
  }

  return {
    startYmd: datesYmd[0],
    endYmd: datesYmd[6],
    datesYmd,
  };
}

export function getMonthDateRange(year: number, month: number): { startYmd: string; endYmd: string; daysInMonth: number } {
  const mm = String(month).padStart(2, '0');
  const startYmd = `${year}${mm}01`;
  const lastDay = new Date(year, month, 0).getDate();
  const endYmd = `${year}${mm}${String(lastDay).padStart(2, '0')}`;

  return {
    startYmd,
    endYmd,
    daysInMonth: lastDay,
  };
}
