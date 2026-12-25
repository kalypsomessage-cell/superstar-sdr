# SUPERSTAR SDR 3.3.0 — bilan avant déploiement

Branche locale `fix/audio-direct`, base `964fdbd`. La sauvegarde Git complète a été vérifiée avant modification. Elle couvre le dépôt. Les données privées de l’iPhone restent sur l’appareil. Les clés locales de mémoires, de favoris et de préférences restent inchangées.

## Réception et accès publics

| Source | Résultat et décision |
|---|---|
| Mont Aigoual, ALL BAND | OpenWebRX+ v1.2.134, /status.json et WSS /ws/. Sélection dynamique des profils publics, décodage IMA ADPCM dans Web Audio. Réception à 145,500 et 432,500 MHz en NFM dans Chromium. Envoi contrôlé des commandes USB, accord +50 kHz et squelch. Aucun enregistrement. |
| Mont Aigoual, PMR446 | Profil public annoncé, accord limité à 446,00625–446,19375 MHz. Intégration disponible, audio non testé en direct. Respecter les restrictions locales et la confidentialité des communications. |
| Mont Aigoual, aviation et marine | Profils annoncés, autorisation d’écoute des contenus non établie. Lecture désactivée. |
| ARA F1SYH | MP3 HTTPS publié, HTTP 200, 24 kHz vérifié avec ffprobe et lecture confirmée dans Chromium. Fréquence fixe. Volume du média soumis aux limites iOS. |
| Kiwi d’origine et Paris F1UBL | Statuts actifs. Relais /health disponible. Les deux essais WSS hors origine de production ont reçu HTTP 403. Le Worker limite l’origine. Aucun contournement. Retester depuis une origine autorisée. |
| F5NKP | Page HTTP disponible, WSS 503. Pas de connexion sécurisée validée. |
| Côtes de Matras | HTTP 530. Disponibilité non établie. |
| F8KCF, QO-100 BATC | Pages WebSDR accessibles. Aucun flux audio autonome autorisé validé. |
| Studio 104, Alsace 68, Bordeaux PMR, Open104, Mumble104 | Pages et accès SvxLink ou Mumble. Aucun flux HTTPS autonome confirmé. |
| France DMR, DMR75, Bordeaux TG446 | Tableaux ou accès numériques, aucun flux autonome validé. |
| Montréal LiveATC et webcam | HTTP 403 pour LiveATC. Page webcam accessible sans autorisation de réutilisation établie. |
| Monaco Radio, Belgique Écoute et France Écoute | Informations de fréquences ou salons Zello modérés. Aucun flux direct validé. |

Une page accessible ne prouve ni le droit de reprendre un flux ni la disponibilité de son audio. Les sources sans flux validé restent consultables dans le catalogue avec lecture désactivée. Aucun renvoi vers un navigateur.

## Vérification

- `node --test --test-isolation=none tests/*.cjs` — 69 réussites. Couverture des scans, reprises, mémoires et favoris, IA locale, arrêt des lecteurs, absence de cadres, décodage fragmenté, accord et squelch.
- Kiwi ignore les pics isolés de moins de 80 ms à moins de 4 dB au-dessus du seuil. Ouverture immédiate sur signal fort, maintien de 2 à 3 secondes. OpenWebRX applique son propre seuil en dB côté serveur.
- Les premiers essais du Mont Aigoual ont dépassé 20 secondes. Délai de connexion porté à 45 secondes. Les essais suivants ont abouti. Les tests confirment les trames décodées, sans attester la présence de voix ni la qualité sonore.
- Chromium tactile à 375 × 812 et 375 × 734. Vérifier sur iPhone 11 Pro physique les zones sûres, les changements de sortie audio, le volume MP3, la reprise PWA et les données existantes. Sur petit écran, la fréquence HF est masquée dans Réglages, Réseaux et ALL BAND.
- Avant publication, valider le PMR si l’écoute est autorisée, les deux Kiwi depuis l’origine autorisée et le fonctionnement sur iOS. Aucun déploiement effectué.
