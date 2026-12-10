# Patrons libres

Appli Android qui rassemble des patrons de couture, broderie, point de croix, tricot, crochet, dentelle, patchwork, macramé, tissage, origami et perles, **uniquement depuis des sources libres ou du domaine public** :
FreeSewing (MIT), Internet Archive (avant 1930), Projet Gutenberg, Wikimedia Commons, Openverse (Creative Commons) et le Metropolitan Museum (CC0).

Elle contient aussi 81 techniques de base illustrées, avec une astuce pour chacune.

- `www/` : l'interface (HTML, CSS, JS) ; `www/js/illus.js` dessine les illustrations, `www/img/fs/` contient les pièces des patrons FreeSewing.
- `android/` : l'enveloppe Android (WebView) et `build.sh`, qui compile sans Gradle.
- `tests/ui_test.py` : tests de l'interface dans Chrome, avec des sources simulées.
- `tests/device/run_device.py` : test sur émulateur Android avec de vraies recherches, lancé par GitHub Actions à chaque envoi. Les captures et le rapport sont publiés sur la branche `test-results`.

Compiler : `android/fetch_toolchain.sh && cd android && ./build.sh`

## Tutoriels intégrés (v1.3)

Chaque résultat s'ouvre dans l'appli :
- **FreeSewing** : tutoriel complet embarqué (`www/fs/`), généré par `tools/build_fs_docs.py` depuis la documentation FreeSewing (CC BY 4.0). Les modèles aux instructions inachevées sont exclus.
- **Gutenberg** : le livre entier, nettoyé (aucun script), avec ses gravures et un sommaire.
- **Internet Archive** : les pages numérisées, via IIIF.
- **Wikimedia Commons** : uniquement les catégories de patrons, grilles et diagrammes, en grand avec zoom.

Le test émulateur ouvre chaque résultat et vérifie qu'il contient bien un tutoriel sur l'art cherché : voir `liens.md` sur la branche `test-results`.
