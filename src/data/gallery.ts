export interface GalleryPhoto {
  src: string
  /** Natural size, used to lay out the masonry columns before images load. */
  width: number
  height: number
  /** What the photo shows, for screen readers and Google Images. */
  alt: string
}

export const GALLERY_HERO = {
  image: '/assets/home-al6-4063.jpg',
  title: 'גלריה',
  subtitle: 'תמונה שווה אלף מילים',
}

export const GALLERY_HEADING = {
  title: 'בואו אלינו לוילטה',
  subtitle: 'בית זוגי הממתין לארח אתכם',
}

// In the order of the original gallery.
export const GALLERY_PHOTOS: GalleryPhoto[] = [
  { src: '/assets/gallery-al6-4251.jpg', width: 1653, height: 1100, alt: 'סלון הוילטה עם קירות זכוכית ונוף לגליל המערבי בשקיעה' },
  { src: '/assets/gallery-al6-4239.jpg', width: 1653, height: 1100, alt: 'הסלון תחת תקרת עץ, עם ספה גדולה ונדנדת קש תלויה' },
  { src: '/assets/gallery-al6-4206.jpg', width: 1653, height: 1100, alt: 'הוילטה מבחוץ: מרפסת עץ, שביל אבן ולבנדר' },
  { src: '/assets/gallery-al6-4197.jpg', width: 1653, height: 1100, alt: 'שביל אבן בין עצים, קירות אבן ופרחים' },
  { src: '/assets/gallery-al6-4202.jpg', width: 1653, height: 1100, alt: 'שביל הכניסה לוילטה בין עצי החורש, לעת ערב' },
  { src: '/assets/gallery-al6-4233.jpg', width: 1653, height: 1100, alt: 'מרפסת עץ עם שולחן, כיסאות ויין מול השקיעה מעל הגליל' },
  { src: '/assets/gallery-al6-4170.jpg', width: 732, height: 1100, alt: 'אישה עומדת ליד קיר הזכוכית בסלון' },
  { src: '/assets/gallery-al6-4134.jpg', width: 732, height: 1100, alt: 'אישה שותה יין לבן במרפסת מול הנוף' },
  { src: '/assets/gallery-al6-4122.jpg', width: 1653, height: 1100, alt: 'בקבוק יין מתוצרת המשק שלנו ליד כוס זכוכית' },
  { src: '/assets/gallery-al6-4123.jpg', width: 1653, height: 1100, alt: 'עציץ קרמיקה לבן ועלים ירוקים על מדף עץ' },
  { src: '/assets/gallery-al6-4126.jpg', width: 1653, height: 1100, alt: 'שולחן לשניים במרפסת, עם יין לבן ושתי כוסות מול הנוף' },
  { src: '/assets/gallery-al6-4127.jpg', width: 1653, height: 1100, alt: 'אישה מחייכת עם כוס יין לבן ליד שולחן במרפסת' },
  { src: '/assets/gallery-al6-4180.jpg', width: 1653, height: 1100, alt: 'הסאונה היבשה בחצר, בין קיר אבן לצמחייה' },
  { src: '/assets/gallery-al6-4190.jpg', width: 1653, height: 1100, alt: 'אישה נחה על ספסל העץ בסאונה' },
  { src: '/assets/gallery-al6-4178.jpg', width: 1653, height: 1100, alt: 'פנים הסאונה: ספסלי עץ ודלי עץ' },
  { src: '/assets/gallery-al6-4107.jpg', width: 1653, height: 1100, alt: 'מיטה לבנה ליד חלון פתוח אל העצים' },
  { src: '/assets/gallery-al6-4096.jpg', width: 1653, height: 1100, alt: 'פינת הספה בסלון, עם כריות, שמיכה ונוף מבעד לזכוכית' },
  { src: '/assets/gallery-al6-4066.jpg', width: 1653, height: 1100, alt: 'נדנדת קש תלויה בסלון, ומבעד לזכוכית המרפסת והנוף' },
  { src: '/assets/gallery-al6-4052.jpg', width: 1653, height: 1100, alt: 'פינת אוכל עם שולחן עגול, כיסאות קש ונוף לעצים' },
  { src: '/assets/gallery-al6-4049.jpg', width: 1653, height: 1100, alt: 'כריות ושמיכה ורודה על הספה' },
  { src: '/assets/gallery-al6-4079.jpg', width: 1653, height: 1100, alt: 'הספה לאורך קיר הזכוכית, והמרפסת בחוץ' },
  { src: '/assets/gallery-al6-4101.jpg', width: 1653, height: 1100, alt: 'חדר השינה: מיטה זוגית מול חלונות אל העצים' },
  { src: '/assets/gallery-al6-3970.jpg', width: 1653, height: 1100, alt: 'ארוחת בוקר: לחם, גבינות, זיתים, ירקות וחביתה' },
  { src: '/assets/gallery-al6-3949.jpg', width: 1653, height: 1100, alt: 'לבנדר בחצר ליד המרפסת' },
  { src: '/assets/gallery-al6-3945.jpg', width: 1653, height: 1100, alt: 'שולחן וכיסאות ברזל בפינת ישיבה בחצר, בין סלעים ועצים' },
  { src: '/assets/gallery-al6-3943.jpg', width: 1653, height: 1100, alt: 'מפיץ ריח ואגוזים בצנצנת זכוכית' },
  { src: '/assets/gallery-al6-3939.jpg', width: 1653, height: 1100, alt: 'מבט מהדלת אל המיטה בחדר השינה' },
  { src: '/assets/gallery-03.jpg', width: 1653, height: 1100, alt: 'קונסולת עץ עם צנצנות, מפיץ ריח וספרים' },
  { src: '/assets/gallery-ginatyarak4.jpg', width: 1200, height: 675, alt: 'קטיף חצילים בגינת הירק שלנו' },
  { src: '/assets/gallery-ginatyarak7.jpg', width: 1200, height: 675, alt: 'סל קש עם חצילים, עגבניות ובזיליקום מהגינה' },
  { src: '/assets/gallery-ginatyarak8.jpg', width: 1200, height: 675, alt: 'עגבניות שרי טריות מהגינה בכפות הידיים' },
  { src: '/assets/gallery-mitbah12.jpg', width: 1200, height: 675, alt: 'אופים לחמניות לארוחת הבוקר במטבח' },
  { src: '/assets/gallery-mitbah13.jpg', width: 1200, height: 675, alt: 'לחמניות טריות יוצאות מהתנור' },
  { src: '/assets/gallery-shulahan-1.jpg', width: 1800, height: 1013, alt: 'שולחן ארוחת הבוקר ערוך לשניים, עם מטבלים ומאפים' },
  { src: '/assets/gallery-al6-3866.jpg', width: 1800, height: 1198, alt: 'פינת האוכל מול קירות זכוכית ונוף פתוח' },
  { src: '/assets/gallery-villetapnim5.jpg', width: 1920, height: 1080, alt: 'חדר השינה עם מיטה זוגית לבנה ווילונות' },
  { src: '/assets/gallery-04.jpg', width: 1920, height: 1080, alt: 'הוילטה בין צמרות החורש בהר מתת' },
  { src: '/assets/gallery-shot12.jpg', width: 1600, height: 900, alt: 'זוג מביט מהמרפסת על הרי הגליל בשקיעה' },
  { src: '/assets/hero-jacuzzi.jpg', width: 1800, height: 1013, alt: "הג'קוזי במרפסת מול נוף הגליל" },
  { src: '/assets/gallery-10-breakfast.jpg', width: 1600, height: 900, alt: 'ארוחת בוקר ערוכה לשניים על שולחן עגול' },
  { src: '/assets/gallery-aruha.jpg', width: 1200, height: 675, alt: 'ארוחת בוקר: לחמים, תאנים, גבינות ומטבלים' },
  { src: '/assets/menu-background.jpg', width: 1600, height: 1065, alt: 'הוילטה מוארת בערב, עם שביל אבן ועצים' },
  { src: '/assets/gallery-al6-4241.jpg', width: 1653, height: 1100, alt: 'הסלון: ספה גדולה, שולחן עץ והמטבח הפתוח ברקע' },
]
