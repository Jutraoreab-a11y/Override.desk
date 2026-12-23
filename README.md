# FOMO.DESK

Station d'analyse institutionnelle en 8 volets, en une seule page HTML autonome (`index.html`). Version 7.2.

Depuis la v7, un backend optionnel (Vercel + Supabase) branche les flux live : comptes MetaTrader 4 et 5 par EA, SocialTraderTools, courtiers par API chiffrée, PnL consolidé, séries macro EIA et BCE, parseur IA sourcé. Sans backend, la page fonctionne en mode simulation. Mise en service et liste des points d'accès : [docs/BACKEND.md](docs/BACKEND.md).

Nouveautés de l'interface v7.0 :
- **Panneaux redimensionnables** : poignées entre la barre de navigation, la zone de travail et la colonne de synthèse (glisser, double-clic pour réinitialiser, flèches du clavier). Au-delà de 128 px, la barre affiche les libellés en ligne. Les largeurs sont mémorisées.
- **Commodities, sélecteur universel** : permuter ou superposer sur le graphique principal Brent, WTI, Or, Argent, Cuivre, Gaz naturel, EUR/USD, GBP/USD, USD/JPY, USD/CNH, AUD/USD, USD/CAD, S&P 500, Nasdaq 100, Dow Jones, DAX 40, CAC 40, Nikkei 225 et toute action par ticker, avec option base 100. Les séries absentes du classeur se chargent par import CSV, par le navigateur de l'application Claude (page d'historique lue puis vérifiée) ou par le flux live.
- **Business plan** : zone géographique unique (fiche de renseignements) et duplication du BP sur une autre zone en nouvelle version ; TAM, SAM, SOM par pays d'exercice, continent et monde, projetés de A1 à A5 ; repères sectoriels en jauges et barres comparées (EBITDA, marges, BFR, FRNG / FRNC, PER, BPA, valorisation) ; fiche d'identité du client cible ; bassins de clients × familles de canaux (Inbound, Outbound, Salons, Digital) ; diagnostic financier et verdict d'arbitrage Go / No-Go.

Audit financier v7.1 :
- **Contrôles automatiques** : bilan équilibré, trésorerie égale à la somme des flux et tableau de financement cohérent, vérifiés sur 400 scénarios tirés au hasard.
- **LBO** : dette senior plafonnée au levier du covenant ; valorisation au VE/CA et aucune dette d'acquisition si l'EBITDA est négatif ; prime de contrôle appliquée à la valeur des titres ; décote de taille et d'illiquidité sur les multiples de sociétés cotées.
- **Business plan** :
  - taux réduit d'IS des PME (15 % jusqu'à 42 500 €) ;
  - valorisation DCF et méthode VC, avec table de capitalisation après levée ;
  - scénarios défavorable, central et favorable ;
  - sensibilités en tornade ;
  - verdict sur 12 critères, plafonné à GO SOUS CONDITIONS si le scénario défavorable n'est plus financé.
- **Patrimoine** : concentration (nombre effectif de lignes, règle 5/10/40), exposition par devise, stress test paramétrable, risque de contrepartie au regard des plafonds FGDR.
- **Contrôle qualité** : fraîcheur de chaque source de données et journal des forçages (avant, après, date, mode) exportable en CSV. Avertissement réglementaire sur chaque volet et dans l'export PDF.

Le menu sépare deux familles :
- **Finance d'entreprise** : Business plan, Analyse financière, Sélecteur & mapping, Dossier LBO, Suivi & placements ;
- **Finance de marché** : Commodities & flows, Calculateur de position, Journal de trading.

## Volets
1. **Business plan**, structuré en trois parties : le projet, le marché et la stratégie ; le porteur de projet et la structure ; le prévisionnel commenté (compte de résultat, bilan, trésorerie mensuelle, tableau de financement, tableau des investissements, BFR, seuil de rentabilité). Il comprend :
   - fiche de renseignements obligatoire, avec un indicateur de complétude ;
   - executive summary qui dit explicitement ce que l'on vend, à qui, le business model exact et l'avantage injuste ;
   - étude de marché avec un périmètre au choix (pays, continent, UE ou monde) : historique sur 5 ans, saisonnalité, repères financiers du secteur, clients cibles par région et par ville ;
   - étude de marché approfondie selon ses trois piliers : secteur et réglementation, demande, offre (fiche détaillée des concurrents) ; méthodologie quantitative, qualitative et documentaire ; contrôle des pièges à éviter et conclusion de l'étude ;
   - 4P (Produit, Prix, Distribution (Place), Promotion), prix psychologique, concurrence, Porter, PESTEL et SWOT ;
   - stratégie de lancement : approvisionnements, moyens, production, calendrier ; motivations, forme juridique et composition du capital ;
   - prévisionnel mensuel et alertes de cohérence.
2. **Analyse financière** : rapport sur un titre coté avec une décision POSITIVE ou NÉGATIVE.
3. **Sélecteur & mapping** :
   - filtre temporel : un mois, une année ou une période sur mesure ;
   - tamis des 4 filtres et double mapping ;
   - grille fondamentale et equity story.
4. **Dossier LBO** : généré en un clic depuis un dossier du Sélecteur, le business plan ou un titre coté. Cinq parties : executive summary et thèse, scoring macro et tamis, montage (sources et emplois, multiple VE/EBITDA, dette senior et mezzanine), modèle de remboursement (cash-flows, DSCR, levier, TRI, MoIC, sensibilité), plan de création de valeur (pont de valeur, synergies, feuille de route).
5. **Suivi & placements** :
   - comparaison des résultats publiés avec la performance des lignes ;
   - liaison du compte MetaTrader 5, par import du rapport ou par l'API MetaApi ;
   - lecture croisée entre le compte MT5 et le portefeuille.
