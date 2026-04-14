import type { W5HType } from '@/types/incidents'

export const W5H_SECTIONS: { type: W5HType; labelEn: string; labelAr: string; descEn: string; descAr: string }[] = [
  { type: 'WHO', labelEn: 'WHO', labelAr: 'من', descEn: 'Who was involved?', descAr: 'من المتورط؟' },
  { type: 'WHAT', labelEn: 'WHAT', labelAr: 'ماذا', descEn: 'What happened?', descAr: 'ماذا حدث؟' },
  { type: 'WHEN', labelEn: 'WHEN', labelAr: 'متى', descEn: 'When did it occur?', descAr: 'متى حدث ذلك؟' },
  { type: 'WHERE', labelEn: 'WHERE', labelAr: 'أين', descEn: 'Where did it happen?', descAr: 'أين حدث ذلك؟' },
  { type: 'WHY', labelEn: 'WHY', labelAr: 'لماذا', descEn: 'Why did it happen?', descAr: 'لماذا حدث؟' },
  { type: 'HOW', labelEn: 'HOW', labelAr: 'كيف', descEn: 'How did it happen?', descAr: 'كيف حدث؟' }
]

export const PREDEFINED_QUESTIONS: Record<string, { key: string; en: string; ar: string }[]> = {
  'WHO': [
    { key: 'who_1', en: 'Who was injured or involved in the incident?', ar: 'من الذي أصيب أو كان له علاقة بالحادث؟' },
    { key: 'who_2', en: 'Who witnessed the incident?', ar: 'من الذي شهد الحادث؟' },
    { key: 'who_3', en: 'Who first reported the incident?', ar: 'من قام بالإبلاغ عن الحادث أولاً؟' }
  ],
  'WHAT': [
    { key: 'what_1', en: 'What exactly occurred?', ar: 'ما الذي حدث بالضبط؟' },
    { key: 'what_2', en: 'What were the direct results/damages?', ar: 'ما هي النتائج أو الأضرار المباشرة؟' },
    { key: 'what_3', en: 'What task was being performed at the time?', ar: 'ما هي المهمة التي كان يتم تنفيذها؟' }
  ],
  'WHEN': [
    { key: 'when_1', en: 'When did the incident occur?', ar: 'متى وقع الحادث بالتحديد؟' },
    { key: 'when_2', en: 'When was the incident reported?', ar: 'متى تم الإبلاغ عنه؟' },
    { key: 'when_3', en: 'When did work start before the incident?', ar: 'متى بدأ العمل قبل الحادث؟' }
  ],
  'WHERE': [
    { key: 'where_1', en: 'Where exactly did the incident happen?', ar: 'أين وقع الحادث بالتحديد؟' },
    { key: 'where_2', en: 'Where was the injured person located?', ar: 'أين كان متواجداً الشخص المصاب؟' },
    { key: 'where_3', en: 'Where were the witnesses located?', ar: 'أين كان الشهود متواجدين؟' }
  ],
  'WHY': [
    { key: 'why_1', en: 'Why did the incident occur?', ar: 'لماذا وقع الحادث؟' },
    { key: 'why_2', en: 'Why were safety controls bypassed/absent?', ar: 'لماذا تم تجاوز ضوابط السلامة أو كانت غائبة؟' },
    { key: 'why_3', en: 'Why was the hazard not identified beforehand?', ar: 'لماذا لم يتم تحديد الخطر مسبقاً؟' }
  ],
  'HOW': [
    { key: 'how_1', en: 'How did the sequence of events unfold?', ar: 'كيف تسلسلت الأحداث وتصاعدت؟' },
    { key: 'how_2', en: 'How was the situation contained?', ar: 'كيف تمت السيطرة على الموقف واحتواؤه؟' },
    { key: 'how_3', en: 'How could this have been prevented?', ar: 'كيف كان من الممكن تفادي هذا الحادث؟' }
  ]
}
