/* Données embarquées : arts, mots-clés, catalogue FreeSewing, techniques de base. */
"use strict";

var CRAFTS = [
  { id: "couture",   nom: "Couture",        en: "sewing pattern",          commons: "sewing pattern",        met: "pattern dress",     ia: "dressmaking OR sewing OR tailoring" },
  { id: "broderie",  nom: "Broderie",       en: "embroidery pattern",      commons: "embroidery pattern",    met: "embroidery",        ia: "embroidery" },
  { id: "croix",     nom: "Point de croix", en: "cross stitch pattern",    commons: "cross-stitch pattern",  met: "sampler",           ia: "\"cross stitch\" OR \"cross-stitch\" OR sampler" },
  { id: "tricot",    nom: "Tricot",         en: "knitting pattern",        commons: "knitting chart",        met: "knitted",           ia: "knitting" },
  { id: "crochet",   nom: "Crochet",        en: "crochet pattern",         commons: "crochet pattern",       met: "crochet",           ia: "crochet" },
  { id: "dentelle",  nom: "Dentelle",       en: "lace pattern",            commons: "bobbin lace pattern",   met: "lace pattern",      ia: "lace OR \"lace-making\" OR tatting" },
  { id: "patchwork", nom: "Patchwork",      en: "quilt block pattern",     commons: "quilt pattern",         met: "quilt",             ia: "quilting OR patchwork OR quilts" },
  { id: "macrame",   nom: "Macramé",        en: "macrame knot",            commons: "macrame",               met: "macrame",           ia: "macrame OR knots" },
  { id: "tissage",   nom: "Tissage",        en: "weaving draft pattern",   commons: "weaving draft",         met: "woven textile pattern", ia: "weaving OR \"hand-loom\"" },
  { id: "origami",   nom: "Origami",        en: "origami diagram",         commons: "origami crease pattern", met: "paper folding",    ia: "\"paper folding\" OR origami OR kindergarten" },
  { id: "perles",    nom: "Perles",         en: "beadwork pattern",        commons: "beadwork",              met: "beadwork",          ia: "beadwork OR beads" }
];

/* Petit dictionnaire français -> anglais pour interroger les sources anglophones. */
var DICO = {
  "robe":"dress","jupe":"skirt","pantalon":"trousers","short":"shorts","chemise":"shirt","chemisier":"blouse",
  "veste":"jacket","manteau":"coat","pull":"sweater","gilet":"cardigan","bonnet":"hat","chapeau":"hat",
  "écharpe":"scarf","echarpe":"scarf","chaussette":"socks","chaussettes":"socks","moufle":"mittens","moufles":"mittens",
  "gant":"gloves","gants":"gloves","sac":"bag","trousse":"pouch","tablier":"apron","coussin":"cushion",
  "couverture":"blanket","plaid":"blanket","nappe":"tablecloth","rideau":"curtain","poupée":"doll","poupee":"doll",
  "peluche":"plush","doudou":"plush","bébé":"baby","bebe":"baby","enfant":"child","fleur":"flower","fleurs":"flowers",
  "rose":"rose","oiseau":"bird","oiseaux":"birds","chat":"cat","chien":"dog","lapin":"rabbit","cheval":"horse",
  "papillon":"butterfly","arbre":"tree","feuille":"leaf","feuilles":"leaves","étoile":"star","etoile":"star",
  "coeur":"heart","cœur":"heart","alphabet":"alphabet","lettre":"letter","lettres":"letters","monogramme":"monogram",
  "noël":"christmas","noel":"christmas","géométrique":"geometric","geometrique":"geometric","bordure":"border",
  "frise":"border","motif":"motif","napperon":"doily","col":"collar","dentelle":"lace","mouchoir":"handkerchief",
  "bijou":"jewelry","bracelet":"bracelet","collier":"necklace","suspension":"hanger","tapis":"rug",
  "panier":"basket","corbeille":"basket","ancien":"antique","vintage":"vintage","médiéval":"medieval","medieval":"medieval",
  "japonais":"japanese","grue":"crane","boîte":"box","boite":"box","bateau":"boat","avion":"airplane"
};