6. **Commodities & flows** : Brent et WTI réunis, Or, Argent. Deux vues : pression et approvisionnement, puis confirmation macro.
7. **Calculateur de position** :
   - taille en lots selon le risque, la distance au stop, la taille du contrat et le change ;
   - marge au levier réglementaire ESMA ;
   - contrôles du plan de risque ;
   - simulation de Monte-Carlo.
8. **Journal de trading** :
   - saisie des trades et analyse par session ;
   - calendrier des résultats ;
   - statistiques : taux de réussite, profit factor, R moyen, drawdown, discipline ;
   - rétro-analyse ;
   - import des rapports MT5.

Le business plan et l'analyse financière se gèrent par dossiers projets, avec des versions datées et renommables, et un tableau de comparaison des versions.

Le mode **Override** est disponible sur tous les volets, avec le recalcul et l'export PDF.

## Données
- **Titres cotés** : comptes publiés par MarketScreener (exercices 2021-2025), cours des 19-20/10/2026.
- **Repères sectoriels** : Damodaran (NYU Stern), janvier 2026.
- **Zones géographiques** : FMI, World Economic Outlook.
- **Matières premières** : classeur TRADING_Dashboard (exports Investing.com).
- **Calculateur** :
  - leviers : ESMA, décision (UE) 2018/796 ;
  - EUR/USD : 1,1219 au 20/10/2026 ;
  - tailles de contrat : standard MT5, à vérifier chez le courtier.
- **Dossier LBO** : Euribor 3 mois 2,676 % au 30/10/2026 (euribor-rates.eu) ; marge bancaire, frais et part de dette à confirmer avec les banques.
- **Données d'exemple, à remplacer** : business plan, dossiers du Sélecteur et portefeuille.

## MetaTrader 5
- **Import** : dans MT5, ouvrir la Boîte à outils, onglet Historique, puis clic droit, Rapport, format HTML. Importer ensuite le fichier dans le volet 4 ou 7.
- **MetaApi** : jeton personnel et identifiant de compte créé avec le mot de passe investisseur (lecture seule). Pour un usage en équipe, faire passer l'appel par un serveur afin de ne pas exposer le jeton.

## Lancer
Ouvrir `index.html` dans un navigateur, ou déployer le dossier tel quel (Vercel, Netlify, GitHub Pages).

## Structure du code
```
index.html                    coquille de l'application
css/style.css                 thème, mise en page, impression PDF
js/data.js                    référentiels, titres cotés, données d'exemple
js/data-v4.js                 paramètres v4 : business models, contrats MT5, plan de risque, journal
js/core.js                    état, sauvegarde locale, champs, graphiques
js/projets.js                 dossiers projets et versions (BP, analyse financière)
js/business-plan.js           volet 1
js/analyse-financiere.js      volet 2
js/selecteur.js               volet 3 (dont filtre temporel)
js/suivi-portefeuille.js      volet 4
js/commodities-data.js        séries quotidiennes du classeur (01/2025 à 06/2026)
js/commodities.js             volet 5
js/calculateur.js             volet 6
js/journal.js                 volet 7 et lecture des rapports MT5
js/mt5.js                     liaison MetaTrader 5 (import, MetaApi)
js/lbo.js                     dossier d'acquisition LBO
js/collecte.js                collecte IA connectée et traçabilité
js/patrimoine.js              comptes de trading, courtiers, dashboard patrimonial
js/app.js                     navigation, panneau latéral, événements, abonnement
```

## Version 5.0
- **Petit crayon** : chaque valeur saisie (BP, analyse financière, sélecteur, suivi, seuils des commodities) porte un crayon. Un clic l'ouvre en édition, Entrée valide et recalcule tout le modèle en cascade, Échap annule, ↺ revient à la valeur de référence. La valeur forcée est marquée d'une pastille. Dans le LBO, le CA et l'EBITDA de chaque année se forcent aussi.
- **Scénarios LBO** : chaque dossier garde plusieurs scénarios nommés et datés. Un tableau compare leur TRI, MoIC, DSCR et levier, et chaque scénario se supprime en un clic.
- **Dette senior** : 55 % des emplois par défaut (fourchette demandée 50 à 60 %), modifiable.
- **Commodities** : les seuils de backwardation, contango et basis sont modifiables.
- **Collecte IA** (bouton en haut) : Claude ouvre les sources validées dans le navigateur intégré de l'application Claude, extrait la donnée et vérifie que l'extrait cité figure dans la page. Sources : Euribor (euribor-rates.eu), EUR/USD (BCE), cours Brent, WTI, Or, Argent (Investing.com), cours des titres (Google Finance). Chaque valeur conserve son URL et sa date de consultation, reprises dans les exports PDF. Ne fonctionne que dans l'application Claude sur ordinateur.

## Version 6.0
- **Suivi & placements**, en trois sous-onglets :
  - **Comptes de trading** : MetaTrader 4, MetaTrader 5 et SocialTraderTools. Liaison du compte (numéro, serveur, courtier, type, devise), import des rapports MT4 et MT5 (positions clôturées et ouvertes) ou synchronisation MetaApi. Indicateurs : solde, fonds propres, marge libre, drawdown maximal, profit net et exposition globale. Les webhooks SocialTraderTools demandent une fonction serveur ; en attendant, l'export CSV est accepté.
  - **Placements & courtiers** : recherche universelle de plateformes (XTB, Saxo, Trade Republic, Interactive Brokers, DEGIRO, Boursorama, Coinbase, Binance, Kraken, OKX, Ledger…) et plateformes personnalisées. Import CSV des positions (quantité, PRU, cours), saisie manuelle et modification au crayon. La lecture par API se branche côté serveur avec des clés en lecture seule.
  - **Dashboard patrimonial** : rentabilité par classe d'actifs, répartition et liquidité par plateforme (risque de contrepartie), latent et réalisé, écart aux hypothèses, alerte de divergence psychologique.
