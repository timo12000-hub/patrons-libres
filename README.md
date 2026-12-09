# Patrons libres

Appli Android qui rassemble des patrons de couture, broderie, point de croix, tricot, crochet, dentelle, patchwork, macramé, tissage, origami et perles, **uniquement depuis des sources libres ou du domaine public** :
FreeSewing (MIT), Internet Archive (avant 1930), Projet Gutenberg, Wikimedia Commons, Openverse (Creative Commons) et le Metropolitan Museum (CC0).

Elle contient aussi 81 techniques de base illustrées, avec une astuce pour chacune.

- `www/` : l'interface (HTML, CSS, JS) ; `www/js/illus.js` dessine les illustrations, `www/img/fs/` contient les pièces des patrons FreeSewing.
- `android/` : l'enveloppe Android (WebView) et `build.sh`, qui compile sans Gradle.
- `tests/ui_test.py` : tests de l'interface dans Chrome, avec des sources simulées.
- `tests/device/run_device.py` : test sur émulateur Android avec de vraies recherches, lancé par GitHub Actions à chaque envoi. Les captures et le rapport sont publiés sur la branche `test-results`.

Compiler : `android/fetch_toolchain.sh && cd android && ./build.sh`