/* Catalogue FreeSewing (patrons libres sur mesure). Nom de code, titre, catégorie, mots anglais. */
var FREESEWING = [
  ["aaron","Débardeur","Hauts","tank top a-shirt"],
  ["teagan","T-shirt","Hauts","t-shirt tee"],
  ["simon","Chemise boutonnée","Hauts","button down shirt"],
  ["simone","Chemise boutonnée (version poitrine)","Hauts","button down shirt bust"],
  ["shelly","Tee-shirt raglan, idéal pour la baignade","Hauts","raglan shirt swim"],
  ["tina","Haut cache-cœur (faux portefeuille)","Hauts","wrap top"],
  ["toni","Haut ajusté","Hauts","fitted top"],
  ["tristan","Haut ajusté à coutures princesse","Hauts","fitted top princess seams corset"],
  ["diana","Haut à col drapé","Hauts","draped neck top"],
  ["tamiko","Haut zéro déchet","Hauts","zero waste top"],
  ["sabrina","Brassière de sport","Hauts","sports top bra"],
  ["sven","Pull simple","Pulls & sweats","sweater jumper"],
  ["hugo","Sweat à capuche à manches raglan","Pulls & sweats","hoodie jumper raglan"],
  ["huey","Sweat zippé à capuche","Pulls & sweats","zip hoodie"],
  ["hannah","Sweat à capuche","Pulls & sweats","hoodie"],
  ["yuri","Pull habillé sans zip","Pulls & sweats","sweater zipless"],
  ["jett","Blouson bomber ou teddy","Vestes & manteaux","bomber letterman jacket"],
  ["devon","Veste en jean","Vestes & manteaux","denim jacket"],
  ["jaeger","Veste sport (blazer)","Vestes & manteaux","sport coat blazer jacket"],
  ["carlton","Long manteau (Sherlock Holmes)","Vestes & manteaux","long coat sherlock"],
  ["carlita","Long manteau (Sherlock Holmes), version poitrine","Vestes & manteaux","long coat sherlock"],
  ["wahid","Gilet de costume ajusté","Vestes & manteaux","waistcoat vest"],
  ["charlie","Pantalon chino","Pantalons & shorts","chino trousers pants"],
  ["paco","Pantalon d'été","Pantalons & shorts","summer pants trousers"],
  ["crux","Pantalon d'escalade ou de randonnée","Pantalons & shorts","climbing hiking pants"],
  ["waralee","Pantalon portefeuille","Pantalons & shorts","wrap pants thai"],
  ["cornelius","Culotte de cycliste","Pantalons & shorts","cycling breeches"],
  ["lily","Legging simple","Pantalons & shorts","leggings"],
  ["lumina","Legging","Pantalons & shorts","leggings"],
  ["lumira","Legging","Pantalons & shorts","leggings"],
  ["shale","Short","Pantalons & shorts","shorts"],
  ["ashley","Short trapèze","Pantalons & shorts","a-line shorts"],
  ["percy","Short bouffant à pont","Pantalons & shorts","puffy shorts fall front"],
  ["opal","Salopette","Pantalons & shorts","overalls dungarees"],
  ["onyx","Combinaison une pièce","Pantalons & shorts","onesie jumpsuit one-piece"],
  ["sandy","Jupe cercle","Robes & jupes","circle skirt"],
  ["penelope","Jupe crayon","Robes & jupes","pencil skirt"],
  ["sarah","Base de jupe","Robes & jupes","skirt block"],
  ["sasha","Robe patineuse à poches","Robes & jupes","skater dress pockets"],
  ["sophie","Robe nuisette froncée","Robes & jupes","slip dress"],
  ["bruce","Boxer","Lingerie & bain","boxer briefs underwear"],
  ["uma","Culotte personnalisable","Lingerie & bain","underwear briefs"],
  ["umbra","Culotte personnalisable","Lingerie & bain","underwear briefs"],
  ["cathrin","Corset sous-buste","Lingerie & bain","corset underbust"],
  ["bee","Haut de bikini","Lingerie & bain","bikini top swimwear"],
  ["shin","Short de bain","Lingerie & bain","swim trunks"],
  ["otis","Barboteuse bébé","Bébé","baby romper"],
  ["bob","Bavoir","Bébé","bib baby"],
  ["albert","Tablier","Accessoires","apron"],
  ["hortensia","Sac à main","Accessoires","handbag bag"],
  ["florent","Casquette plate (gavroche)","Accessoires","flat cap hat"],
  ["holmes","Chapeau de Sherlock Holmes","Accessoires","deerstalker hat"],
  ["trayvon","Cravate","Accessoires","tie necktie"],
  ["benjamin","Nœud papillon","Accessoires","bow tie"],
  ["florence","Masque en tissu","Accessoires","face mask"],
  ["hi","Requin en peluche","Jouets & déguisements","shark plush toy"],
  ["octoplushy","Pieuvre en peluche","Jouets & déguisements","octopus plush toy"],
  ["skully","Tête de mort en peluche","Jouets & déguisements","skull plush toy"],
  ["polly","Poupée de chiffon","Jouets & déguisements","doll plush"],
  ["gozer","Costume de fantôme","Jouets & déguisements","ghost costume halloween"],
  ["jane","Chemise de femme des années 1790","Historique","historical shift 18th century"],
  ["sunny","Jupe du XVIIIᵉ siècle fendue sur les côtés","Historique","18th century skirt historical"],
  ["lucy","Poche à nouer historique","Historique","historical tie-on pocket"],
  ["tiberius","Tunique romaine","Historique","roman tunic historical"],
  ["lunetius","Lacerna, cape romaine","Historique","roman cloak historical"],
  ["walburga","Tabard médiéval","Historique","medieval tabard surcoat"],
  ["brian","Bloc de base homme","Blocs de base","body block menswear"],
  ["bent","Bloc de base homme, manche en deux parties","Blocs de base","body block two-part sleeve"],
  ["breanna","Bloc de base femme","Blocs de base","body block womenswear"],
  ["bella","Bloc de corsage femme","Blocs de base","bodice block"],
  ["noble","Bloc de corsage à coutures princesse","Blocs de base","princess seam bodice block"],
  ["bibi","Bloc de haut en maille","Blocs de base","knit top block"],
  ["titan","Bloc de pantalon unisexe","Blocs de base","trouser block"]
];

