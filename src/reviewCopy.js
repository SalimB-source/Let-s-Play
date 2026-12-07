// Libellés communs au gabarit des tests écrits et à leurs cartes.
const copy = {
  fr: {
    review: 'TEST', written: 'TESTS ÉCRITS', featured: 'À LA UNE', latest: 'DERNIER TEST',
    eyebrow: 'LE REGARD DE LA RÉDACTION', title: 'LES TESTS', titleAccent: 'DE CHAFT.',
    officialVisual: 'VISUEL OFFICIEL', ourScore: 'NOTRE NOTE', read: 'LIRE LE TEST', readLabel: 'MIN DE LECTURE',
    gameScore: 'Note du jeu', campaignScore: 'Note de la campagne', outOfTen: 'sur 10',
    videoReview: 'TEST VIDÉO', videoPlay: 'REGARDER LE TEST VIDÉO', videoStartsAt: 'Lecture à partir de',
    videoYoutubeAt: 'Voir sur YouTube', videoYoutubeFull: 'Voir depuis le début sur YouTube', videoFallback: 'REPLI',
    loading: 'Chargement de la traduction du test…', unavailable: 'La traduction du test est temporairement indisponible.',
  },
  en: {
    review: 'REVIEW', written: 'WRITTEN REVIEWS', featured: 'FEATURED', latest: 'LATEST REVIEW',
    eyebrow: 'THE EDITORIAL VIEW', title: 'CHAFT’S', titleAccent: 'REVIEWS.',
    officialVisual: 'OFFICIAL ARTWORK', ourScore: 'OUR SCORE', read: 'READ THE REVIEW', readLabel: 'MIN READ',
    gameScore: 'Game score', campaignScore: 'Campaign score', outOfTen: 'out of 10',
    videoReview: 'VIDEO REVIEW', videoPlay: 'WATCH THE VIDEO REVIEW', videoStartsAt: 'Starts at',
    videoYoutubeAt: 'Watch on YouTube', videoYoutubeFull: 'Watch from the beginning on YouTube', videoFallback: 'FALLBACK',
    loading: 'Loading the review translation…', unavailable: 'The review translation is temporarily unavailable.',
  },
  ar: {
    review: 'مراجعة', written: 'مراجعات مكتوبة', featured: 'المختارة', latest: 'أحدث مراجعة',
    eyebrow: 'رأي هيئة التحرير', title: 'مراجعات', titleAccent: 'شافت.',
    officialVisual: 'صورة رسمية', ourScore: 'تقييمنا', read: 'اقرأ المراجعة', readLabel: 'دقائق للقراءة',
    gameScore: 'تقييم اللعبة', campaignScore: 'تقييم الحملة', outOfTen: 'من 10',
    videoReview: 'مراجعة فيديو', videoPlay: 'شاهد المراجعة بالفيديو', videoStartsAt: 'يبدأ الفيديو عند',
    videoYoutubeAt: 'شاهد على YouTube', videoYoutubeFull: 'شاهد من البداية على YouTube', videoFallback: 'البديل',
    loading: 'جارٍ تحميل ترجمة المراجعة…', unavailable: 'ترجمة المراجعة غير متاحة مؤقتًا.',
  },
};

export const reviewCopy = (lang) => copy[lang] || copy.fr;
