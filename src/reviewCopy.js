// Libellés communs aux tests écrits, aux vidéos et à leurs cartes.
const copy = {
  fr: {
    review: 'TEST', list: 'TESTS', featured: 'À LA UNE', others: 'AUTRES TESTS', latest: 'DERNIER TEST',
    eyebrow: 'LE REGARD DE LA RÉDACTION', title: 'LE TEST', titleAccent: 'À LA UNE.',
    officialVisual: 'VISUEL OFFICIEL', ourScore: 'NOTRE NOTE', read: 'LIRE LE TEST', readLabel: 'MIN DE LECTURE',
    gameScore: 'Note du jeu', campaignScore: 'Note de la campagne', outOfTen: 'sur 10',
    videoReview: 'TEST VIDÉO', videoPlay: 'REGARDER LE TEST VIDÉO', videoStartsAt: 'Lecture à partir de',
    videoYoutubeAt: 'Voir sur YouTube', videoYoutubeFull: 'Voir depuis le début sur YouTube', videoFallback: 'REPLI',
    loading: 'Chargement de la traduction du test…', unavailable: 'La traduction du test est temporairement indisponible.',
    sourceAttribution: 'Cette synthèse de la rédaction s’appuie sur un test publié par ActuGaming. La note et les observations de jeu rapportées proviennent du test d’origine et ne décrivent pas une partie personnelle.',
    sourceScore: 'NOTE DU TEST CITÉ', sourceVerdict: 'EN BREF · D’APRÈS LE TEST CITÉ',
  },
  en: {
    review: 'REVIEW', list: 'REVIEWS', featured: 'FEATURED', others: 'MORE REVIEWS', latest: 'LATEST REVIEW',
    eyebrow: 'THE EDITORIAL VIEW', title: 'FEATURED', titleAccent: 'REVIEW.',
    officialVisual: 'OFFICIAL ARTWORK', ourScore: 'OUR SCORE', read: 'READ THE REVIEW', readLabel: 'MIN READ',
    gameScore: 'Game score', campaignScore: 'Campaign score', outOfTen: 'out of 10',
    videoReview: 'VIDEO REVIEW', videoPlay: 'WATCH THE VIDEO REVIEW', videoStartsAt: 'Starts at',
    videoYoutubeAt: 'Watch on YouTube', videoYoutubeFull: 'Watch from the beginning on YouTube', videoFallback: 'FALLBACK',
    loading: 'Loading the review translation…', unavailable: 'The review translation is temporarily unavailable.',
    sourceAttribution: 'This editorial roundup draws on a review published by ActuGaming. The score and reported gameplay observations come from that review, not a personal playthrough.',
    sourceScore: 'SCORE FROM THE REVIEW CITED', sourceVerdict: 'IN BRIEF · BASED ON THE REVIEW CITED',
  },
  ar: {
    review: 'مراجعة', list: 'المراجعات', featured: 'المختارة', others: 'مراجعات أخرى', latest: 'أحدث مراجعة',
    eyebrow: 'رأي هيئة التحرير', title: 'المراجعة', titleAccent: 'المختارة.',
    officialVisual: 'صورة رسمية', ourScore: 'تقييمنا', read: 'اقرأ المراجعة', readLabel: 'دقائق للقراءة',
    gameScore: 'تقييم اللعبة', campaignScore: 'تقييم الحملة', outOfTen: 'من 10',
    videoReview: 'مراجعة فيديو', videoPlay: 'شاهد المراجعة بالفيديو', videoStartsAt: 'يبدأ الفيديو عند',
    videoYoutubeAt: 'شاهد على YouTube', videoYoutubeFull: 'شاهد من البداية على YouTube', videoFallback: 'البديل',
    loading: 'جارٍ تحميل ترجمة المراجعة…', unavailable: 'ترجمة المراجعة غير متاحة مؤقتًا.',
    sourceAttribution: 'يستند هذا الملخص التحريري إلى مراجعة نشرها ActuGaming. التقييم وملاحظات اللعب المذكورة مأخوذة من المراجعة الأصلية ولا تصف جلسة لعب شخصية.',
    sourceScore: 'تقييم المراجعة المذكورة', sourceVerdict: 'باختصار · وفقًا للمراجعة المذكورة',
  },
};

export const reviewCopy = (lang) => copy[lang] || copy.fr;
