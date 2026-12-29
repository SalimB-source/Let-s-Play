/* Contenu des pages légales. Il décrit ce que le site fait réellement :
   toute nouvelle donnée collectée ou tout nouveau service externe doit être
   ajouté ici, dans les trois langues, et la date mise à jour. */
import { LEGAL_CONTACT } from './legalLinks.js';

const PUBLISHER = 'Iris Studio';
const ADDRESS = '24 Av. Mustapha Ali Khodja, El Biar 16000';
const DIRECTOR = 'Rebai Chentli';
const HOST = 'Vercel Inc., 440 N Barranca Ave #4133, Covina, CA 91723, USA — privacy@vercel.com';

/* Isole un texte latin dans une phrase arabe : sans cela, les numéros d'une
   adresse changent de place à l'affichage. */
const ltr = (text) => `\u2066${text}\u2069`;

export const legalContent = {
  fr: {
    contact: 'Nous écrire', updated: 'Mis à jour le 27 décembre 2026',
    notice: {
      title: 'Mentions légales',
      sections: [
        ['Éditeur', [`Le site letsplay-dz.com est édité par ${PUBLISHER}.`, `Adresse : ${ADDRESS}, Alger, Algérie`, `Directeur : ${DIRECTOR}`, `Contact : ${LEGAL_CONTACT}`]],
        ['Hébergeur', [`Le site est hébergé par ${HOST}`]],
        ['Contenus et marques', [
          'Les textes, l’identité visuelle et les jeux créés pour Let’s Play appartiennent à leurs auteurs. Toute reprise demande un accord préalable.',
          'Les noms, marques, images et bandes-annonces de jeux, films et produits cités appartiennent à leurs propriétaires. Pour demander un retrait ou une correction, écris-nous.',
        ]],
        ['Contenus publiés par les membres', ['Chaque membre est responsable de ce qu’il publie. Un commentaire ou un message peut être signalé depuis le site, et retiré s’il est contraire à la loi ou aux règles de la communauté.']],
      ],
    },
    privacy: {
      title: 'Politique de confidentialité',
      sections: [
        ['Qui est responsable', [`${PUBLISHER} est responsable des données collectées sur letsplay-dz.com. Contact : ${LEGAL_CONTACT}`]],
        ['Ce que nous collectons', [
          'Sans compte : tu peux lire le site sans t’inscrire. Nous comptons le nombre de vues de chaque article, sans l’associer à ton identité.',
          'Dans Le Sablier : nous comptons les grandes étapes (premier duel, tutoriel, retour dans le jeu) et les erreurs techniques, sans ton nom, ton compte ni numéro d’appareil. Si ton navigateur demande à ne pas être pisté, rien n’est compté.',
          'Avec un compte : ton adresse e-mail, ton pseudo, ton avatar et ton mot de passe, que nous ne pouvons pas lire. Si tu passes par Google, nous recevons ton e-mail et les informations de base de ton profil.',
          'Selon ton usage : commentaires, réactions, groupes, amis, messages privés, signalements, résultats de quizz et progression dans les jeux.',
          'Appels vocaux et vidéo : le micro et la caméra ne s’activent qu’avec ton autorisation.',
        ]],
        ['Pourquoi', ['Ces données servent à faire fonctionner ton compte, la communauté et les jeux, à modérer les contenus et à protéger le site contre les robots. Nous ne vendons pas tes données.']],
        ['Services externes', [
          'Vercel héberge le site. Supabase gère les comptes et la base de données.',
          'Cloudflare Turnstile vérifie que les inscriptions viennent de vraies personnes. Google fournit la connexion par compte Google, les polices et un serveur qui aide à établir les appels. YouTube diffuse les vidéos intégrées.',
          'Ces services reçoivent des informations techniques, comme ton adresse IP, et peuvent les traiter hors d’Algérie, selon leurs propres règles.',
        ]],
        ['Sur ton appareil', ['Le navigateur garde ta session, ta langue, ton thème et une partie de ta progression. Tu peux les effacer dans ses réglages. Les vidéos YouTube et les services de connexion peuvent déposer leurs propres cookies.']],
        ['Combien de temps', ['Les données de ton compte sont gardées tant qu’il existe. Quand tu le supprimes, ton profil et les contenus qui y sont liés sont supprimés de notre base.']],
        ['Tes droits', [
          'Tu peux demander à consulter tes données, à les corriger, à les supprimer ou t’opposer à leur utilisation, comme le prévoit la loi algérienne n° 18-07 modifiée.',
          `Tu peux supprimer ton compte depuis ton profil. Si tu utilises Google ou si cela ne fonctionne pas, écris à ${LEGAL_CONTACT}. Tu peux aussi saisir l’Autorité nationale de protection des données à caractère personnel (ANPDP).`,
        ]],
      ],
    },
    signup: 'En créant un compte, tu confirmes avoir lu notre', signupLink: 'politique de confidentialité',
  },
  en: {
    contact: 'Contact us', updated: 'Updated 27 December 2026',
    notice: {
      title: 'Legal notice',
      sections: [
        ['Publisher', [`letsplay-dz.com is published by ${PUBLISHER}.`, `Address: ${ADDRESS}, Algiers, Algeria`, `Director: ${DIRECTOR}`, `Contact: ${LEGAL_CONTACT}`]],
        ['Hosting', [`The site is hosted by ${HOST}`]],
        ['Content and trademarks', [
          'The texts, visual identity and games created for Let’s Play belong to their authors. Reusing them requires prior permission.',
          'The names, trademarks, images and trailers of the games, films and products mentioned belong to their owners. To request a removal or correction, write to us.',
        ]],
        ['Content posted by members', ['Members are responsible for what they post. A comment or message can be reported from the site, and removed if it breaks the law or the community rules.']],
      ],
    },
    privacy: {
      title: 'Privacy policy',
      sections: [
        ['Who is responsible', [`${PUBLISHER} is responsible for the data collected on letsplay-dz.com. Contact: ${LEGAL_CONTACT}`]],
        ['What we collect', [
          'Without an account: you can read the site without signing up. We count the views of each article without linking them to your identity.',
          'In Le Sablier: we count the main steps (first duel, tutorial, coming back to the game) and technical errors, without your name, account or any device number. If your browser asks not to be tracked, nothing is counted.',
          'With an account: your email address, gamertag, avatar and password, which we cannot read. If you sign in with Google, we receive your email and basic profile information.',
          'Depending on what you use: comments, reactions, groups, friends, private messages, reports, quiz results and game progress.',
          'Voice and video calls: the microphone and camera only turn on with your permission.',
        ]],
        ['Why', ['This data is used to run your account, the community and the games, to moderate content and to protect the site from bots. We do not sell your data.']],
        ['External services', [
          'Vercel hosts the site. Supabase manages accounts and the database.',
          'Cloudflare Turnstile checks that sign-ups come from real people. Google provides Google sign-in, the fonts and a server that helps set up calls. YouTube plays the embedded videos.',
          'These services receive technical information, such as your IP address, and may process it outside Algeria under their own rules.',
        ]],
        ['On your device', ['Your browser keeps your session, language, theme and part of your progress. You can clear them in its settings. YouTube videos and sign-in services may set their own cookies.']],
        ['How long', ['Your account data is kept for as long as the account exists. When you delete it, your profile and the content linked to it are removed from our database.']],
        ['Your rights', [
          'You can ask to see, correct or delete your data, or object to its use, as provided by Algerian law no. 18-07 as amended.',
          `You can delete your account from your profile. If you use Google sign-in or if this does not work, write to ${LEGAL_CONTACT}. You can also contact Algeria’s data protection authority (ANPDP).`,
        ]],
      ],
    },
    signup: 'By creating an account, you confirm that you have read our', signupLink: 'privacy policy',
  },
  ar: {
    contact: 'راسلنا', updated: 'آخر تحديث: 27 ديسمبر 2026',
    notice: {
      title: 'إشعار قانوني',
      sections: [
        ['الناشر', [`موقع letsplay-dz.com تنشره ${PUBLISHER}.`, `العنوان: ${ltr(ADDRESS)}، الجزائر`, `المدير: ${DIRECTOR}`, `للتواصل: ${LEGAL_CONTACT}`]],
        ['الاستضافة', [`يستضيف الموقع: ${ltr(HOST)}`]],
        ['المحتوى والعلامات التجارية', [
          'النصوص والهوية البصرية والألعاب المنجزة لـ Let’s Play ملك لأصحابها، وتتطلب إعادة استخدامها موافقة مسبقة.',
          'أسماء الألعاب والأفلام والمنتجات المذكورة وعلاماتها وصورها ومقاطعها الدعائية ملك لأصحابها. لطلب حذف أو تصحيح، راسلنا.',
        ]],
        ['محتوى الأعضاء', ['كل عضو مسؤول عمّا ينشره. يمكن الإبلاغ عن أي تعليق أو رسالة من الموقع، وحذفه إذا خالف القانون أو قواعد المجتمع.']],
      ],
    },
    privacy: {
      title: 'سياسة الخصوصية',
      sections: [
        ['المسؤول عن البيانات', [`${PUBLISHER} مسؤولة عن البيانات المجموعة على letsplay-dz.com. للتواصل: ${LEGAL_CONTACT}`]],
        ['ما الذي نجمعه', [
          'دون حساب: يمكنك قراءة الموقع دون تسجيل. نحسب عدد مشاهدات كل مقال دون ربطها بهويتك.',
          'في لعبة Le Sablier: نحسب المراحل الرئيسية (أول مبارزة، الدرس التعليمي، العودة إلى اللعبة) والأخطاء التقنية، دون اسمك أو حسابك أو أي رقم لجهازك. إذا طلب متصفحك عدم التتبع، فلا نحسب شيئًا.',
          'مع حساب: بريدك الإلكتروني واسمك المستعار وصورتك وكلمة المرور التي لا يمكننا قراءتها. إذا سجّلت الدخول عبر Google، نستلم بريدك ومعلومات ملفك الأساسية.',
          'حسب استخدامك: التعليقات والتفاعلات والمجموعات والأصدقاء والرسائل الخاصة والبلاغات ونتائج الاختبارات والتقدم في الألعاب.',
          'المكالمات الصوتية والمرئية: لا يعمل الميكروفون والكاميرا إلا بإذنك.',
        ]],
        ['لماذا', ['تُستخدم هذه البيانات لتشغيل حسابك والمجتمع والألعاب، وللإشراف على المحتوى وحماية الموقع من الروبوتات. نحن لا نبيع بياناتك.']],
        ['الخدمات الخارجية', [
          'تستضيف Vercel الموقع، وتدير Supabase الحسابات وقاعدة البيانات.',
          'يتحقق Cloudflare Turnstile من أن التسجيلات من أشخاص حقيقيين. توفر Google تسجيل الدخول والخطوط وخادمًا يساعد على إجراء المكالمات. ويعرض YouTube الفيديوهات المدمجة.',
          'تستلم هذه الخدمات معلومات تقنية، مثل عنوان IP، وقد تعالجها خارج الجزائر وفق قواعدها الخاصة.',
        ]],
        ['على جهازك', ['يحتفظ المتصفح بجلستك ولغتك ومظهر الموقع وجزء من تقدمك، ويمكنك مسحها من إعداداته. قد تضع فيديوهات YouTube وخدمات تسجيل الدخول ملفات تعريف ارتباط خاصة بها.']],
        ['مدة الحفظ', ['تُحفظ بيانات حسابك ما دام موجودًا. عند حذفه، يُحذف ملفك والمحتوى المرتبط به من قاعدة بياناتنا.']],
        ['حقوقك', [
          'يمكنك طلب الاطلاع على بياناتك أو تصحيحها أو حذفها أو الاعتراض على استخدامها، وفق القانون الجزائري رقم 18-07 المعدل.',
          `يمكنك حذف حسابك من ملفك الشخصي. إذا كنت تستخدم Google أو تعذّر ذلك، راسل ${LEGAL_CONTACT}. ويمكنك أيضًا اللجوء إلى السلطة الوطنية لحماية المعطيات ذات الطابع الشخصي (ANPDP).`,
        ]],
      ],
    },
    signup: 'بإنشاء حساب، تؤكد أنك قرأت', signupLink: 'سياسة الخصوصية',
  },
};

export const legalFor = (lang) => legalContent[lang] || legalContent.fr;
