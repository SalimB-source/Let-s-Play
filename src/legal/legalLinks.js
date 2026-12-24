/* Libellés affichés sur toutes les pages : à part du texte légal complet, pour
   ne pas alourdir le premier chargement. */
export const LEGAL_CONTACT = 'Letsplay.officiel.press@iris-dz.com';

const links = {
  fr: { contact: 'Contact', notice: { link: 'Mentions légales' }, privacy: { link: 'Confidentialité' } },
  en: { contact: 'Contact', notice: { link: 'Legal notice' }, privacy: { link: 'Privacy' } },
  ar: { contact: 'اتصل بنا', notice: { link: 'إشعار قانوني' }, privacy: { link: 'الخصوصية' } },
};

export const legalLinksFor = (lang) => links[lang] || links.fr;