- **Commodities** :
  - puces de superposition en un clic : spread, basis, Z-score, corrélation USD/CNH, ratio Or/Argent ;
  - écran partagé ;
  - seuils modifiables au crayon directement sur la vue ;
  - matrice cross-asset Sain / Tendu / Critique ;
  - bouton « Run Diagnostics » : note IA en 3 puces, rédigée à partir des seuls indicateurs affichés.

## Version 6.1 : volet 4 automatisé
- **Comptes de trading** : remontée automatique des positions ouvertes (avec stop-loss et take-profit) à chaque ouverture de la page, puis toutes les 60 s via MetaApi. L'import des rapports MT4 et MT5 reste disponible.
- **Placements & courtiers** :
  - connecteurs en listes dépliantes : catalogue groupé par type, recherche universelle et plateformes personnalisées ;
  - le bouton « Ajouter une position » est supprimé ;
  - les positions, liquidités et cessions remontent automatiquement de la passerelle API de chaque plateforme à chaque ouverture, le relevé CSV servant de secours ;
  - crayon pour forcer une valeur.
- **Dashboard consolidé** :
  - répartitions par classe d'actifs, par actif (long terme et trading), du cash (par broker, par portefeuille, par classe de compte) et par contrepartie ;
  - TP, SL et Risk/Reward par actif et consolidé ;
  - cash investi contre cash disponible ;
  - PnL latent et réalisé, distincts et combinés, filtrés par période : jour, semaine, mois, 12 mois, YTD, tout ou dates libres.

### Format de la passerelle courtier (fonction serveur)
`GET` avec `Authorization: Bearer <jeton>`, réponse JSON :
`{"positions":[{"sym","name","cls","qty","pru","px","ccy","sl","tp"}],"cash":nombre,"realized":[{"d":"AAAA-MM-JJ","sym","pnl","ccy"}]}`.
Les clés API des courtiers restent sur le serveur. La page déployée (Vercel ou fichier local) appelle les passerelles et MetaApi ; dans l'aperçu Claude, les appels réseau directs peuvent être bloqués.


