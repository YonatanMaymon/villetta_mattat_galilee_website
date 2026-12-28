/** A piece of an answer: plain text, or a link to another page of the site (a language-neutral path). */
export type AnswerPart = string | { text: string; href: string }

export interface FaqItem {
  id: string
  question: string
  answer: AnswerPart[]
}

export const FAQ_HERO = {
  image: '/assets/gallery-al6-4206.jpg',
  title: 'שאלות נפוצות',
  subtitle: '',
}

// Approved by the owners word for word (Dec 2026). The FAQPage data Google reads is built from these too
// (src/seo/meta.ts), so the page and the search result always say the same thing.
export const FAQ_ITEMS: FaqItem[] = [
  {
    id: 'one-night',
    question: 'אפשר להזמין לילה אחד?',
    answer: [
      'כן, אין מינימום לילות. על שני לילות ומעלה יש הנחה, והמחירים ',
      { text: 'במחירון', href: '/price' },
      '.',
    ],
  },
  {
    id: 'included',
    question: 'מה כלול בשהייה?',
    answer: [
      "ארוחת בוקר מהמשק, בקבוק יין מהכרם שלנו, שתייה קלה ובירות במקרר, והשימוש בג'קוזי, בסאונה ובחדר הכושר.",
    ],
  },
  {
    id: 'kids-pets',
    question: 'אפשר להגיע עם ילדים, תינוק או כלב?',
    answer: ['לא. הוילטה לזוג אחד בלבד, בלי ילדים, תינוקות ובעלי חיים.'],
  },
  {
    id: 'size',
    question: 'מה גודל הוילטה?',
    answer: ['150 מ"ר לזוג אחד בלבד, מול נוף הגליל, כך שכל המקום שלכם.'],
  },
  {
    id: 'check-in',
    question: 'מתי הכניסה והיציאה?',
    answer: ['כניסה מ-15:00 ויציאה עד 11:00. אם אפשר מוקדם או מאוחר יותר, נעדכן אתכם.'],
  },
  {
    id: 'breakfast',
    question: 'מה יש בארוחת הבוקר?',
    answer: [
      'לחם או לחמניות מחמצת, מאפה ועוגיות ביתיות, ריבה ביתית, גבינות ולבנה, מיץ מפרי העונה או מעשבי התיבול, ' +
        'וממרחים מהירקות של העונה.',
    ],
  },
  {
    id: 'heating',
    question: 'יש חימום בחורף?',
    answer: ['כן. יש חימום תת-רצפתי ומזגן.'],
  },
  {
    id: 'sauna',
    question: 'איך משתמשים בסאונה?',
    answer: ['הסאונה הפינית פועלת בתיאום מראש. ספרו לנו מתי תרצו, ונכין אותה.'],
  },
  {
    id: 'accessibility',
    question: 'הוילטה נגישה?',
    answer: ['כן, הבית נגיש לכיסא גלגלים.'],
  },
  {
    id: 'nearby',
    question: 'מה יש לעשות באזור?',
    answer: [
      'חורפיש במרחק 5 עד 10 דקות, צפת כ-20 דקות והים כ-40 דקות. המלצות נוספות בעמוד ',
      { text: '"מה באזור"', href: '/the-area' },
      '.',
    ],
  },
  {
    id: 'cancellation',
    question: 'מה מדיניות הביטול?',
    answer: [
      'ביטול עד 8 ימים לפני ההגעה ללא חיוב, 4 עד 7 ימים לפני: 50%, ו-3 ימים או פחות: חיוב מלא. ' +
        'אם אורחים אחרים מזמינים מחדש את התאריכים, החיוב מבוטל. ואם המצב הביטחוני מונע את השהייה, ' +
        'הביטול ללא חיוב. הפרטים המלאים ',
      { text: 'בתקנון', href: '/terms' },
      '.',
    ],
  },
  {
    id: 'directions',
    question: 'איך מגיעים?',
    answer: ['הזיתים 16, מתת. בוויז חפשו "וילטה מתת גליל".'],
  },
]
