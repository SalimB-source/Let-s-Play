package dz.letsplay.officiel;

import android.Manifest;
import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.content.pm.ActivityInfo;
import android.graphics.Color;
import android.graphics.Insets;
import android.media.AudioDeviceInfo;
import android.media.AudioManager;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.view.View;
import android.view.ViewGroup;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.webkit.JavascriptInterface;
import android.webkit.PermissionRequest;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;

import androidx.swiperefreshlayout.widget.SwipeRefreshLayout;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/**
 * Coque Android du site Let's Play (https://let-s-play-nu.vercel.app).
 *
 * Le contenu vit en ligne : chaque mise à jour du site est donc visible
 * dans l'app dès la prochaine ouverture, sans republier l'APK. On ne
 * reconstruit l'APK que pour changer l'icône, le nom, la version ou une
 * fonctionnalité native.
 */
public class MainActivity extends Activity {
    private boolean paysageSablierActif = false;
    private int orientationAvantPaysage = ActivityInfo.SCREEN_ORIENTATION_UNSPECIFIED;

    /** Le jeu occupe l'écran sans passer par la Fullscreen API de la WebView :
     * celle-ci dévorait le premier Retour Android pour sortir du plein écran. */
    private void actualiserPleinEcranJeu() {
        if (videoView != null) return; // Une vidéo conserve sa propre vue plein écran.
        View decor = getWindow().getDecorView();
        boolean jeu = estPageSablier();
        decor.setSystemUiVisibility(jeu
                ? View.SYSTEM_UI_FLAG_LAYOUT_STABLE | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN
                    | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_FULLSCREEN
                    | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY
                : View.SYSTEM_UI_FLAG_VISIBLE);
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
            WindowInsetsController controller = decor.getWindowInsetsController();
            if (controller != null) {
                if (jeu) {
                    controller.setSystemBarsBehavior(WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
                    controller.hide(WindowInsets.Type.systemBars());
                } else {
                    controller.show(WindowInsets.Type.systemBars());
                }
            }
        }
        View content = findViewById(android.R.id.content);
        if (content != null) content.requestApplyInsets();
    }

    @Override
    public void onWindowFocusChanged(boolean hasFocus) {
        super.onWindowFocusChanged(hasFocus);
        if (hasFocus) actualiserPleinEcranJeu();
    }

    /** Rend l'écran à sa rotation naturelle (portrait compris). */
    private void rendreOrientation() {
        if (!paysageSablierActif) return;
        paysageSablierActif = false;
        setRequestedOrientation(orientationAvantPaysage);
    }

    /** Chemins du Sablier, avec et sans le préfixe de base de GitHub Pages. */
    private static final String[] CHEMINS_SABLIER = {
        "/jeu/sablier-de-bab-el",
        "/Let-s-Play/jeu/sablier-de-bab-el",
    };

    /**
     * Sommes-nous **dans le Sablier** ? (écran d'entrée, menu, atelier, souk,
     * mode histoire, duel — tous sous `/jeu/sablier-de-bab-el`).
     *
     * Avant, seul le chemin exact du duel était reconnu : le paysage se
     * relâchait dès le retour au menu. Le jeu se joue pourtant en paysage de
     * bout en bout ; c'est donc toute la section qui compte.
     */
    private boolean estPageSablier() {
        String path = cheminCourant();
        if (path == null) return false;
        for (String base : CHEMINS_SABLIER) {
            if (path.equals(base) || path.equals(base + "/") || path.startsWith(base + "/")) {
                return true;
            }
        }
        return false;
    }

    /** Le chemin courant, si la page affichée est bien le site en https. */
    private String cheminCourant() {
        if (webView == null || webView.getUrl() == null) return null;
        Uri page = Uri.parse(webView.getUrl());
        if (!"https".equals(page.getScheme()) || !SITE_HOST.equals(page.getHost())) return null;
        return page.getPath();
    }



    /** Domaine servi dans la WebView — toute autre URL part vers une app externe. */
    private static final String SITE_HOST = "let-s-play-nu.vercel.app";