Version 7.2 :
- **Données actualisées au 3 novembre 2026** : cours de 10 titres, EUR/USD (BCE), Brent, WTI, or et argent jusqu'au 26-27 octobre, historiques de 50 séances (Apple, Nvidia, Coca-Cola, CAC 40) et de 20 séances (Microsoft, Intel, ASML). Chaque valeur est datée et sourcée ; une valeur forcée au crayon n'est jamais écrasée. Restent à compléter : Intel (cours du 19/10), USD/CNH et S&P 500 (17/06), séances de commodities du 18/06 au 25/09.
- **Business plan** : TVA dans la trésorerie et le BFR (collectée, déductible, reversée le mois suivant, crédit reporté, part du CA hors TVA) ; suivi du réalisé mois par mois avec écarts, effet volume et effet prix, alertes et import CSV.
- **Portefeuille** : rétro-calcul à composition constante (rendement, volatilité, Sharpe, Sortino, drawdown, VaR et CVaR historiques et paramétriques, bêta, corrélation, tracking error contre l'indice choisi) ; TWR et MWR réels à partir des valorisations quotidiennes et des apports / retraits.
- **Analyse financière** : comparables par sous-secteur, comparables saisis avec source, repli sur le multiple d'industrie Damodaran (janvier 2026) quand moins de deux pairs sont disponibles.
- **Équipe** : rôles (administrateur, analyste, valideur, lecteur), circuit brouillon → soumise → validée ou rejetée, règle des quatre yeux, empreinte SHA-256 et signature serveur, journal d'audit partagé en ajout seul. En local, les rôles sont déclaratifs ; ils sont garantis par le serveur en flux live.
Version 7.3 :
- **Double mapping dans l'analyse financière** : le bouton « Mapping sectoriel & stock », dans l'en-tête de chaque titre, ouvre deux mappings.
  - **Mapping 1 (le marché)** : uniquement des secteurs, aucune société, notés en attractivité et en liquidité.
  - **Mapping 2 (le secteur cible)** : les sociétés de ce secteur en qualité et en liquidité, avec les anomalies de valorisation.
  - **Validation de l'entrée** sur le titre par cinq contrôles : secteur prioritaire, titre parmi les cibles, valorisation, plafond d'exposition sectorielle du portefeuille (dilution du risque), tamis.
  - **Notes sectorielles** calculées à partir des comptes publiés et des données Damodaran, modifiables au crayon.

## Version 8.0 / 8.1 : mapping multi-actifs, moteur anti-FOMO, cache IA, macro et or / argent

**Mapping multi-actifs** (bouton « Mapping sectoriel & stock » du volet Analyse financière, seul point d'accès) : barre `Actions · ETF · Cryptos · Commodities / Macro`.
- Panneau de filtres : VE/EBITDA, PER, cours / actif net, VE/CA, croissance du CA (1 ou 3 ans ; 5 ans demande six exercices), marges EBITDA et nette, rendement FCF, capitalisation, volume moyen quotidien (saisi au crayon, non publié dans les comptes), bornage 1 / 2 / 5 / 10 / 20 / 30 ans pour les ETF.
- Quadrant dynamique en unités réelles, axes au choix. Le risque ou la cherté se lit à gauche, de sorte que le quadrant supérieur droit regroupe les surperformeurs ; seuils à la médiane de l'univers filtré ou saisis. Alerte anti-FOMO (⚠) : performance du quartier haut obtenue dans la zone risquée.
- Clic : une action ouvre son analyse financière, fondamentaux chargés ; un ETF, une crypto ou une commodity ouvre une fiche latérale. Le double mapping (secteur puis titre) reste sous le screener actions.
- Univers livré : 20 ETF (Tiingo, cours ajustés, fins d'année depuis la création et 26 fins de mois), 11 cryptos par narratif L1 / DeFi / RWA / AI (CoinGecko : capitalisation, FDV, volume, plus haut historique), commodities et macro du volet 5.

**Module 5 (V8.1)** : quatre puces supplémentaires sur le graphique principal, `CPI / PPI YoY`, `Fed Funds Rate` (avec le taux réel 10 ans), `WASDE Stock/Use Ratio`, `Beta XAU/XAG & Lead Impulse`.
- Moteur or / argent : ratio XAU/XAG et Z-scores 20 / 60 j, bêta glissant de l'argent sur l'or, Silver Lead Indicator (impulsion 20 j au-delà du bêta, en écarts-types), signal lead / lag, drapeau `🔴 Mouvement FOMO / Spéculatif Sans Support Fundamental` quand l'or ou l'argent sort de la borne statistique sans confirmation du cuivre ni du taux réel. Bornes modifiables au crayon.
- Sensibilité mensuelle de l'or et de l'argent aux surprises CPI / PPI, au Fed Funds et au taux réel (bêtas MCO, R², nombre de mois). Le consensus des économistes n'étant pas public, la surprise est la variation du chiffre publié ; c'est indiqué à l'écran.
- Cartes Inflation & politique monétaire (CPI, PPI, Fed Funds, taux réel, médianes FOMC de septembre 2026) et WASDE (stocks / emplois US et monde, révisions, rendements).
- Trou de données de l'été comblé : or et argent au comptant (EODHD) jusqu'au 09/11/2026, Brent daté et WTI Cushing (FRED / EIA) jusqu'au 03/11/2026. Les contrats à terme M1 passent dans leur colonne : les basis sont calculés du 28/09 au 27/10.

**Cache-first IA** : aucun appel à l'API Anthropic au chargement, au F5 ni au changement d'onglet. Chaque volet lit ses données en base à l'ouverture (0 jeton). « Recalculer » ne resynchronise que le volet affiché et n'appelle Claude que si l'extraction stockée est périmée (`POST /api/v1/ai/ingest`, un module par appel, JSON strict par outil forcé). La création d'un dossier déclenche l'ingestion « init ». Voyant `● Collecte IA` dans l'en-tête : vert si une passerelle est active.

Sources des données livrées (collecte du 10/11/2026) : FRED (CPIAUCSL, PPIFIS, FEDFUNDS, DFII10, PCOPPUSDM, DCOILBRENTEU, DCOILWTICO), EODHD (XAUUSD, XAGUSD), Tiingo, CoinGecko, USDA WASDE du 09/10/2026, Federal Reserve SEP du 16/09/2026. Restent à compléter : USD/CNH et S&P 500 après le 17/06, futurs M1 hors du 28/09–27/10, WASDE de novembre (non publié à la date de collecte).

## Version 8.2

- **Sélecteur universel du volet 5 entièrement alimenté** : EUR/USD, GBP/USD, USD/JPY, AUD/USD, USD/CAD (FRED, taux H.10), gaz naturel Henry Hub (FRED), Nasdaq 100 et Nikkei 225 (FRED), DAX, Dow Jones et CAC 40 (EODHD), depuis janvier 2025 ; cuivre en moyenne mensuelle (FMI via FRED, pas de série quotidienne gratuite). USD/CNH et S&P 500 complétés après le 17/06/2026 (EODHD) : les corrélations CNH du volet 5 sont de nouveau calculées.
- **Clic ETF ou crypto → analyse financière** : la slide d'analyse affiche l'actif sans ressaisie. ETF : performances 1 à 30 ans, volatilité, rendement / risque, écart au S&P 500, rendements calendaires. Crypto : capitalisation, FDV et dilution, vélocité, repli depuis le plus haut, comparables du narratif. Boutons retour vers le mapping ou vers l'analyse du titre.
- Barre du mapping : 📈 Actions · 🌐 ETF · ⚡ Cryptos · 🛢️ Commodities / Macro ; sous-onglet « Comptes trading directs » du volet 4.
- Déjà en place depuis les versions 7 et 8 et conservés : trois panneaux redimensionnables, crayon d'override en cascade, bloc sectoriel du business plan (EBITDA, PER, BPA, valorisation, marge nette, BFR, FRNC en jauges et histogrammes), zone unique pays / région / monde, matrice TAM-SAM-SOM échelle × 5 ans, ciblage et bassins d'acquisition, verdict Go / No-Go, volet 4 en trois sous-onglets, macro / WASDE / or-argent, IA cache-first.

## Version 8.3 : prêt pour l'usage réel

- **Ajout d'une société en un clic** : Ctrl+K, taper le ticker, « Créer la fiche ». Backend connecté : les cinq derniers exercices (chiffre d'affaires, EBITDA, résultat net, BPA, FCF, dette nette, ROE, nombre d'actions) sont chargés depuis la SEC (XBRL des rapports 10-K, sans clé, 0 jeton), cours relu sur la page publique. Société non américaine : message explicite et ingestion IA à partir de l'URL d'une page de comptes.
- **Cours du soir automatiques** des cryptos (CoinGecko, sans clé) ; les cours des actions sont relus par l'IA (version 8.4).
- **Données rafraîchies au 11/11/2026** (EODHD) : cours des 11 titres, volatilité 1 an et montant moyen échangé (mapping : nouvel axe et filtre « Volatilité 1 an », volume rempli automatiquement), volatilité 1 an des 11 cryptos (axe par défaut du mapping crypto).
- **Recherche universelle** (Ctrl+K ou /) : actions, ETF, cryptos, marchés, dossiers et volets, navigation au clavier.
- **Centre d'alertes** (cloche) : prix d'achat cible atteint, cours périmé (plus de 7 jours), mouvement FOMO or / argent, signal lead / lag ; notifications du navigateur sur demande.
- **Mode simple / expert** : en mode simple, chaque volet montre ses trois premières cartes, le détail se déplie au clic.
- **Guide de premier lancement** en trois étapes.
- **Intégration continue** (`.github/workflows/ci.yml`) : typage, 19 tests unitaires, test de bout en bout de l'interface (`npm run e2e`, 15 parcours) à chaque push.
- Le mapping des entreprises cotées ne s'ouvre que depuis l'Analyse financière.

## Version 8.4 : l'IA lit les pages, aucune clé de données

- **Nouvelle société** (Ctrl+K, « Créer la fiche », par ticker `RMS.PA`, `EPA:RMS`, `COST` ou par nom « Hermès ») : l'IA lit la page de cotation, les comptes annuels et les ratios publics (stockanalysis.com), extrait cinq exercices (CA, EBITDA ou marge d'EBITDA, résultat net, BPA, FCF, dette nette, ROE, actions, cours) et **rejette l'extraction si les montants ne figurent pas dans le texte des pages**. Application Claude : navigateur intégré, aucune clé. Web : lecture par le serveur (clé Anthropic seule), puis SEC EDGAR en secours pour les sociétés américaines.
- **Cours de toutes les fiches** : bouton « Actualiser » du panneau Collecte IA, une page de cotation lue par titre, valeur vérifiée dans la page ; une saisie au crayon n'est jamais écrasée.
- Retrait de Tiingo et EODHD : la tâche du soir ne garde que des sources publiques sans clé (CoinGecko, BCE ; EIA si sa clé gratuite est fournie).
- Test de bout en bout : création d'une société par lecture IA (acceptation des montants présents, rejet des montants absents).

## Version 8.5 : sources réelles recoupées

- **Cours** : Google Finance, TradingView, stockanalysis.com et Investing.com (si l'adresse est connue) sont lus dans cet ordre ; un cours est retenu dès que **deux sites concordent à 1,5 % près**, une source isolée est acceptée mais marquée « source unique », un désaccord laisse le cours inchangé. Mention « recoupé » ou « source unique » à côté du cours dans l'Analyse financière.
- **Comptes** : MarketScreener (CA, EBITDA, résultat net, BPA, FCF, dette nette ; liens déjà présents pour les 11 sociétés) recoupé avec stockanalysis.com à 3 % près sur le chiffre d'affaires ; les lignes manquantes d'une source sont complétées par l'autre ; Yahoo Finance en dernier recours. Un désaccord laisse les comptes inchangés. Bouton « Comptes de … » du panneau Collecte IA.
- **Nouvelle société** : après stockanalysis, recoupement du CA avec MarketScreener ou Yahoo et du cours avec Google Finance / TradingView. Côté serveur, MarketScreener est trouvé par sa page de recherche et ajouté aux pages lues.
- Constat des tests de lecture (12/11/2026, LVMH) : Google Finance, TradingView, Investing.com, MarketScreener et stockanalysis lisibles ; Yahoo Finance bloqué par son mur de consentement en Europe (gardé en secours).

## Version 8.6 : Claude d'abord, jetons Anthropic ensuite (compte propriétaire)
- Bouton **Lancer la recherche** en tête du Business plan (étude de marché : taille, historique, croissance projetée), du Dossier LBO (Euribor 3 mois, multiple VE/EBITDA du secteur) et de l'Analyse financière (comptes et cours recoupés).
- Ordre des moteurs : 1) Claude dans l'application Claude (navigateur intégré + modèle de l'abonnement, aucune clé) ; 2) le serveur avec `ANTHROPIC_API_KEY`, réservé aux comptes de `AI_OWNER_EMAILS` ; 3) saisie au crayon. Le moteur utilisé est affiché et mémorisé avec la date.
- Chaque chiffre retenu doit être cité par un extrait retrouvé dans la page lue ; sinon la recherche est rejetée et rien n'est modifié. Les valeurs sourcées apparaissent « Sourcé » (et non « Forcé ») dans le tableau des hypothèses.
- Aucun appel au chargement : uniquement au clic. Migration `20261112180000_ai_lbo_module.sql`.

