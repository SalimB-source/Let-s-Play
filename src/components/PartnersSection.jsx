import React, { useState } from 'react';
import { partners } from '../partnersData';
import { useLanguage } from '../i18n/LanguageContext';
import PartnerMark from './PartnerMark';

// Faute de site partenaire, certaines fiches renvoient vers nos propres pages :
// leur logo reste une image, sans lien trompeur.
const OWN_PAGE = /letsplay\.officiel/;

export default function PartnersSection() {
  const { lang } = useLanguage();
  const [paused, setPaused] = useState(false);
  const isFr = lang === 'fr';
  const isAr = lang === 'ar';
  const copy = isAr
    ? { label: '03 / الفعاليات', meta: 'معلنون · إعلام · ألعاب', eyebrow: 'على أرض الواقع', titleA: 'العلامات،', titleB: 'والمجتمعات.', text: 'اتصالات الجزائر، أوريدو، جازي وغيرها: العلامات ووسائل الإعلام التي ترافق البرنامج.', link: 'المصدر', explainer: 'تعرّف على 7ouma Arena' }
    : isFr
      ? { label: '05 / EVENTS', meta: 'ANNONCEURS · MÉDIAS · GAMING', eyebrow: 'Sur le terrain', titleA: 'LES MARQUES,', titleB: 'LES COMMUNAUTÉS.', text: 'Algérie Télécom, Ooredoo, Djezzy… : les marques et les médias qui accompagnent l’émission.', link: 'Source', explainer: 'Comprendre 7ouma Arena' }
      : { label: '05 / EVENTS', meta: 'ADVERTISERS · MEDIA · GAMING', eyebrow: 'On the ground', titleA: 'THE BRANDS,', titleB: 'THE COMMUNITIES.', text: 'Algeria Telecom, Ooredoo, Djezzy and more: the brands and media that support the show.', link: 'Source', explainer: 'Understand 7ouma Arena' };

  return (
    <section className="partners" id="events">
      <div className="wrap">
      <div className="section-label">
        <span>{copy.label.split(' / ')[1]}</span><span>{copy.meta}</span>
      </div>

      <div className="partners-head">
        <div>
          <p className="eyebrow"><span className="live-dot" /> {copy.eyebrow}</p><h2>{copy.titleA}<br /><em>{copy.titleB}</em></h2>
        </div>
        <div className="partners-head-side">
          <p className="partners-intro">{copy.text}</p>
        </div>
      </div>

      </div>
      <div className="partners-marquee" data-paused={paused}>
        <div className="partners-marquee-track">
          {[0, 1].map((copyIndex) => (
            <ul className="partners-marquee-group" key={copyIndex} aria-hidden={copyIndex === 1 ? true : undefined}>
              {partners.map((partner) => (
                <li className={`partners-marquee-item partners-marquee-item--${partner.id}`} key={partner.id}>
                  {partner.external && !OWN_PAGE.test(partner.external) ? (
                    <a href={partner.external} target="_blank" rel="noopener noreferrer" tabIndex={copyIndex === 1 ? -1 : undefined}>
                      <PartnerMark partner={partner} size="marquee" showText={false} />
                    </a>
                  ) : <PartnerMark partner={partner} size="marquee" showText={false} />}
                </li>
              ))}
            </ul>
          ))}
        </div>
        <button
          className="partners-marquee-toggle"
          type="button"
          onClick={() => setPaused(!paused)}
          aria-pressed={paused}
          aria-label={isAr ? 'إيقاف التمرير مؤقتًا' : isFr ? 'Mettre le défilement en pause' : 'Pause scrolling'}
        >
          <span aria-hidden="true">{paused ? '▶' : 'Ⅱ'}</span>
        </button>
      </div>
    </section>
  );
}