    /**
     * **Quel jeu cette APK installe.** Une seule coque, deux applications
     * (comme côté PC, voir `desktop/jeux.js`) :
     *
     *   - cette APK « Let's Play » (`dz.letsplay.officiel`) ouvre **tout le
     *     site** : accueil, articles, hub, et les jeux qu'on y choisit ;
     *   - les APK dédiées (`dz.letsplay.sablier`, `dz.letsplay.vicecity`)
     *     n'ouvrent **que leur jeu**, et n'en sortent pas : c'est
     *     `ROUTE_JEU` qui décide, et `shouldOverrideUrlLoading` qui refuse le
     *     reste. `ROUTE_JEU` vide = site entier, comportement historique.
     *
     * `build.gradle` remplace cette constante au moment du build (jetons
     * `__ROUTE_JEU__` / `__APP_ID__`), pour que le code Java reste unique.
     */
    private static final String ROUTE_JEU = "__ROUTE_JEU__";
    private static final String APP_ID = "__APP_ID__";

    /** Vrai quand cette APK est dédiée à un jeu : on ne sort pas du jeu. */
    private static boolean jeuDedie() {
        return !ROUTE_JEU.isEmpty();
    }

    /**
     * Vrai si l'URL est **celle du jeu** (ou de son sous-arbre), et elle seule.
     * Accepte la barre finale et la requête ; refuse le hub, l'accueil du site,
     * les articles et les autres jeux.
     */
    private static boolean estRouteDuJeu(Uri uri) {
        if (uri == null) return false;
        if (!"https".equals(uri.getScheme()) || !SITE_HOST.equals(uri.getHost())) return false;
        String chemin = uri.getPath() == null ? "/" : uri.getPath();
        while (chemin.length() > 1 && chemin.endsWith("/")) chemin = chemin.substring(0, chemin.length() - 1);
        String route = ROUTE_JEU;
        while (route.length() > 1 && route.endsWith("/")) route = route.substring(0, route.length() - 1);
        return chemin.equals(route) || chemin.startsWith(route + "/");
    }

    private static final String HOME_URL = "https://" + SITE_HOST + (jeuDedie() ? ROUTE_JEU : "/");

    private WebView webView;
    private SwipeRefreshLayout refreshLayout;
    private View videoView;                       // vue vidéo plein écran en cours
    private WebChromeClient.CustomViewCallback videoCallback;
    /** Demande micro/caméra de la WebView en attente d'un accord Android. */
    private PermissionRequest pendingMediaRequest;

    /** Code de la demande d'autorisation micro/caméra (appels vocaux/vidéo). */
    private static final int REQUEST_MEDIA_PERMISSIONS = 4210;