/* Techniques de base, rédigées pour l'appli. */
/* Techniques de base, rédigées pour l'appli. k = clé de l'illustration. */
var TECHNIQUES = {
  couture: { intro: "Avant de couper : lavez le tissu, repassez-le et repérez le droit fil (parallèle à la lisière). Toutes les pièces d'un patron se placent dans ce sens, sauf indication contraire.", items: [
    { k: "c_patron", t: "Lire un patron", s: ["Repérez la taille : les patrons indiquent le tour de poitrine, de taille et de hanches, pas la taille du commerce.", "La flèche de droit fil se place parallèle à la lisière.", "« Au pli » signifie que le bord se pose sur la pliure du tissu : la pièce sera symétrique.", "Les crans (petits triangles) servent à faire correspondre deux pièces au montage.", "Vérifiez si les marges de couture sont comprises (souvent 1 à 1,5 cm)."], tip: "Les patrons FreeSewing sont calculés à vos mesures : pas besoin d'ajuster entre deux tailles." },
    { k: "c_avant", t: "Point avant", s: ["Faites un nœud au bout du fil.", "Piquez l'aiguille et ressortez-la quelques millimètres plus loin, en ligne droite.", "Répétez en gardant des points réguliers.", "Usage : bâtir (assembler provisoirement) ou froncer, en tirant sur le fil."], tip: "Chargez 3 ou 4 points sur l'aiguille avant de tirer : c'est plus rapide et plus droit." },
    { k: "c_arriere", t: "Point arrière", s: ["Ressortez l'aiguille sur la ligne.", "Repiquez un point en arrière, là où le fil est sorti la fois précédente.", "Ressortez un point plus loin vers l'avant.", "Le résultat imite une couture machine : solide, pour réparer à la main."], tip: "Idéal pour réparer un entrejambe ou une couture de poche décousue." },
    { k: "c_machine", t: "Couture droite à la machine", s: ["Posez les tissus endroit contre endroit, bords alignés, épinglés perpendiculairement.", "Alignez le bord sur le repère de la plaque (ex. 1,5 cm).", "Faites 2-3 points en marche arrière au début et à la fin pour bloquer.", "Guidez le tissu sans le tirer : la machine l'entraîne."], tip: "Faites toujours un essai sur une chute du même tissu pour régler la tension." },
    { k: "c_finition", t: "Finir les bords", s: ["Point zigzag sur le bord pour éviter que le tissu s'effiloche.", "Ou couture anglaise : une première couture envers contre envers, recoupe, puis une seconde endroit contre endroit qui enferme la marge.", "Repassez chaque couture à plat, puis ouverte, au fur et à mesure."], tip: "La couture anglaise est parfaite pour les tissus fins et transparents." },
    { k: "c_ourlet", t: "Ourlet", s: ["Repliez 1 cm vers l'envers, repassez.", "Repliez une seconde fois de la hauteur voulue, repassez, épinglez.", "Piquez au ras du premier pli, ou cousez à la main au point invisible."], tip: "Sur un jersey, utilisez une aiguille double : l'ourlet reste élastique." },
    { k: "c_bouton", t: "Coudre un bouton", s: ["Fil doublé, nœud au bout.", "Passez 4 à 6 fois dans chaque paire de trous, en croix ou en parallèle.", "Glissez une épingle sous le bouton pendant que vous cousez : elle laisse du jeu.", "Retirez l'épingle, enroulez le fil 3 fois sous le bouton pour former une tige, puis arrêtez à l'envers."], tip: "La tige est indispensable sur un manteau : sans elle, le bouton tire sur le tissu épais." },
    { k: "c_pince", t: "Coudre une pince", s: ["Reportez les deux jambes de la pince et sa pointe sur l'envers du tissu.", "Pliez endroit contre endroit pour superposer les deux jambes.", "Cousez de la base vers la pointe, en finissant pile sur le pli.", "Nouez les fils à la pointe au lieu de faire une marche arrière, puis couchez la pince vers le centre."], tip: "Les pinces donnent la forme : poitrine, taille, dos. Repassez-les sur un boudin ou un gant roulé." },
    { k: "c_zip", t: "Poser une fermeture éclair", s: ["Faufilez la couture fermée à grands points, à l'emplacement de la fermeture, et ouvrez les marges au fer.", "Posez la fermeture endroit contre la couture, dents centrées sur la ligne, épinglez.", "Avec le pied spécial, piquez d'un côté, en travers en bas, puis de l'autre côté.", "Défaites le faufil : la fermeture apparaît, bien centrée."], tip: "Quand le curseur gêne, laissez l'aiguille piquée, relevez le pied et faites glisser le curseur." }
  ]},
  broderie: { intro: "Tendez le tissu dans un tambour, comme une peau de tambour. Travaillez avec 2 ou 3 brins de mouliné séparés, environ 40 cm à la fois.", items: [
    { k: "b_depart", t: "Démarrer sans nœud", s: ["Laissez une queue de fil de 3 cm à l'envers.", "Recouvrez-la avec vos premiers points.", "Pour finir, glissez l'aiguille sous 3 ou 4 points à l'envers, puis coupez."], tip: "Un nœud fait une bosse visible une fois l'ouvrage repassé ou encadré." },
    { k: "b_tige", t: "Point de tige", s: ["Pour les contours et les tiges de fleurs.", "Faites un point vers l'avant.", "Ressortez à mi-longueur de ce point, juste à côté.", "Gardez toujours le fil du même côté : la ligne prend un aspect torsadé."], tip: "Dans les courbes serrées, raccourcissez les points pour garder une ligne souple." },
    { k: "b_lance", t: "Point lancé", s: ["Le point le plus simple : un seul trait droit.", "Ressortez au départ, piquez à l'arrivée.", "Combinés, ils font des étoiles, de l'herbe, des rayons."], tip: "Ne dépassez pas 1 cm de long, sinon le fil s'accroche." },
    { k: "b_chainette", t: "Point de chaînette", s: ["Ressortez l'aiguille, repiquez au même trou.", "Ressortez un peu plus loin en passant dans la boucle formée.", "Tirez doucement : un maillon se forme. Répétez.", "Fermez la dernière boucle par un petit point."], tip: "En rangées serrées, la chaînette remplit une forme avec un joli relief." },
    { k: "b_noeud", t: "Point de nœud (nœud français)", s: ["Ressortez l'aiguille, enroulez le fil 2 fois autour.", "Repiquez tout près du point de sortie en tenant le fil tendu.", "Tirez doucement : un petit nœud en relief se forme (cœurs de fleurs, yeux)."], tip: "Ne repiquez jamais dans le trou de sortie exact : le nœud passerait à l'envers." },
    { k: "b_bourdon", t: "Point de bourdon (plumetis)", s: ["Pour remplir une forme.", "Faites des points lancés serrés, côte à côte, d'un bord à l'autre de la forme.", "Gardez-les parallèles et sans chevauchement pour un rendu satiné."], tip: "Brodez d'abord un contour au point fendu : les bords du bourdon seront nets." },
    { k: "b_feston", t: "Point de feston", s: ["Ressortez sur la ligne du bas.", "Piquez plus haut, ressortez droit en dessous sur la ligne du bas.", "Le fil doit passer sous la pointe de l'aiguille avant de tirer.", "Serrés, ces points arrêtent un bord : le classique des couvertures."], tip: "Disposés en cercle, les festons forment une fleur ou une roue." },
    { k: "b_passe", t: "Passé empiétant (dégradés)", s: ["Premier rang : alternez un point long et un point court.", "Rangs suivants : des points de même longueur, qui ressortent dans les points du rang précédent.", "Changez de nuance à chaque rang pour un dégradé naturel.", "Suivez la direction de la forme (comme les pétales ou les plumes)."], tip: "C'est la technique de la « peinture à l'aiguille » : prenez 1 seul brin pour un rendu fin." },
    { k: "b_transfert", t: "Transférer un motif", s: ["Placez le motif contre une fenêtre, le tissu par-dessus.", "Décalquez avec un crayon effaçable à l'eau ou un stylo thermo-effaçable.", "Sur tissu foncé : papier carbone de couture."], tip: "Les grilles anciennes de l'onglet Chercher s'impriment à la taille voulue." }
  ]},
  croix: { intro: "La grille : 1 case = 1 croix. On brode sur toile Aïda (trous bien visibles). Une toile « 14 points » donne 14 croix pour 2,54 cm.", items: [
    { k: "x_grille", t: "Lire une grille", s: ["Chaque symbole ou couleur correspond à un numéro de fil (légende).", "Les grosses lignes délimitent des carrés de 10 × 10 pour compter facilement.", "Commencez au centre : pliez la toile en quatre et repérez le milieu de la grille (souvent marqué par des flèches)."], tip: "Surlignez les cases brodées sur une copie de la grille pour ne pas vous perdre." },
    { k: "x_croix", t: "La croix", s: ["Ressortez en bas à gauche d'une case, piquez en haut à droite : demi-point.", "Ressortez en bas à droite, piquez en haut à gauche : la croix est faite.", "Toutes les croix doivent avoir le dessus dans le même sens."], tip: "Laissez pendre l'aiguille de temps en temps : le fil se détord tout seul." },
    { k: "x_rangees", t: "Travailler en rangées", s: ["Faites d'abord tous les demi-points d'une rangée de même couleur, de gauche à droite.", "Revenez en croisant chaque point de droite à gauche.", "Plus rapide et plus régulier qu'une croix à la fois."], tip: "Pour les cases isolées, faites plutôt la croix complète d'un coup." },
    { k: "x_boucle", t: "Démarrer avec une boucle", s: ["Prenez 1 brin deux fois plus long et pliez-le en deux.", "Enfilez les deux bouts : la boucle pend au bout du fil.", "Faites le premier demi-point, puis passez l'aiguille dans la boucle à l'envers.", "Le fil est fixé sans nœud et sans queue."], tip: "Ne marche que pour un nombre pair de brins (2, 4…)." },
    { k: "x_contour", t: "Le point arrière de contour", s: ["Se brode à la fin, par-dessus les croix.", "Souvent avec 1 seul brin, en noir ou foncé.", "Il suit les lignes du motif représentées par des traits sur la grille."], tip: "Un contour fin rend lisible un petit motif vu de loin." },
    { k: "x_quart", t: "Demi-croix et quart de croix", s: ["Le quart de croix part d'un coin et va au centre de la case (il faut percer la toile).", "Il sert à arrondir les courbes, représenté par un petit triangle sur la grille."], tip: "Une aiguille fine (n° 26 ou 28) perce plus facilement le centre de la case." },
    { k: "x_taille", t: "Calculer la taille finale", s: ["Comptez le nombre de croix en largeur et en hauteur.", "Divisez par le nombre de points de la toile (ex. 14).", "Multipliez par 2,54 pour obtenir des centimètres.", "Ajoutez 5 cm de marge de chaque côté pour l'encadrement."], tip: "Sur toile 18 points, le même motif sera plus petit et plus fin." }
  ]},
  tricot: { intro: "Pour débuter : laine épaisse et claire, aiguilles de 5 à 6 mm. L'étiquette de la pelote indique la taille d'aiguille conseillée.", items: [
    { k: "k_monter", t: "Monter les mailles", s: ["Faites un nœud coulant sur une aiguille : première maille.", "Méthode simple : enroulez le fil autour du pouce et glissez l'aiguille dans la boucle, comme on la prendrait.", "Resserrez légèrement. Répétez jusqu'au nombre voulu.", "Ne serrez pas trop : la première rangée doit glisser facilement."], tip: "Trop serré ? Montez les mailles sur deux aiguilles tenues ensemble, puis retirez-en une." },
    { k: "k_endroit", t: "Maille endroit", s: ["Aiguille pleine dans la main gauche, fil derrière.", "Piquez l'aiguille droite de gauche à droite dans la maille, par l'avant.", "Enroulez le fil autour de l'aiguille droite.", "Ramenez la boucle à travers la maille et laissez glisser l'ancienne maille."], tip: "Retenez la formule : piquer, enrouler, ramener, glisser." },
    { k: "k_envers", t: "Maille envers", s: ["Fil devant le travail.", "Piquez l'aiguille droite de droite à gauche, par l'arrière vers l'avant.", "Enroulez le fil, ramenez la boucle vers l'arrière, laissez glisser."], tip: "Si une maille envers paraît plus lâche, serrez un peu le fil juste après." },
    { k: "k_points", t: "Les points de base", s: ["Point mousse : endroit à tous les rangs. Épais, ne roule pas.", "Jersey : 1 rang endroit, 1 rang envers. Lisse d'un côté (les petits V).", "Côtes 1/1 : 1 endroit, 1 envers, en alternance. Élastique, pour poignets et bords."], tip: "Le jersey roule sur les bords : bordez-le de quelques mailles mousse." },
    { k: "k_augdim", t: "Augmenter et diminuer", s: ["Diminuer : tricotez 2 mailles ensemble à l'endroit.", "Augmenter : tricotez 2 fois dans la même maille, une fois par l'avant puis une fois par l'arrière."], tip: "Faites les augmentations à 1 ou 2 mailles du bord pour une lisière nette." },
    { k: "k_rabattre", t: "Rabattre les mailles", s: ["Tricotez 2 mailles.", "Passez la première par-dessus la seconde.", "Tricotez une maille, repassez la précédente par-dessus. Continuez.", "Coupez le fil et passez-le dans la dernière boucle."], tip: "Rabattez avec une aiguille plus grosse pour un bord souple (col, bonnet)." },
    { k: "k_lire", t: "Lire une grille ou des abréviations", s: ["m. = maille, end. = endroit, env. = envers, rg = rang.", "Sur une grille, chaque case = 1 maille. On lit de bas en haut, et de droite à gauche sur l'endroit.", "Faites un échantillon de 10 × 10 cm pour vérifier que vos mesures correspondent au patron."], tip: "Trop de mailles dans l'échantillon ? Prenez des aiguilles plus grosses." },
    { k: "k_rond", t: "Tricoter en rond", s: ["Montez les mailles sur une aiguille circulaire.", "Vérifiez qu'elles ne sont pas vrillées autour du câble.", "Placez un marqueur, puis tricotez la première maille en joignant le rond.", "En rond, le jersey s'obtient en tricotant tout à l'endroit."], tip: "Bonnets, manches et chaussettes se font ainsi, sans couture." },
    { k: "k_torsade", t: "Torsade", s: ["Repérez le rang de croisement indiqué par le patron.", "Glissez 2 (ou 3) mailles sur une aiguille auxiliaire, laissée devant ou derrière.", "Tricotez les 2 mailles suivantes, puis celles de l'aiguille auxiliaire.", "Devant : torsade vers la gauche. Derrière : vers la droite."], tip: "Encadrez les torsades de mailles envers : elles ressortent en relief." },
    { k: "k_jacquard", t: "Jacquard (deux couleurs)", s: ["Suivez une grille où chaque case colorée = 1 maille de cette couleur.", "Tenez une couleur dans chaque main ou les deux sur l'index.", "Le fil inutilisé court à l'envers : ne le tirez pas, laissez-le détendu.", "Au-delà de 5 mailles, croisez-le avec l'autre fil pour le bloquer."], tip: "Tricotez le jacquard en rond : on voit toujours l'endroit du motif." }
  ]},
  crochet: { intro: "Un seul crochet, une seule boucle active à la fois. Pour débuter : crochet de 4 à 5 mm et fil de coton clair.", items: [
    { k: "h_chainette", t: "Chaînette (ml)", s: ["Faites un nœud coulant sur le crochet.", "Jetez le fil (enroulez-le sur le crochet).", "Ramenez-le à travers la boucle : 1 maille en l'air.", "Répétez. Les patrons commencent presque toujours par une chaînette."], tip: "Une chaînette trop serrée ? Faites-la avec un crochet d'une taille au-dessus." },
    { k: "h_ms", t: "Maille serrée (ms)", s: ["Piquez le crochet dans la maille.", "Jetez le fil, ramenez une boucle : 2 boucles sur le crochet.", "Jetez le fil, passez dans les 2 boucles.", "C'est la maille des amigurumis : dense et solide."], tip: "En début de rang, 1 ml suffit pour la hauteur d'une maille serrée." },
    { k: "h_demibride", t: "Demi-bride (dB)", s: ["Jetez le fil, piquez dans la maille.", "Jetez le fil, ramenez une boucle : 3 boucles.", "Jetez le fil et passez d'un coup dans les 3 boucles.", "À mi-hauteur entre la maille serrée et la bride : chaude et rapide."], tip: "Parfaite pour les bonnets et les écharpes." },
    { k: "h_bride", t: "Bride (B)", s: ["Jetez le fil avant de piquer.", "Piquez, jetez le fil, ramenez une boucle : 3 boucles.", "Jetez le fil, passez dans 2 boucles, puis de nouveau dans les 2 dernières.", "Plus haute, elle avance vite (granny squares, couvertures)."], tip: "En début de rang, 3 ml comptent comme la première bride." },
    { k: "h_coulee", t: "Maille coulée (mc)", s: ["Piquez, jetez le fil, ramenez la boucle directement à travers la boucle du crochet.", "Sert à fermer un rond ou à se déplacer sans hauteur."], tip: "Elle sert aussi à assembler deux carrés, endroit contre endroit." },
    { k: "h_magique", t: "Cercle magique", s: ["Enroulez le fil 2 fois autour de deux doigts.", "Piquez dans la boucle, ramenez le fil, faites 1 ml.", "Crochetez les mailles du 1er tour dans l'anneau.", "Tirez sur le bout de fil : le centre se ferme sans trou."], tip: "Arrêtez bien le bout de fil : c'est lui qui tient tout le centre." },
    { k: "h_amigurumi", t: "Augmenter en rond (amigurumi)", s: ["Tour 1 : 6 ms dans le cercle magique.", "Tour 2 : 2 ms dans chaque maille (12).", "Tour 3 : 1 ms, 2 ms dans la suivante, 6 fois (18). Et ainsi de suite.", "Tours sans augmentation : la boule monte. Diminutions symétriques : elle se ferme."], tip: "Marquez le début du tour avec un trombone : on travaille en spirale." },
    { k: "h_granny", t: "Granny square", s: ["Cercle magique, 3 ml puis 2 B, 2 ml : un groupe de 3 brides et un coin.", "Répétez 3 fois (4 groupes), fermez par une maille coulée.", "Tour suivant : dans chaque coin, 3 B, 2 ml, 3 B ; sur les côtés, 3 B entre deux groupes.", "Changez de couleur à chaque tour pour l'effet vintage."], tip: "Assemblés, les carrés font couvertures, sacs, gilets." },
    { k: "h_diagramme", t: "Lire un diagramme", s: ["o = maille en l'air, + ou x = maille serrée, T barré = bride, • = maille coulée.", "Les diagrammes en rond se lisent du centre vers l'extérieur.", "Attention : les termes anglais américains diffèrent (single crochet = maille serrée, double crochet = bride)."], tip: "Les patrons anciens anglais utilisent encore d'autres noms : vérifiez la légende." }
  ]},
  dentelle: { intro: "Trois grandes familles : dentelle aux fuseaux (sur un carreau, avec des épingles), frivolité (avec une navette) et dentelle à l'aiguille.", items: [
    { k: "d_materiel", t: "Fuseaux : le matériel", s: ["Un carreau (coussin dur), des épingles, des fuseaux enroulés par paires.", "Le piquage : carton percé qui indique où placer les épingles.", "On travaille toujours avec des paires de fuseaux."], tip: "Pour débuter, du coton perlé n° 12 et 6 à 8 paires suffisent." },
    { k: "d_gestes", t: "Fuseaux : les deux gestes", s: ["Croiser : le fuseau de gauche d'une paire passe par-dessus celui de droite de l'autre paire.", "Tordre : dans chaque paire, le fuseau de droite passe par-dessus celui de gauche.", "Tous les points (toilé, grille, demi-point) combinent ces deux gestes."], tip: "Dites-le à voix haute en travaillant : « croiser, tordre, croiser »." },
    { k: "d_toile", t: "Le point de toile", s: ["Croiser, tordre, croiser : sur deux paires.", "Une paire « travailleuse » traverse ainsi toutes les autres en ligne.", "Posez une épingle au bout du rang, puis repartez dans l'autre sens."], tip: "Tirez doucement sur les paires passives à chaque rang pour garder un tissu régulier." },
    { k: "d_grille", t: "Point de grille et filet", s: ["Croiser, tordre, épingle, croiser, tordre : sur deux paires.", "On répète en diagonale sur toute la surface.", "Le résultat est un filet ajouré, très léger."], tip: "C'est le fond typique des dentelles de Valenciennes." },
    { k: "d_frivolite", t: "Frivolité : le nœud double", s: ["Le fil de la navette doit rester tendu et droit, le fil de la main forme le nœud.", "Faites une demi-boucle par-dessous, puis une par-dessus : 1 nœud double.", "Les nœuds doivent glisser sur le fil de navette : c'est ce qui permet de fermer les anneaux."], tip: "S'ils ne glissent pas, le nœud est « retourné » : défaites-le tout de suite." }
  ]},
  patchwork: { intro: "La précision est la clé : couper juste et coudre avec une marge régulière de 0,75 cm (1/4 de pouce).", items: [
    { k: "p_couper", t: "Couper", s: ["Utilisez un cutter rotatif, une règle et un tapis de découpe.", "Coupez des bandes dans la largeur du tissu, puis recoupez-les en carrés ou rectangles.", "Tenez la règle fermement et coupez en vous éloignant de vous."], tip: "Refermez toujours la lame du cutter : elle coupe comme un rasoir." },
    { k: "p_assembler", t: "Assembler deux carrés", s: ["Endroit contre endroit, bords bien alignés.", "Cousez à 0,75 cm du bord, avec un pied presseur spécial si possible.", "Couchez les marges vers le tissu le plus foncé au fer."], tip: "Enchaînez les paires sans couper le fil : gain de temps énorme." },
    { k: "p_neuf", t: "Le bloc « neuf carrés »", s: ["Cousez 3 rangées de 3 carrés en alternant les couleurs.", "Couchez les marges en sens opposés d'une rangée à l'autre.", "Assemblez les rangées : les coutures s'emboîtent et les coins tombent juste."], tip: "Un bloc fini doit mesurer la taille annoncée + 1,5 cm : vérifiez avant d'assembler." },
    { k: "p_hst", t: "Le triangle demi-carré", s: ["Superposez deux carrés, tracez la diagonale.", "Cousez à 0,75 cm de chaque côté de la ligne.", "Coupez sur la ligne : vous obtenez 2 carrés bicolores."], tip: "Avec ces triangles, on compose étoiles, moulins et chevrons." },
    { k: "p_logcabin", t: "Log cabin (la cabane)", s: ["Un petit carré central (rouge, traditionnellement : le foyer).", "Cousez une bande sur un côté, coupez-la à ras, repassez.", "Tournez et ajoutez la bande suivante, en spirale.", "Une moitié en clair, l'autre en foncé : effet d'ombre et de lumière."], tip: "Les bandes n'ont pas besoin d'être coupées à l'avance : on recoupe à chaque tour." },
    { k: "p_appli", t: "Appliqué", s: ["Découpez le motif avec 5 mm de marge.", "Posez-le sur le fond, rentrez la marge avec la pointe de l'aiguille.", "Cousez au point invisible au fur et à mesure.", "Entaillez la marge dans les creux pour des courbes nettes."], tip: "Un papier collant au fer (thermocollant) simplifie l'appliqué à la machine." },
    { k: "p_matelasser", t: "Matelasser et border", s: ["Superposez : dos, molleton, dessus. Épinglez tous les 10 cm.", "Piquez à travers les 3 couches (lignes droites, ou en suivant les coutures).", "Finissez les bords avec un biais replié."], tip: "Commencez à piquer par le centre pour chasser les plis vers les bords." }
  ]},
  macrame: { intro: "On travaille avec de la corde de coton tressée ou torsadée de 3 à 5 mm, nouée sur un bâton ou un anneau.", items: [
    { k: "m_alouette", t: "Tête d'alouette (montage)", s: ["Pliez une corde en deux.", "Passez la boucle derrière le bâton, de haut en bas.", "Faites passer les deux brins dans la boucle et serrez.", "Chaque corde montée donne 2 brins de travail."], tip: "Prévoyez des cordes 4 fois plus longues que l'ouvrage fini." },
    { k: "m_plat", t: "Nœud plat", s: ["Travaillez avec 4 brins : 2 au centre (porteurs), 1 de chaque côté.", "Le brin gauche passe sur les porteurs et sous le brin droit.", "Le brin droit passe sous les porteurs et ressort dans la boucle de gauche. Serrez.", "Recommencez en partant de la droite : le nœud plat est complet."], tip: "Accrochez les porteurs à votre ceinture ou à une pince : ils restent tendus." },
    { k: "m_spirale", t: "Nœud spirale", s: ["Comme le nœud plat, mais en partant toujours du même côté.", "La chaîne tourne naturellement en spirale ; laissez-la pivoter."], tip: "Idéal pour les suspensions de plantes et les porte-clés." },
    { k: "m_cles", t: "Demi-clé (nœud de festons)", s: ["Tenez un brin porteur tendu à l'horizontale ou en diagonale.", "Enroulez chaque brin deux fois autour du porteur.", "Les nœuds alignés forment une ligne en relief."], tip: "Deux lignes en diagonale qui se rejoignent forment une feuille." },
    { k: "m_alterne", t: "Nœuds plats alternés (filet)", s: ["Faites une rangée de nœuds plats sur des groupes de 4 brins.", "Rangée suivante : laissez 2 brins de côté et formez de nouveaux groupes à cheval.", "Revenez au placement de départ au rang suivant.", "On obtient un filet en losanges."], tip: "Gardez le même espacement vertical entre les rangs pour un filet régulier." },
    { k: "m_rassemblement", t: "Nœud de rassemblement", s: ["Pour fermer une suspension.", "Faites une boucle le long du faisceau, enroulez un brin plusieurs fois autour.", "Passez le bout dans la boucle, tirez l'autre extrémité pour l'enfouir."], tip: "Prenez une corde d'une autre couleur pour en faire un détail décoratif." }
  ]},
  tissage: { intro: "La chaîne : les fils tendus sur le métier. La trame : le fil qui passe dessus et dessous. Un simple cadre en carton suffit pour commencer.", items: [
    { k: "t_chaine", t: "Monter la chaîne", s: ["Entaillez les bords haut et bas d'un carton tous les 1 cm.", "Enroulez un fil solide d'une entaille à l'autre, bien tendu et régulier.", "Gardez la même tension partout."], tip: "Prenez un fil de coton peu élastique pour la chaîne." },
    { k: "t_toile", t: "L'armure toile", s: ["Passez la trame dessus, dessous, dessus, dessous…", "Au rang suivant, inversez : dessous là où vous étiez dessus.", "Laissez la trame en arc avant de la tasser : les bords ne se resserreront pas."], tip: "Si les bords se creusent, c'est que la trame est trop tendue." },
    { k: "t_tasser", t: "Tasser", s: ["Poussez chaque rang vers le bas avec un peigne ou une fourchette.", "Plus c'est tassé, plus le tissage est dense et cache la chaîne."], tip: "Une fourchette fait parfaitement l'affaire au début." },
    { k: "t_soumak", t: "Point Soumak", s: ["Passez la trame par-dessus 2 fils de chaîne.", "Revenez en arrière sous 1 fil.", "Recommencez : la trame s'enroule et forme une tresse en relief.", "Un rang aller et un rang retour donnent un effet d'épi."], tip: "Une laine épaisse et douce donne le plus beau relief." },
    { k: "t_rya", t: "Nœuds rya (franges)", s: ["Posez une mèche de fils coupés sur 2 fils de chaîne.", "Rabattez les bouts entre les deux fils et faites-les ressortir au centre.", "Tirez vers le bas : effet frange pour les tentures murales."], tip: "Tissez 2 ou 3 rangs de toile entre deux rangées de nœuds pour les bloquer." },
    { k: "t_schema", t: "Lire un schéma d'armure", s: ["Une grille où chaque case noire = fil de chaîne levé.", "Les colonnes sont les fils de chaîne, les lignes les passages de trame.", "Le sergé se reconnaît à ses diagonales en escalier."], tip: "Le jean est un sergé : regardez-le de près, la diagonale saute aux yeux." },
    { k: "t_arret", t: "Terminer le tissage", s: ["Tissez quelques rangs de toile serrée pour bloquer le motif.", "Coupez les fils de chaîne en haut, deux par deux.", "Nouez-les par paires contre le dernier rang.", "Ou rentrez-les dans le tissage avec une aiguille, puis fixez une baguette pour suspendre."], tip: "Rentrez aussi les bouts de trame à l'envers avec une aiguille à laine." }
  ]},
  origami: { intro: "Papier carré, fin et qui garde bien les plis. Marquez chaque pli avec l'ongle. Sur les diagrammes, les plis vallée et montagne ne se dessinent pas pareil.", items: [
    { k: "o_plis", t: "Pli vallée et pli montagne", s: ["Vallée (trait tireté) : on plie vers soi, le pli forme un creux.", "Montagne (trait tiret-point) : on plie vers l'arrière, le pli forme une arête.", "Une flèche pleine indique le sens du pli, une flèche creuse « pousser »."], tip: "Un pli montagne, c'est un pli vallée vu de l'autre côté." },
    { k: "o_prelim", t: "Base préliminaire (carré)", s: ["Pliez les deux diagonales en vallée, dépliez.", "Retournez, pliez en deux dans les deux sens, dépliez.", "Rabattez les plis : le papier s'effondre en un petit carré en couches."], tip: "Si le papier résiste, c'est qu'un pli est dans le mauvais sens : retournez-le." },
    { k: "o_ballon", t: "Base du ballon (triangle)", s: ["L'inverse de la base préliminaire.", "Diagonales en montagne, plis du milieu en vallée.", "Rabattez : vous obtenez un triangle en couches.", "C'est la base de la bombe à eau et de la tulipe."], tip: "Base préliminaire et base du ballon sont les mêmes plis, dans l'autre sens." },
    { k: "o_oiseau", t: "Base de l'oiseau", s: ["Partez de la base préliminaire, pointe ouverte en bas.", "Pliez les bords inférieurs vers la ligne centrale, puis la pointe du haut vers le bas, et dépliez.", "Soulevez la couche du dessus en suivant le pli horizontal : pliage en « pétale ».", "Retournez et répétez. C'est la base de la grue."], tip: "Marquez très nettement les plis préparatoires : le pétale se forme alors tout seul." },
    { k: "o_renverse", t: "Pli renversé intérieur", s: ["Pré-marquez le pli.", "Ouvrez légèrement les couches et poussez la pointe vers l'intérieur.", "Refermez : sert pour les têtes, queues et becs."], tip: "Un pli renversé extérieur fait l'inverse : la pointe enveloppe les couches." },
    { k: "o_grue", t: "La grue (orizuru)", s: ["Faites la base de l'oiseau.", "Affinez les deux pointes du bas en rabattant leurs bords vers le centre, des deux côtés.", "Remontez-les par un pli renversé intérieur : le cou et la queue.", "Un petit pli renversé forme la tête, puis écartez les ailes en soufflant légèrement au centre."], tip: "Selon la tradition, plier mille grues porte bonheur." }
  ]},
  perles: { intro: "Les perles de rocaille se mesurent en nombre : plus le chiffre est grand, plus la perle est petite (11/0 est fine, 6/0 grosse).", items: [
    { k: "e_materiel", t: "Le matériel", s: ["Aiguilles à perles très fines et fil nylon spécial (type Nymo ou FireLine).", "Un tapis en feutrine pour que les perles ne roulent pas.", "Laissez une queue de 15 cm au départ pour finir proprement."], tip: "Une perle « stop » enfilée au bout du fil évite que tout glisse." },
    { k: "e_fermoir", t: "Collier simple et fermoir", s: ["Fil câblé, une perle à écraser et un anneau du fermoir.", "Passez le fil dans la perle à écraser, l'anneau, puis repassez dans la perle.", "Écrasez-la à la pince plate et coupez le surplus.", "Enfilez les perles, puis faites de même de l'autre côté."], tip: "Laissez 2 mm de jeu : le collier tombe mieux et le fil s'use moins." },
    { k: "e_peyote", t: "Point peyote", s: ["Enfilez un nombre pair de perles : elles forment les rangs 1 et 2.", "Ajoutez une perle, sautez une perle, passez dans la suivante. Continuez.", "Les perles s'emboîtent en quinconce, comme une brique."], tip: "Les perles cylindriques (type Delica) donnent un tissage parfaitement plat." },
    { k: "e_brique", t: "Point brique", s: ["Partez d'une échelle de perles cousues côte à côte.", "Ajoutez 2 perles, passez sous le fil entre deux perles de l'échelle, repassez dans la 2ᵉ perle.", "Puis 1 perle à la fois. Idéal pour les formes en triangle (boucles d'oreilles)."], tip: "Chaque rang a une perle de moins : la forme se crée toute seule." },
    { k: "e_chevron", t: "Point chevron (herringbone)", s: ["Partez d'une base en échelle de 4 perles.", "Ajoutez 2 perles, descendez dans la perle voisine du rang précédent.", "Remontez dans la perle suivante et répétez.", "Les perles se placent en V : effet d'épi de blé."], tip: "Travaillé en rond, le chevron donne une « spirale russe » souple." },
    { k: "e_metier", t: "Tissage sur métier", s: ["Les fils de chaîne sont tendus sur un petit métier, un de plus que de perles par rang.", "Enfilez le rang sur l'aiguille, glissez les perles sous la chaîne entre les fils.", "Repassez l'aiguille par-dessus la chaîne dans les perles : le rang est verrouillé.", "Les grilles de point de croix se lisent de la même façon."], tip: "Une grille de point de croix fait un très beau bracelet tissé." }
  ]}
};