## Version 8.7 : ingestion hybride Claude client et repli backend
- **Recalculer** et l'ouverture d'un nouveau dossier déclenchent la recherche du **seul volet affiché** (Business plan, Dossier LBO, Analyse financière, Commodities) ; aucun rafraîchissement global.
- **Priorité 1** : Claude dans l'application Claude (0 jeton pour l'infrastructure). Délai maximal de 120 s, puis **repli automatique**.
- **Priorité 2** : backend. À l'initialisation, cache Supabase d'abord (0 jeton) ; sur Recalculer, nouvel appel forcé, avec **votre clé Anthropic** (BYOK, chiffrée côté serveur, saisie dans Collecte IA) ou, à défaut, la clé de l'infrastructure réservée au propriétaire. En cas d'échec, la dernière extraction stockée est servie et signalée.
- **Module 5** : cours comptant de l'actif affiché (Brent, WTI, or, argent) lu sur TradingView et Investing.com, recoupé à 1,5 % ; un cours à plus de 35 % du dernier connu est écarté.
- **Voyant « Collecte IA »** : vert prêt, orange pulsé pendant une ingestion (avec le volet et le moteur), rouge sans moteur. Le panneau Collecte IA affiche l'ordre des moteurs.
- Migration `20261112200000_ai_byok_engine.sql` ; la vue `ai_usage_monthly` sépare les jetons `byok` et `infra`.