    /**
     * Routage audio d'un appel. Sans ça, Android envoie la voix dans
     * l'écouteur (mode communication) alors que l'appel vidéo sort du
     * haut-parleur : le vocal semble muet quand on regarde l'écran.
     */
    private AudioManager audioManager;
    private boolean callAudioRouted;
    private int savedAudioMode = AudioManager.MODE_NORMAL;
    private boolean savedSpeakerphone;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_main);

        // Android 15 impose l'edge-to-edge avec targetSdk 35 : protéger le
        // contenu des barres système, des encoches et du clavier. Sur les
        // anciennes versions, le décor a déjà retiré les insets qu'il gère.
        View content = findViewById(android.R.id.content);
        content.setOnApplyWindowInsetsListener((view, insets) -> {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
                Insets safeInsets = insets.getInsets((estPageSablier() ? 0 : WindowInsets.Type.systemBars())
                        | WindowInsets.Type.displayCutout() | WindowInsets.Type.ime());
                view.setPadding(safeInsets.left, safeInsets.top,
                        safeInsets.right, safeInsets.bottom);
                // Les marges sont déjà appliquées au conteneur : les consommer
                // évite que la WebView les réapplique via env(safe-area-inset-*).
                return WindowInsets.CONSUMED;
            }
            view.setPadding(estPageSablier() ? 0 : insets.getSystemWindowInsetLeft(),
                    estPageSablier() ? 0 : insets.getSystemWindowInsetTop(),
                    estPageSablier() ? 0 : insets.getSystemWindowInsetRight(),
                    estPageSablier() ? 0 : insets.getSystemWindowInsetBottom());
            WindowInsets consumed = insets.consumeSystemWindowInsets();
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) {
                consumed = consumed.consumeDisplayCutout();
            }
            return consumed;
        });
        content.requestApplyInsets();

        refreshLayout = findViewById(R.id.refresh);
        webView = findViewById(R.id.webview);

        WebSettings settings = webView.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);      // thème, session, quizz, listes…
        settings.setAllowFileAccess(false);
        // Sans ces deux réglages, la WebView ignore `<meta name="viewport">` :
        // elle met la page en page à ~980 px de large (comme un navigateur de
        // bureau) puis la réduit pour la faire tenir dans l'écran. Sur
        // téléphone, on voyait donc la barre de navigation « PC » et les blocs
        // côte à côte au lieu de la mise en page mobile. Avec eux, la fenêtre
        // de mise en page vaut la largeur de l'écran et les requêtes média
        // `max-width:800px` (voir src/styles.css) s'appliquent normalement.
        settings.setUseWideViewPort(true);
        settings.setLoadWithOverviewMode(true);
        // Le son distant arrive après la négociation WebRTC, bien après le
        // clic « Répondre ». Sans ça, la WebView peut refuser de le jouer.
        settings.setMediaPlaybackRequiresUserGesture(false);
        webView.setBackgroundColor(Color.BLACK);
        // Pas de menu contextuel natif sur un appui long (callout iOS équivalent,
        // « enregistrer l'image », sélection de texte Android) : le jeu gère
        // l'appui long lui-même (aperçu des cartes), et le menu système casse
        // la chaîne tactile de la WebView — le jeu devient sourd jusqu'à la
        // prochaine réouverture. Le site étouffe déjà `contextmenu` côté JS ;
        // ici, le geste est neutralisé à la source, avant même la WebView.
        webView.setLongClickable(false);
        webView.setHapticFeedbackEnabled(false);
        webView.setOnLongClickListener(view -> true);
        // Le site demande le haut-parleur le temps de l'appel (voir
        // preferLoudspeaker dans CallsContext). Inerte hors de l'APK.
        webView.addJavascriptInterface(new CallAudioBridge(), "LetsPlayAndroid");

        webView.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                Uri uri = request.getUrl();
                String host = uri.getHost() == null ? "" : uri.getHost();
                // APK dédiée : **on ne sort pas du jeu**. Un lien vers le hub ou
                // un autre jeu est ignoré (la page ne bouge pas) au lieu d'ouvrir
                // le site dans la même fenêtre.
                if (jeuDedie() && (host.equals(SITE_HOST) || host.endsWith("." + SITE_HOST))) {
                    return !estRouteDuJeu(uri);
                }
                if (host.equals(SITE_HOST) || host.endsWith("." + SITE_HOST)) {
                    return false;                 // site de l'émission : on reste dans l'app
                }
                // YouTube, Instagram… : on ouvre l'app dédiée ou le navigateur.
                try {
                    startActivity(new Intent(Intent.ACTION_VIEW, uri));
                } catch (ActivityNotFoundException ignored) {
                }
                return true;
            }

            @Override
            public void onPageFinished(WebView view, String url) {
                refreshLayout.setRefreshing(false);
                actualiserPleinEcranJeu();
                if (!estPageSablier()) rendreOrientation();
                // Le tirage vers le bas recharge la page : sur le duel, ce
                // geste détruirait la partie en cours — et tant que le doigt
                // traîne, la WebView reçoit des `pointercancel` qui annulent
                // l'appui long des cartes. Le pull-to-refresh se désarme sur
                // la page du jeu, comme l'orientation y est verrouillée.
                refreshLayout.setEnabled(!estPageSablier());
            }
        });

        webView.setWebChromeClient(new WebChromeClient() {
            /**
             * Appels vocaux / vidéo du site : la WebView demande le micro
             * et/ou la caméra. Refuser ici rendrait `getUserMedia()`
             * systématiquement impossible dans l'app — donc aucun appel. On
             * n'accorde que ce qui est demandé, et seulement si le joueur a
             * donné l'autorisation Android correspondante (sinon on la lui
             * demande, puis on tranche dans `onRequestPermissionsResult`).
             */
            @Override
            public void onPermissionRequest(PermissionRequest request) {
                List<String> wanted = Arrays.asList(request.getResources());
                boolean needsAudio = wanted.contains(PermissionRequest.RESOURCE_AUDIO_CAPTURE);
                boolean needsVideo = wanted.contains(PermissionRequest.RESOURCE_VIDEO_CAPTURE);

                List<String> granted = new ArrayList<>();
                List<String> missing = new ArrayList<>();
                if (needsAudio) {
                    if (hasPermission(Manifest.permission.RECORD_AUDIO)) {
                        granted.add(PermissionRequest.RESOURCE_AUDIO_CAPTURE);
                    } else {
                        missing.add(Manifest.permission.RECORD_AUDIO);
                    }
                }
                if (needsVideo) {
                    if (hasPermission(Manifest.permission.CAMERA)) {
                        granted.add(PermissionRequest.RESOURCE_VIDEO_CAPTURE);
                    } else {
                        missing.add(Manifest.permission.CAMERA);
                    }
                }

                if (!missing.isEmpty()) {
                    pendingMediaRequest = request;
                    requestPermissions(missing.toArray(new String[0]), REQUEST_MEDIA_PERMISSIONS);
                    return;
                }
                settleMediaRequest(request, granted);
            }

            @Override
            public void onShowCustomView(View view, CustomViewCallback callback) {
                enterFullscreen(view, callback);  // vidéo YouTube en plein écran
            }

            @Override
            public void onHideCustomView() {
                exitFullscreen();
            }
        });

        // D'éventuels liens de téléchargement : délégués au téléphone.
        webView.setDownloadListener((url, userAgent, contentDisposition, mimetype, contentLength) -> {
            try {
                startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(url)));
            } catch (ActivityNotFoundException ignored) {
            }
        });

        refreshLayout.setOnRefreshListener(webView::reload);

        if (savedInstanceState != null) {
            webView.restoreState(savedInstanceState);
        } else {
            webView.loadUrl(HOME_URL);
        }
    }

    /** L'autorisation Android est-elle déjà accordée ? (minSdk 23) */
    private boolean hasPermission(String permission) {
        return checkSelfPermission(permission) == PackageManager.PERMISSION_GRANTED;
    }

    /** Rend la décision à la WebView : ce qui est accordé, le reste refusé. */
    private void settleMediaRequest(PermissionRequest request, List<String> granted) {
        if (request == null) {
            return;
        }
        if (granted.isEmpty()) {
            request.deny();
            return;
        }
        request.grant(granted.toArray(new String[0]));
        if (granted.contains(PermissionRequest.RESOURCE_AUDIO_CAPTURE)) {
            runOnUiThread(this::routeCallToSpeaker);
        }
    }

    private void ensureAudioManager() {
        if (audioManager == null) {
            audioManager = (AudioManager) getSystemService(Context.AUDIO_SERVICE);
        }
    }

    /** Voix dans le haut-parleur, comme l'appel vidéo — pas dans l'écouteur. */
    private void routeCallToSpeaker() {
        ensureAudioManager();
        if (audioManager == null) {
            return;
        }
        if (!callAudioRouted) {
            savedAudioMode = audioManager.getMode();
            savedSpeakerphone = audioManager.isSpeakerphoneOn();
            callAudioRouted = true;
        }
        audioManager.setMode(AudioManager.MODE_IN_COMMUNICATION);
        audioManager.setSpeakerphoneOn(true);
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
            for (AudioDeviceInfo device : audioManager.getAvailableCommunicationDevices()) {
                if (device.getType() == AudioDeviceInfo.TYPE_BUILTIN_SPEAKER) {
                    audioManager.setCommunicationDevice(device);
                    break;
                }
            }
        }
        // API historique : présente depuis bien avant minSdk 23, et suffit à
        // empêcher une autre app de couper la voix. (AudioFocusRequest est
        // API 26 — un champ de ce type ferait planter le chargement de
        // l'activité sur Android 6.)
        audioManager.requestAudioFocus(null, AudioManager.STREAM_VOICE_CALL,
                AudioManager.AUDIOFOCUS_GAIN);
    }

    /** Rend le routage d'avant l'appel (musique, autres apps). */
    private void restoreAudioRoute() {
        if (audioManager == null || !callAudioRouted) {
            return;
        }
        try {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
                audioManager.clearCommunicationDevice();
            }
            audioManager.abandonAudioFocus(null);
            audioManager.setSpeakerphoneOn(savedSpeakerphone);
            audioManager.setMode(savedAudioMode);
        } catch (RuntimeException ignored) {
            // Un appareil peut refuser le changement de mode : l'appel est fini.
        }
        callAudioRouted = false;
    }

    /**
     * Version du moteur d'affichage (« Android System WebView »), telle que
     * l'utilisateur peut la lire dans le Play Store — p. ex. « 104.0.5112.97 ».
     *
     * Pourquoi l'exposer au site : c'est la première question à trancher quand
     * une page ne s'affiche pas dans l'application mais s'affiche dans Chrome.
     * Le panneau de secours d'`index.html` l'affiche, ce qui évite un
     * aller-retour de questions et une capture d'écran de paramètres.
     */
    private String versionMoteur() {
        try {
            String ua = WebSettings.getDefaultUserAgent(this);
            Matcher moteur = Pattern.compile("Chrome/([0-9.]+)").matcher(ua);
            if (moteur.find()) {
                return moteur.group(1);
            }
            return ua;
        } catch (RuntimeException erreur) {
            return "";
        }
    }

    /** Pont appelé par le site : `LetsPlayAndroid.setCallAudio`. */
    private final class CallAudioBridge {
        /** Le compte s'ouvre dans le navigateur, hors de la coque dédiée au jeu. */
        @JavascriptInterface
        public void ouvrirCompte(String url) {
            Uri uri = Uri.parse(url == null ? "" : url);
            if (!"https".equals(uri.getScheme()) || !SITE_HOST.equals(uri.getHost())) return;
            String chemin = uri.getPath();
            if (!"/auth".equals(chemin) && !"/register".equals(chemin)) return;
            runOnUiThread(() -> {
                try {
                    startActivity(new Intent(Intent.ACTION_VIEW, uri));
                } catch (ActivityNotFoundException ignored) {
                }
            });
        }

        /**
         * La section Sablier est **vivante** : écran d'entrée, menu, atelier,
         * souk, histoire, duel. Le site l'appelle à la première ouverture de la
         * route et la relâche à la dernière fermeture (son compteur de sessions
         * fait que refermer le duel ne rend pas la section inactive).
         *
         * **Aucune orientation n'est imposée.** Le Sablier se joue debout comme
         * couché : son plateau est une pile verticale (coque portrait du site,
         * `rpg-portrait.css`), le paysage gardant la sienne. Seul le
         * tirer-pour-rafraîchir est désarmé — il rechargerait la page en pleine
         * partie, et sa prise de doigt annule les appuis longs des cartes.
         */
        @JavascriptInterface
        public void setSablierActif(boolean active) {
            runOnUiThread(() -> {
                refreshLayout.setEnabled(!active);
                actualiserPleinEcranJeu();
            });
        }

        /**
         * Verrouille l'orientation Android en paysage pendant toute la section
         * Sablier. Le site active ce pont à l'entrée et le libère à la sortie.
         * Le même appel désarme aussi le tirer-pour-rafraîchir de la WebView.
         */
        @JavascriptInterface
        public void setPaysageSablier(boolean active) {
            runOnUiThread(() -> {
                if (!active) {
                    rendreOrientation();
                    refreshLayout.setEnabled(true);
                } else if (estPageSablier()) {
                    if (!paysageSablierActif) orientationAvantPaysage = getRequestedOrientation();
                    paysageSablierActif = true;
                    // SENSOR_LANDSCAPE : les deux sens de rotation, jamais le
                    // portrait — y compris sur tablette, où la place ne change
                    // rien à la mise en page prévue pour le paysage.
                    setRequestedOrientation(ActivityInfo.SCREEN_ORIENTATION_SENSOR_LANDSCAPE);
                    // Même en pleine navigation SPA (aucun `onPageFinished` à la
                    // main) : sur le Sablier, le pull-to-refresh est désarmé — il
                    // rechargerait la page en pleine partie, et sa prise de doigt
                    // annule les appuis longs des cartes en cours.
                    refreshLayout.setEnabled(false);
                }
                actualiserPleinEcranJeu();
            });
        }

        /** Ancien nom, gardé pour une page plus ancienne restée en cache. */
        @JavascriptInterface
        public void setDuelLandscape(boolean active) {
            setPaysageSablier(active);
        }

        /** Version du moteur d'affichage, pour le panneau de secours du site. */
        @JavascriptInterface
        public String webViewVersion() {
            return versionMoteur();
        }

        @JavascriptInterface
        public void setCallAudio(boolean active) {
            runOnUiThread(() -> {
                if (active) {
                    routeCallToSpeaker();
                } else {
                    restoreAudioRoute();
                }
            });
        }
    }

    @Override
    public void onRequestPermissionsResult(int requestCode, String[] permissions, int[] grantResults) {
        super.onRequestPermissionsResult(requestCode, permissions, grantResults);
        if (requestCode != REQUEST_MEDIA_PERMISSIONS) {
            return;
        }
        PermissionRequest request = pendingMediaRequest;
        pendingMediaRequest = null;

        List<String> granted = new ArrayList<>();
        for (int i = 0; i < permissions.length; i++) {
            boolean ok = i < grantResults.length && grantResults[i] == PackageManager.PERMISSION_GRANTED;
            if (!ok) {
                continue;
            }
            if (Manifest.permission.RECORD_AUDIO.equals(permissions[i])) {
                granted.add(PermissionRequest.RESOURCE_AUDIO_CAPTURE);
            } else if (Manifest.permission.CAMERA.equals(permissions[i])) {
                granted.add(PermissionRequest.RESOURCE_VIDEO_CAPTURE);
            }
        }
        settleMediaRequest(request, granted);
    }

    /** Affiche une vidéo en plein écran au-dessus de tout. */
    private void enterFullscreen(View view, WebChromeClient.CustomViewCallback callback) {
        if (videoView != null) {
            callback.onCustomViewHidden();
            return;
        }
        videoView = view;
        videoCallback = callback;
        getWindow().getDecorView().setSystemUiVisibility(
                View.SYSTEM_UI_FLAG_FULLSCREEN
                        | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
                        | View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY);
        ((FrameLayout) findViewById(android.R.id.content)).addView(
                view,
                new FrameLayout.LayoutParams(
                        ViewGroup.LayoutParams.MATCH_PARENT,
                        ViewGroup.LayoutParams.MATCH_PARENT));
    }

    /** Quitte le plein écran vidéo. */
    private void exitFullscreen() {
        if (videoView == null) {
            return;
        }
        ((FrameLayout) findViewById(android.R.id.content)).removeView(videoView);
        videoView = null;
        if (videoCallback != null) {
            videoCallback.onCustomViewHidden();
            videoCallback = null;
        }
        actualiserPleinEcranJeu();
    }

    @Override
    public void onBackPressed() {
        if (videoView != null) {
            exitFullscreen();
        } else if (estPageSablier()) {
            // Les écrans du jeu sont des états React, pas des pages WebView.
            // Même si canGoBack() pointe vers le site ou l'écran de connexion,
            // ne jamais franchir le menu principal du Sablier.
            webView.evaluateJavascript(
                    "if (typeof window.letsPlayGameBack === 'function') window.letsPlayGameBack();"
                    + " else if (location.pathname.indexOf('/defi') !== -1)"
                    + " location.assign('/jeu/sablier-de-bab-el');", null);
        } else if (webView.canGoBack()) {
            webView.goBack();
        } else if (!jeuDedie()) {
            super.onBackPressed();
        } // L'APK dédiée reste sur le menu du jeu, jamais sur l'accueil du téléphone.
    }

    @Override
    protected void onSaveInstanceState(Bundle outState) {
        super.onSaveInstanceState(outState);
        webView.saveState(outState);
    }

    @Override
    protected void onDestroy() {
        restoreAudioRoute();
        super.onDestroy();
    }
}