var LECTURES = [
  { t: "Encyclopédie des ouvrages de dames — Thérèse de Dillmont", d: "Le grand classique (1886) : couture, broderie, tricot, crochet, dentelle, frivolité, macramé. Domaine public.", u: "https://www.gutenberg.org/ebooks/search/?query=dillmont" },
  { t: "Art Institute of Chicago — textiles", d: "Broderies, dentelles et échantillons en domaine public, téléchargeables en haute définition.", u: "https://www.artic.edu/collection?classification_ids=textile&is_public_domain=1" },
  { t: "Bibliothèque DMC sur Internet Archive", d: "Albums anciens de motifs DMC numérisés : point de croix, filet, dentelle.", u: "https://archive.org/search?query=DMC+library&sin=TXT" },
  { t: "FreeSewing", d: "Patrons de couture libres générés à vos mesures, avec instructions illustrées.", u: "https://freesewing.org" },
  { t: "Wikimedia Commons — patrons de point de croix", d: "Grilles sous licence libre, réutilisables.", u: "https://commons.wikimedia.org/wiki/Category:Cross-stitch_patterns" },
  { t: "Wikilivres", d: "Manuels libres et collaboratifs, en français et en anglais.", u: "https://fr.wikibooks.org/wiki/Accueil" }
];