## Version 8.8 : volet Commodities alimenté jusqu'au 12/11/2026, aucune case vide
- Appel du 12/11/2026 à 19:33 (heure de Paris), fichier `js/cm-refresh.js` : Brent daté et WTI Cushing (EIA / FRED, publiés jusqu'au 03/11), contrats M1 ICE, NYMEX et COMEX (Yahoo Finance, recoupés avec Investing.com), or et argent comptant (EODHD, séance du jour Twelve Data), USD/CNH et S&P 500 (EODHD), Dollar Index (ICE, Yahoo Finance) depuis janvier 2025.
- Au-delà de la dernière publication EIA, le Brent et le WTI affichent le contrat M1 en cours provisoire (`p`) et le basis devient l'écart M1 − M2 (`M1−M2`) ; les ouvertures pétrole sont celles du contrat M1 (`f`). Les jours fériés (New York, Londres) sont écrits en clair au lieu d'un tiret.
- Colonne DXY remplie, matrice cross-asset sans case vide, WASDE de novembre (10/11/2026, rendements des quatre cultures), EUR/USD BCE du 12/11 (1,1081), Euribor 3 mois du 11/11 (2,754 %), CPI d'octobre signalé.
- Instruments du sélecteur à jour au 12/11 (devises, indices, gaz, actions AAPL, TTE, MC, INTC) ; cuivre en moyenne mensuelle FMI (octobre non publié).
- Test de bout en bout : aucune case vide dans les six vues du volet.

## Version 8.9 : mapping visible, horodatage de chaque volet, spread corrigé
- **Mapping des sociétés cotées** affiché directement en tête d'Analyse financière (quadrant, surperformeurs, alerte anti-FOMO, titres hors quadrant avec la raison) ; le mapping complet (filtres, ETF, cryptos, commodities) s'ouvre depuis la carte.
- **Bandeau « Mise à jour : JJ/MM/AAAA à HH:MM »** en tête de chaque volet, avec la nature des données (`js/maj.js`).
- **Commodities à la minute** : appel du 12/11/2026 à 20:17 (heure de Paris) ; la ligne du jour porte l'heure du cours.
- **Spread Brent − WTI** calculé sur les deux contrats M1 (ICE Brent − NYMEX WTI, Yahoo Finance depuis janvier 2025) au lieu du Brent daté physique moins le WTI Cushing, qui donnait 19 à 37 $ en septembre-octobre ; l'écart physique reste visible dans le basis.
- ETF (Yahoo Finance) et cryptos (CoinGecko) du mapping à jour au 12/11/2026 à 20:17 (`js/live-1112.js`).
- Plus aucun tiret : une valeur absente s'affiche « non renseigné », « non publié », « base » ou « non calculable » avec une infobulle.

## Version 8.10 : tous les boutons de recherche et de collecte passent par Claude, valeurs sur les graphiques
- Lecture des pages par Claude : navigateur intégré de l'application Claude (ordinateur), sinon **connecteur Firecrawl du compte Claude** (web, mobile, ordinateur), choisi automatiquement au premier échec (`aiPage` dans `js/collecte.js`). Les boutons « Lancer la recherche », « Collecter », « Actualiser » et Recalculer en profitent.
- L'artefact déclare `host:claude_browser` (navigate, get_page_text) et `Firecrawl` (firecrawl_scrape) ; la première lecture demande l'autorisation une fois.
- Valeurs inscrites sur tous les graphiques SVG : fondamentaux historiques (chaque exercice), barres et courbes (`colChart`), CA / EBITDA, trésorerie (fin de chaque année), Monte-Carlo (scénarios finaux).


## Version 8.11 : mapping par secteur sur tout l'univers coté

- Bouton « Mapping » compact (icône grille) dans Analyse financière, à la place de la grande carte.
- Mapping par secteur : 46 072 sociétés actives (cotation principale, doublons de places secondaires retirés), 111 pays, 80 places de cotation, au niveau 11 secteurs, 26 groupes ou 75 industries (GICS). Filtres pays, place et taille.
- Clic sur un secteur : la liste complète de ses sociétés (paginée, recherche par nom ou ticker) et le quadrant des titres déjà analysés. Clic sur une société : l'analyse financière s'ouvre ; si le titre n'est pas encore couvert, Claude lit ses comptes et crée l'analyse.
- Sources : FinanceDatabase (Jeroen Bouma, données ouvertes, v2.5.1) pour l'univers ; Aswath Damodaran (NYU Stern, janvier 2026, sociétés américaines) pour les repères VE / EBITDA, PER, marges et croissance du BPA attendue à 5 ans. Banques et assurances : VE / EBITDA non pertinent, hors quadrant.

## Version 8.12 : fiche complète en cache et analyse institutionnelle

- Mapping simplifié : plus de « niveaux ». Le graphique montre les 75 industries ; des boutons de secteur (11, GICS) filtrent les industries d'un secteur. Clic sur une industrie : ses sociétés ; clic sur une société : son analyse financière.
- Fiche complète en cache : comptes 5 ans (CA, EBITDA, EBIT, intérêts, impôt, résultat, BPA, FCF, capex, capitaux propres, actif, dette nette), consensus N+1 à N+3, cours 12 mois, agenda et objectifs des analystes. 80 fiches livrées (méga-capitalisations et titres couverts) ; toute autre société est lue une fois en entier (données JSON publiques de stockanalysis.com, sans IA) puis gardée en cache ; bouton « Précharger 10 fiches » dans la liste des sociétés.
- Section 3 : colonnes FY+1 à FY+3 (E) et lignes EBIT, Capex (% du CA), Conversion FCF, Couverture des intérêts, ROIC calculé (NOPAT / (capitaux propres + dette nette)) et Création de valeur (ROIC − WACC) ; bloc DuPont du ROE.
- Section 5 : VE/EBITDA et PER prospectifs N+1 / N+2, objectifs Bear / Base / Bull à 12 mois (paramètres modifiables), table de sensibilité 5×5 WACC × croissance terminale.
- Section 6 : trajectoire prévisionnelle sur 24 mois (12 mois de cours, cône vers les trois scénarios, niveaux d'exécution).
- Calendrier des catalyseurs (résultats, dividende, consensus, objectifs) et trois risques d'invalidation déduits des chiffres.
- Sources : S&P Global Market Intelligence via stockanalysis.com (comptes, consensus N+1, cours, agenda) ; MarketScreener (consensus N+2 et N+3 quand publié, sinon extrapolation signalée) ; BCE (changes du 12/11/2026).

## Version 8.13 : FOMO.DESK et stocks de brut API / EIA

- Le SaaS s'appelle désormais FOMO.DESK (titre, logo, exports PDF, documentation). Le bouton crayon « Override » reste inchangé.
- Commodities : carte « Stocks de brut US : API puis EIA ». Variation hebdomadaire des stocks commerciaux (hors réserve stratégique) publiée par l'API le mardi soir et par l'EIA le mercredi à 16 h 30, comparée au consensus ; écart EIA − API ; stock commercial ; petit graphique et tableau sur les 5 dernières semaines ; date des prochaines publications ; bouton « Mettre à jour » qui relit les calendriers dans le navigateur, sans IA.
- Sources : EIA (Weekly Petroleum Status Report, stocks hebdomadaires), API et consensus via le calendrier économique Investing.com.

## Version 8.14 : alimentation automatique au chargement

- À l'ouverture dans l'application Claude, FOMO.DESK se met à jour seul, une source après l'autre : EUR/USD (BCE) et Euribor, cours de clôture de tous les titres analysés (pages publiques stockanalysis.com, sans IA), cours quotidiens des commodities, stocks de brut API / EIA quand une publication est passée, fiche complète du titre ouvert si elle a plus de 7 jours, puis la recherche du volet affiché. Ouvrir un autre volet lance sa recherche si elle date de plus de 24 h.
- Chaque source a une durée de validité (de 30 min pour les cours à 24 h pour les recherches) : une donnée fraîche n'est pas relue. Une source en échec n'est pas marquée à jour et sera retentée.
- Bandeau en tête de page : étape en cours, détail des résultats, « Tout mettre à jour » (ignore les durées de validité), « Arrêter », et interrupteur « au chargement ».
- Hors de l'application Claude (site Vercel), le backend sert les extractions stockées si l'utilisateur est connecté ; sinon les données en cache restent affichées.
- Audit des boutons : 127 actions, toutes reliées à un gestionnaire ; aucun bouton sans effet hors ceux qui exigent Claude ou un fichier.

## Version 8.15 : dossier sourcing

- Business plan : nouvelle section « Dossier sourcing » tout en bas de l'étude. Pour chaque chiffre (étude de marché, TAM, CAGR, historique, saisonnalité, géographie, prix de la concurrence, références sectorielles, hypothèses du modèle) : valeur, source avec lien, extrait cité, date de consultation, nature (publié, calcul, référence, hypothèse, saisie) et statut (vérifié, à confirmer, non sourcé), plus la bibliographie. Le dossier s'imprime avec l'export PDF.
- La recherche Claude de l'étude de marché conserve désormais tous les extraits cités (30 au plus, contre 4) et le chiffre que chacun justifie.

## Version 8.16 : « Tout mettre à jour » fonctionne aussi sur le site Vercel

- Sur faucondev-fomodesk.157-180-44-243.sslip.io (hors application Claude), le bouton n'est plus grisé : il appelle `/api/v1/refresh` (réécrit vers la fonction `market-parser`, toujours 12 fonctions), qui relit sans IA ni compte les changes de la BCE, les cours de clôture des titres (stockanalysis.com), les stocks commerciaux de brut de l'EIA (série officielle WCESTUS1) et, si le site répond au serveur, les chiffres API et EIA avec consensus d'Investing.com. Réponse mise en cache 15 minutes.
- Dans l'application Claude, le fonctionnement ne change pas (navigateur intégré et modèle de l'abonnement).
- Sans Claude ni serveur (aperçu de fichier), le clic explique pourquoi rien ne peut être relu.

## Version 8.17 : Paramètres, accueil et connecteur Claude (MCP)

- Bouton « Paramètres » dans la barre latérale : profil (prénom, nom), compte (connexion, création, changement d'e-mail et de mot de passe via Supabase Auth), connecteur Claude, état des clés et connecteurs.
- Accueil : « Bonjour Prénom » à l'ouverture et dans le bandeau.
- Serveur MCP de FOMO.DESK : `https://faucondev-fomodesk.157-180-44-243.sslip.io/api/v1/mcp` (réécrit vers `market-parser`, toujours 12 fonctions). À ajouter dans Claude : Paramètres › Connecteurs › Ajouter un connecteur personnalisé.
  - Sans clé : outils publics `fomo_public_data` (BCE, cours, stocks EIA) et `fomo_company_fiche` (comptes 5 ans, consensus, agenda).
  - Avec une clé personnelle (`?key=fdk_…`, créée dans Paramètres) : `fomo_next_job`, `fomo_submit_job`, `fomo_list_jobs`, `fomo_desk`. Claude traite la file des demandes du site (études de marché, LBO, comptes, cours) avec l'abonnement de l'utilisateur, sans clé API Anthropic ; les résultats sont appliqués automatiquement par le site.
- Activation des comptes, clés et file des demandes : base Supabase requise (`SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `SUPABASE_ANON_KEY` sur Vercel) et migration `supabase/migrations/20261123000000_connecteur_claude.sql`.
- Correction : lecture de la série EIA côté serveur plus tolérante au format HTML.

## Base Supabase partagée avec jamsplans (phase de test)

- Toutes les tables, vues et fonctions de FOMO.DESK sont préfixées `fomodesk_` (24 tables et vues, 5 fonctions) : aucune collision possible avec les tables de jamsplans, qui ne sont pas modifiées.
- Script unique, rejouable sans erreur : `supabase/fomodesk/setup_fomodesk.sql` (SQL Editor de Supabase › coller › Run). Les fichiers de `supabase/migrations/` contiennent les mêmes noms préfixés.
- Production : exécuter le même script sur un projet Supabase dédié, puis changer les trois variables sur Vercel.
- Variables lues : `SUPABASE_URL` ou `NEXT_PUBLIC_SUPABASE_URL`, `SUPABASE_ANON_KEY` ou `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`.

## Version 8.19 : page d'accueil

- Page d'accueil affichée à l'arrivée tant qu'aucune session n'est ouverte (`js/accueil.js`) : boutons « Se connecter » et « Créer un compte » (prénom, e-mail, mot de passe de 10 caractères), lien de connexion par e-mail, entrée sans compte si la base de comptes est hors ligne.
- Après connexion : retour au bureau avec « Bonjour Prénom ». Déconnexion : la page d'accueil revient.
- Image du hero : capture réelle du bureau (`img/hero-desk.webp`). Logo Claude : déposer le fichier officiel en `img/claude-logo.webp` ; tant qu'il est absent, le titre s'affiche seul.

## Version 8.20 : lancement réel

- Plus aucune donnée fictive par défaut (`js/reel-def.js`, chargé avant `core.js`) : business plan vierge (l'exemple « Atelier Nova » est retiré), Sélecteur sans dossiers inventés, portefeuille vide. Les données déjà enregistrées dans un navigateur sont nettoyées au chargement, sans toucher aux saisies de l'utilisateur.
- Restent : les données de marché réelles et sourcées, et les paramètres légaux ou de méthode (IS, TVA, durée d'amortissement, décote d'illiquidité, scénarios).
- Libellés « mode simulation » et « données d'exemple » remplacés par « données locales ».
- Paramètres : bouton « Se déconnecter » toujours visible en haut ; la déconnexion ramène à la page d'accueil.

## Version 8.21 : valorisation multi-méthodes

- Analyse financière, bloc « 7. Valorisation multi-méthodes » (`js/valorisation.js`) : DCF, multiples des comparables (VE/EBITDA et PER), Gordon-Shapiro (dividendes), bénéfices résiduels (capitaux propres × (ROE − g) / (coût des fonds propres − g)).
- Chaque méthode affiche ses métriques (modifiables, marquées « modifiée »), son résultat, l'écart au cours et son angle mort ; « Réinitialiser » revient aux valeurs publiées.
- Prix unique = moyenne simple des méthodes applicables ; il devient la valeur de référence des zones d'intervention et de la décision.

## Version 8.22 : accès contrôlé

- Plus d'entrée « sans compte » : le bureau ne s'ouvre qu'avec une session Supabase valide ; à l'expiration de la session ou à la déconnexion, la page d'accueil revient.
- Bouton « Paramètres » ajouté dans la barre du haut ; la barre latérale défile et se compacte sur les écrans peu hauts (Paramètres n'est plus coupé).

## Version 8.23 : correctif de connexion

- Connexion bloquée par « T.filt.filter » : un dossier LBO enregistré dans le navigateur pointait vers un dossier d'exemple supprimé du Sélecteur. Le dossier LBO tolère désormais une cible disparue, et les dossiers LBO bâtis sur les exemples supprimés sont retirés au chargement.
- Une erreur d'affichage n'empêche plus jamais la connexion d'aboutir.

## Version 8.23 : correctif connexion (Safari)

- Un dossier LBO créé sur une société d'exemple supprimée faisait planter l'affichage après connexion (« T.filt.filter ») dans les navigateurs qui gardaient d'anciennes données : le dossier est retiré au chargement et le modèle LBO tolère une cible introuvable.
- La connexion n'est plus bloquée par une erreur d'affichage du bureau.

## Version 8.24 : clé du connecteur visible

- Paramètres › Connecteur Claude : la clé créée reste affichée (masquable) et copiable dans ce navigateur, l'adresse du connecteur et le message à Claude l'incluent ; le serveur n'en garde que l'empreinte.
- Erreur de création affichée en clair dans la carte, avec la cause probable (clé secrète Supabase erronée, table absente).
- `/api/v1/status` indique la nature de la clé serveur (`connectors.db` : secret, publique, absente), jamais sa valeur.

## Version 8.38 : dossiers d'analyses, mapping coté / non coté, Commodities séparées

- Analyse financière : « Mes analyses financières » = dossiers (un seul nom, bouton Renommer) contenant plusieurs titres ; chaque titre a ses versions V1, V2, V3… ; « Nouvelle version » copie la version pour la modifier ; dossier fermé : aucune analyse affichée ; « Imprimer en PDF » sur chaque titre et dans la barre de l'analyse.
- Bouton Paramètres uniquement dans la barre latérale ; carte « Comptes et cours de la société / Lancer la recherche » retirée.
- Sélecteur & mapping : onglets « Sociétés cotées » (44 031 sociétés, 75 industries, clic sur une industrie : ses sociétés, clic sur une société : son analyse) et « Sociétés non cotées » (vos dossiers, avec les sociétés cotées comparables du secteur cible).
- Commodities : vue « Tout » par défaut (pression et confirmation ensemble) ; taux directeurs, inflation, dollar et propulsion or/argent seulement dans Or / Argent ; stocks de brut et WASDE seulement hors Or / Argent ; matrice cross-asset retirée ; tableau chronologique or et argent : futur M1, variation du futur, variation sur 5 séances, variation du basis.
- Correctif : argent comptant aberrant (~158 $ du 02 au 11/11/2026) remplacé par le contrat M1 (contrôle de cohérence resserré à ±15 % pour les métaux).
- Correctif : un Business plan sans dossier ne fait plus planter tout l'affichage.
