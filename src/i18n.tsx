import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { getSiteLanguage, setSiteLanguage, type SiteLanguage } from "@/lib/api";

type Messages = Record<string, string>;

// Static interface copy lives here. Property and article content remains data-driven and is
// translated by the API when the language changes.
const fr: Messages = {
  "nav.buy": "ACHETER",
  "nav.rent": "LOUER",
  "nav.sell": "VENDRE",
  "nav.borrow": "EMPRUNTER",
  "nav.whoAreYou": "QUI ÊTES-VOUS ?",
  "nav.owner": "Propriétaire",
  "nav.promoter": "Promoteur",
  "nav.houses": "Maisons & villas",
  "nav.apartments": "Appartements",
  "nav.land": "Terrains",
  "nav.newPrograms": "Programmes neufs",
  "nav.buyGuide": "Guide de l'achat",
  "nav.rentals": "Biens à louer",
  "nav.furnished": "Meublés",
  "nav.longTerm": "Longue durée",
  "nav.offices": "Bureaux & commerces",
  "nav.corporate": "Locations corporate",
  "nav.rentGuide": "Guide de la location",
  "nav.estimate": "Estimer mon bien",
  "nav.confide": "Confier mon bien",
  "nav.deposit": "Déposer une annonce",
  "nav.prepare": "Préparer mon dossier",
  "nav.latestSales": "Nos dernières ventes",
  "nav.finance": "Simuler mon financement",
  "nav.capacity": "Calculer ma capacité",
  "nav.partners": "Partenaires financiers",
  "nav.login": "Connexion",
  "nav.register": "Inscription",
  "nav.createAccount": "Créer un compte",
  "nav.logout": "Déconnexion",
  "nav.profile": "Profil",
  "nav.myListings": "Mes annonces",
  "nav.favorites": "Favoris",
  "nav.reservations": "Réservations",
  "nav.messages": "Messages",
  "nav.settings": "Paramètres",
  "nav.administration": "Administration",
  "nav.crm": "CRM",
  "nav.agency": "Agence",
  "nav.depositShort": "Déposer une annonce",
  "nav.notifications": "Notifications",
  "nav.recentActivity": "Activité récente",
  "nav.changeLanguage": "Changer de langue",
  "nav.main": "Navigation principale",
  "nav.mobile": "Navigation mobile",
  "nav.menu": "Menu",
  "nav.build": "Construire",
  "nav.commercial": "Bureaux & commerces",
  "nav.move": "Déménager",
  "nav.myAccount": "Mon compte",
  "footer.menu": "Menu",
  "footer.follow": "Suivez-nous",
  "footer.contact": "Localisation & contact",
  "footer.home": "Accueil",
  "footer.properties": "Propriétés",
  "footer.about": "À propos",
  "footer.team": "Notre équipe",
  "footer.contactUs": "Contactez-nous",
  "footer.list": "Déposer une annonce",
  "footer.tagline":
    "Votre expert immobilier pour la vente et la location de villas, appartements, terrains et opportunités rentables en République démocratique du Congo.",
  "common.language": "Langue",
  "theme.enableLight": "Activer le thème clair",
  "theme.enableDark": "Activer le thème sombre",
  "theme.light": "Thème clair",
  "theme.dark": "Thème sombre",
  "common.french": "Français",
  "common.english": "English",
  "common.cancel": "Annuler",
  "error.notFound": "Page introuvable",
  "error.notFoundBody": "La page recherchée n'existe pas ou a été déplacée.",
  "error.goHome": "Retour à l'accueil",
  "error.load": "Cette page n'a pas pu être chargée",
  "error.loadBody":
    "Une erreur est survenue. Vous pouvez actualiser la page ou revenir à l'accueil.",
  "error.retry": "Réessayer",
  "toast.signedOut": "Vous êtes déconnecté",
  "home.heroBadge": "L’immobilier en RDC, en toute confiance",
  "home.heroTitle": "Votre futur logement commence ici",
  "home.heroBody": "Commencez votre prochain chapitre dans un endroit fait pour vous",
  "home.discoverListings": "Découvrir les annonces",
  "home.services": "Nos services",
  "home.servicesTitle": "Accompagnés du premier clic aux clés",
  "home.servicesBody":
    "Trois parcours pensés pour le marché congolais, opérés par des équipes locales.",
  "home.buy": "Acheter",
  "home.rent": "Louer",
  "home.sell": "Vendre",
  "home.findProperty": "Trouver mon bien",
  "home.viewRentals": "Voir les locations",
  "home.estimate": "Estimer mon bien",
  "home.featured": "Sélection de la semaine",
  "home.exceptional": "Biens d'exception",
  "home.allListings": "Toutes les annonces",
  "home.interactiveMap": "Carte interactive",
  "home.explore": "Explorez bien par bien",
  "home.searchUnavailable": "Recherche indisponible",
  "home.noProperty": "Aucun bien ne correspond",
  "home.resetFilter": "Réinitialiser le filtre rapide",
  "home.listingsSync":
    "La liste et la carte sont synchronisées : survolez une annonce pour la localiser, cliquez sur un repère pour ouvrir la fiche.",
  "home.noPropertyBody":
    "Élargissez votre zone de recherche ou enregistrez une alerte : nous vous prévenons dès qu'un bien correspond.",
  "home.seenListings": "Vous avez vu toutes les annonces de cette sélection.",
  "home.propertiesOnMap": "biens sur la carte",
  "home.chooseProfile": "Choisissez votre profil",
  "home.profileBody": "Un parcours simple, adapté à votre projet immobilier.",
  "home.client": "CLIENT",
  "home.promoter": "PROMOTEUR",
  "home.commissionnaire": "COMMISSIONNAIRE",
  "home.startSearch": "Commencer ma recherche",
  "home.presentProgram": "Présenter un programme",
  "home.becomePartner": "Devenir partenaire",
  "home.promoterBadge": "Demander le badge Promoteur",
  "home.promoterDescription":
    "Partagez les informations de votre société. Notre équipe vérifiera votre dossier avant validation.",
  "home.partnerDescription":
    "Présentez votre profil et votre réseau. Notre équipe vous contactera après étude de votre demande.",
  "home.requiredFields": "Veuillez renseigner tous les champs obligatoires.",
  "home.acceptPartnerTerms": "Veuillez accepter les conditions du partenariat.",
  "home.partnerRequestSent": "Votre demande de partenariat a bien été envoyée.",
  "home.promoterRequestSent": "Votre demande de badge Promoteur a bien été envoyée.",
  "home.requestFailed": "Impossible d'envoyer la demande.",
  "search.buy": "Acheter",
  "search.rent": "Louer",
  "search.new": "Neuf",
  "search.land": "Terrain",
  "search.all": "Tous les biens",
  "search.location": "Ville, quartier ou code postal",
  "search.type": "Type de bien",
  "search.filters": "Filtres",
  "search.advanced": "Filtres avancés",
  "search.budget": "Budget",
  "search.surface": "Surface",
  "search.bedrooms": "Chambres",
  "search.bathrooms": "Salles de bain",
  "search.amenities": "Équipements",
  "search.reset": "Réinitialiser",
  "search.results": "Voir les résultats",
  "search.submit": "Rechercher",
  "search.frequent": "Recherches fréquentes :",
  "search.apartment": "Appartement",
  "search.house": "Maison",
  "search.villa": "Villa",
  "search.studio": "Studio",
  "search.commercial": "Local commercial",
  "search.office": "Bureau",
  "search.other": "Autre",
  "search.parking": "Parking",
  "search.pool": "Piscine",
  "search.garden": "Jardin",
  "search.elevator": "Ascenseur",
  "search.furnished": "Meublé",
  "search.in": "à",
  "search.sent": "recherche envoyée",
  "service.buyBody":
    "Un conseiller dédié analyse votre budget, présélectionne les biens et organise vos visites groupées en une journée.",
  "service.rentBody":
    "Dossier locatif numérique, bail électronique et garantie loyers impayés. Vous emménagez en moins de deux semaines.",
  "service.sellBody":
    "Estimation gratuite sous 24 h, reportage photo professionnel et diffusion sur les cinq premiers portails du pays.",
  "service.callback": "un conseiller vous rappelle",
  "home.featuredDescription":
    "Trois coups de cœur choisis par nos conseillers, tous visités et vérifiés sur place.",
  "home.featuredError": "Impossible de charger les annonces depuis la base de données.",
  "listings.all": "Tous",
  "listings.sale": "Vente",
  "listings.rent": "Location",
  "listings.new": "Nouveautés",
  "listings.verified": "Vérifiés",
  "listings.map": "Carte interactive",
  "listings.explore": "Explorez bien par bien",
  "listings.searchError": "Recherche indisponible",
  "listings.loadError": "Impossible de charger les annonces. Réessayez dans quelques instants.",
  "listings.seen": "Vous avez vu toutes les annonces de cette sélection.",
  "listings.loadingMore": "Chargement des annonces suivantes…",
  "newsletter.title": "Ne manquez plus jamais le bon bien",
  "newsletter.body":
    "Recevez chaque matin les nouvelles annonces correspondant à vos critères, avant leur diffusion publique.",
  "newsletter.email": "Adresse e-mail",
  "newsletter.submit": "Créer l'alerte",
  "newsletter.invalid": "Entrez une adresse e-mail valide.",
  "newsletter.created": "Alerte créée : vous recevrez les nouveaux biens chaque matin.",
  "newsletter.appTitle": "L'application mobile, partout avec vous",
  "newsletter.appBody":
    "Visites en réalité augmentée, notifications instantanées et messagerie directe avec les agences.",
  "newsletter.iosSoon": "Bientôt disponible sur iOS",
  "newsletter.androidSoon": "Bientôt disponible sur Android",
  "articles.eyebrow": "Le journal AgenceRose",
  "articles.title": "Des repères pour mieux habiter",
  "articles.body":
    "Conseils pratiques, tendances du marché et inspirations pour acheter, louer ou vendre en confiance.",
  "articles.all": "Tous les articles",
  "articles.unavailable": "Les articles sont momentanément indisponibles.",
  "articles.empty": "Les prochains articles arriveront bientôt.",
  "articles.read": "Lire",
  "properties.title": "Toutes les propriétés",
  "properties.body":
    "Trouvez le bien qui correspond à votre projet, puis contactez directement son agence.",
  "properties.results": "Résultats",
  "properties.loading": "Chargement…",
  "properties.available": "propriétés disponibles",
  "properties.loadError": "Impossible de charger les propriétés",
  "properties.retryBody": "Vérifiez la connexion au serveur puis réessayez.",
  "properties.empty": "Aucune propriété trouvée",
  "properties.emptyBody": "Modifiez vos critères de recherche.",
  "properties.retry": "Réessayer",
  "contact.title": "Contactez-nous",
  "contact.body":
    "Une question sur un bien, une visite ou un partenariat ? Notre équipe vous répond depuis notre agence à Gombe.",
  "contact.project": "Parlons de votre projet",
  "contact.findUs": "Retrouvez-nous ou écrivez-nous",
  "contact.instructions":
    "Choisissez le moyen qui vous convient. Pour une visite à l'agence, nous vous recommandons de nous appeler avant de vous déplacer.",
  "contact.office": "Notre agence",
  "contact.phone": "Téléphone",
  "contact.writeTeam": "Écrire à notre équipe",
  "contact.email": "E-mail",
  "contact.call": "Appeler maintenant",
  "property.forSale": "À vendre",
  "property.forRent": "À louer",
  "property.new": "Nouveau",
  "property.verified": "Vérifié",
  "property.bedroomsShort": "ch.",
  "property.bathroomsShort": "sdb",
  "property.viewDetails": "Voir le détail",
  "property.favoriteAdded": "Ajouté à vos favoris",
  "property.favoriteRemoved": "Retiré de vos favoris",
  "property.favoriteUpdated": "Favoris mis à jour",
  "property.openListing": "Ouvrir l'annonce",
  "property.newDevelopment": "Programme neuf",
  "property.commercial": "Commercial",
  "property.apartment": "Appartement",
  "property.house": "Maison",
  "property.villa": "Villa",
  "property.studio": "Studio",
  "property.land": "Terrain",
  "property.office": "Bureau",
  "property.commercialSpace": "Local commercial",
  "property.other": "Autre",
  "property.energyRating": "DPE",
  "property.description": "Description",
  "property.published": "Publié",
  "property.reference": "Réf.",
  "property.amenities": "Prestations",
  "property.location": "Localisation",
  "property.share": "Partager",
  "property.save": "Enregistrer",
  "property.message": "Message",
  "property.viewing": "Visite",
  "property.sendMessage": "Envoyer un message",
  "property.messageAssociated": "Votre message sera associé à l'annonce",
  "property.messageSent": "Message envoyé à l'agence",
  "property.copyLink": "Lien de l'annonce copié",
  "property.visitRequest": "Demander une visite",
  "property.visitDescription": "Choisissez le créneau souhaité pour l'annonce",
  "property.desiredDateTime": "Date et heure souhaitées",
  "property.additionalMessage": "Message complémentaire",
  "property.send": "Envoyer",
  "property.sendRequest": "Envoyer la demande",
  "property.visitRequested": "Demande de visite envoyée",
  "property.addFavorite": "Ajouter aux favoris",
  "property.removeFavorite": "Retirer des favoris",
  "property.previousPhoto": "Photo précédente",
  "property.nextPhoto": "Photo suivante",
  "property.photo": "Photo",
  "map.unavailable": "Mapbox n'est pas disponible dans ce navigateur.",
  "map.invalidToken": "Token Mapbox invalide. Configurez VITE_MAPBOX_TOKEN pour afficher la carte.",
  "map.loadFailed": "Mapbox n'a pas pu être chargé.",
  "map.availableProperties": "Carte des biens disponibles",
  "map.availablePropertiesKinshasa": "Carte des biens disponibles à Kinshasa",
  "map.closeDetails": "Fermer la fiche",
  "map.recenter": "Recentrer sur les résultats",
  "map.darkMode": "Passer la carte en mode sombre",
  "map.exitFullscreen": "Quitter le plein écran",
  "map.fullscreen": "Afficher en plein écran",
  "map.rooms": "pièces",
  "1. Informations du partenaire": "1. Informations du partenaire",
  "Ces coordonnées identifient la personne qui autorise la commercialisation.":
    "Ces coordonnées identifient la personne qui autorise la commercialisation.",
  "Nom complet": "Nom complet",
  "Agence / société": "Agence / société",
  "Téléphone / WhatsApp": "Téléphone / WhatsApp",
  Rôle: "Rôle",
  "Agent immobilier": "Agent immobilier",
  Commissionnaire: "Commissionnaire",
  Agence: "Agence",
  "Représentant du propriétaire": "Représentant du propriétaire",
  "2. Informations du bien": "2. Informations du bien",
  "Vérifiez les informations déjà saisies dans les étapes précédentes.":
    "Vérifiez les informations déjà saisies dans les étapes précédentes.",
  "Type et transaction": "Type et transaction",
  "Surface et chambres": "Surface et chambres",
  Prestations: "Prestations",
  "Aucune prestation renseignée": "Aucune prestation renseignée",
  "Transports à proximité": "Transports à proximité",
  "Écoles à proximité": "Écoles à proximité",
  "Commerces à proximité": "Commerces à proximité",
  "Espaces verts": "Espaces verts",
  "Prix et disponibilité": "Prix et disponibilité",
  "Surface non renseignée": "Surface non renseignée",
  "Prix non renseigné": "Prix non renseigné",
  "Disponibilité à confirmer": "Disponibilité à confirmer",
  "Description non renseignée": "Description non renseignée",
  "photo(s)": "photo(s)",
  "vidéo(s)": "vidéo(s)",
  "Nom de l’immeuble ou de la résidence": "Nom de l’immeuble ou de la résidence",
  "Pour modifier les autres informations du bien, retournez aux étapes précédentes.":
    "Pour modifier les autres informations du bien, retournez aux étapes précédentes.",
  "3. Canaux de commercialisation autorisés": "3. Canaux de commercialisation autorisés",
  "Cochez chaque canal sur lequel Agence Rose est autorisée à diffuser l'annonce.":
    "Cochez chaque canal sur lequel Agence Rose est autorisée à diffuser l'annonce.",
  "Site web Agence Rose": "Site web Agence Rose",
  "Instagram et réseaux sociaux": "Instagram et réseaux sociaux",
  "Publicité digitale": "Publicité digitale",
  "Portails immobiliers": "Portails immobiliers",
  "WhatsApp aux clients potentiels": "WhatsApp aux clients potentiels",
  "Propositions et brochures clients": "Propositions et brochures clients",
  "Visibilité publique du bien": "Visibilité publique du bien",
  "Agence Rose peut-elle afficher publiquement le nom de l’immeuble ?":
    "Agence Rose peut-elle afficher publiquement le nom de l’immeuble ?",
  "Visibilité de l’adresse": "Visibilité de l’adresse",
  "Adresse complète publiable": "Adresse complète publiable",
  "L'adresse complète et le repère précis peuvent être affichés.":
    "L'adresse complète et le repère précis peuvent être affichés.",
  "Quartier ou zone uniquement": "Quartier ou zone uniquement",
  "Le quartier peut être affiché, sans rue ni position précise.":
    "Le quartier peut être affiché, sans rue ni position précise.",
  "Adresse confidentielle": "Adresse confidentielle",
  "La commune, le quartier et l'adresse ne seront pas affichés.":
    "La commune, le quartier et l'adresse ne seront pas affichés.",
  "DÉCLARATION ET AUTORISATION": "DÉCLARATION ET AUTORISATION",
  "Cette déclaration est obligatoire pour envoyer le bien à Agence Rose.":
    "Cette déclaration est obligatoire pour envoyer le bien à Agence Rose.",
  "Que je suis autorisé(e) par le propriétaire du bien ou son représentant dûment habilité à proposer ce bien à la vente ou à la location.":
    "Que je suis autorisé(e) par le propriétaire du bien ou son représentant dûment habilité à proposer ce bien à la vente ou à la location.",
  "Que j’ai obtenu les autorisations nécessaires pour transmettre à Agence Rose les informations, photographies et/ou vidéos relatives au bien.":
    "Que j’ai obtenu les autorisations nécessaires pour transmettre à Agence Rose les informations, photographies et/ou vidéos relatives au bien.",
  "Que j’autorise Agence Rose à utiliser et diffuser ces éléments exclusivement dans le cadre de la commercialisation du bien, selon les canaux de diffusion que j’ai sélectionnés dans ce formulaire.":
    "Que j’autorise Agence Rose à utiliser et diffuser ces éléments exclusivement dans le cadre de la commercialisation du bien, selon les canaux de diffusion que j’ai sélectionnés dans ce formulaire.",
  "Que je dispose des droits ou autorisations nécessaires concernant les photographies, vidéos et autres contenus transmis et que leur utilisation par Agence Rose à des fins de commercialisation ne porte pas, à ma connaissance, atteinte aux droits d’un tiers.":
    "Que je dispose des droits ou autorisations nécessaires concernant les photographies, vidéos et autres contenus transmis et que leur utilisation par Agence Rose à des fins de commercialisation ne porte pas, à ma connaissance, atteinte aux droits d’un tiers.",
  "Que les informations communiquées concernant le bien sont, à ma connaissance, exactes et à jour.":
    "Que les informations communiquées concernant le bien sont, à ma connaissance, exactes et à jour.",
  "Je m’engage à informer Agence Rose sans délai si le bien n’est plus disponible, si les conditions de commercialisation changent ou si l’autorisation du propriétaire est retirée.":
    "Je m’engage à informer Agence Rose sans délai si le bien n’est plus disponible, si les conditions de commercialisation changent ou si l’autorisation du propriétaire est retirée.",
  "Je comprends qu’Agence Rose peut demander, si nécessaire, une confirmation ou un justificatif supplémentaire de mon autorisation à commercialiser le bien.":
    "Je comprends qu’Agence Rose peut demander, si nécessaire, une confirmation ou un justificatif supplémentaire de mon autorisation à commercialiser le bien.",
  "Je confirme l’exactitude de ces déclarations et autorise Agence Rose à commercialiser ce bien selon les choix ci-dessus.":
    "Je confirme l’exactitude de ces déclarations et autorise Agence Rose à commercialiser ce bien selon les choix ci-dessus.",
  "Vous devez cocher cette case avant de pouvoir envoyer votre annonce.":
    "Vous devez cocher cette case avant de pouvoir envoyer votre annonce.",
  "Votre accord sera enregistré avec la date et la version de la déclaration.":
    "Votre accord sera enregistré avec la date et la version de la déclaration.",
  "Indiquez le nom complet du partenaire.": "Indiquez le nom complet du partenaire.",
  "Indiquez un numéro de téléphone ou WhatsApp valide.":
    "Indiquez un numéro de téléphone ou WhatsApp valide.",
  "Indiquez une adresse e-mail valide.": "Indiquez une adresse e-mail valide.",
  "Choisissez au moins un canal de diffusion.": "Choisissez au moins un canal de diffusion.",
  "Acceptez la déclaration et l'autorisation pour continuer.":
    "Acceptez la déclaration et l'autorisation pour continuer.",
  "Photos JPEG, PNG ou WebP (10 Mo max) ; vidéos MP4, WebM ou MOV (50 Mo max).":
    "Photos JPEG, PNG ou WebP (10 Mo max) ; vidéos MP4, WebM ou MOV (50 Mo max).",
  "Choisir des photos ou vidéos": "Choisir des photos ou vidéos",
  "Certains fichiers ne sont pas pris en charge ou dépassent la taille maximale.":
    "Certains fichiers ne sont pas pris en charge ou dépassent la taille maximale.",
  "Vidéo du bien": "Vidéo du bien",
  Vidéo: "Vidéo",
  "la vidéo": "la vidéo",
  Retirer: "Retirer",
  Photo: "Photo",
  "Autorisation marketing": "Autorisation marketing",
  "Autorisation de commercialisation": "Autorisation de commercialisation",
  "Vérifiez les informations du bien, choisissez les canaux de diffusion et confirmez votre autorisation.":
    "Vérifiez les informations du bien, choisissez les canaux de diffusion et confirmez votre autorisation.",
  "Envoyer l’annonce": "Envoyer l’annonce",
  "fichier(s) ajouté(s)": "fichier(s) ajouté(s)",
  "photo(s) ajoutée(s)": "photo(s) ajoutée(s)",
  "E-mail": "E-mail",
  Autre: "Autre",
};

const en: Messages = {
  "nav.buy": "BUY",
  "nav.rent": "RENT",
  "nav.sell": "SELL",
  "nav.borrow": "FINANCE",
  "nav.whoAreYou": "WHO ARE YOU?",
  "nav.owner": "Owner",
  "nav.promoter": "Developer",
  "nav.houses": "Houses & villas",
  "nav.apartments": "Apartments",
  "nav.land": "Land",
  "nav.newPrograms": "New developments",
  "nav.buyGuide": "Buying guide",
  "nav.rentals": "Properties for rent",
  "nav.furnished": "Furnished",
  "nav.longTerm": "Long term",
  "nav.offices": "Offices & commercial",
  "nav.corporate": "Corporate rentals",
  "nav.rentGuide": "Rental guide",
  "nav.estimate": "Value my property",
  "nav.confide": "Entrust my property",
  "nav.deposit": "List a property",
  "nav.prepare": "Prepare my file",
  "nav.latestSales": "Our latest sales",
  "nav.finance": "Simulate financing",
  "nav.capacity": "Calculate my capacity",
  "nav.partners": "Financial partners",
  "nav.login": "Log in",
  "nav.register": "Sign up",
  "nav.createAccount": "Create an account",
  "nav.logout": "Log out",
  "nav.profile": "Profile",
  "nav.myListings": "My listings",
  "nav.favorites": "Favorites",
  "nav.reservations": "Bookings",
  "nav.messages": "Messages",
  "nav.settings": "Settings",
  "nav.administration": "Administration",
  "nav.crm": "CRM",
  "nav.agency": "Agency",
  "nav.depositShort": "List a property",
  "nav.notifications": "Notifications",
  "nav.recentActivity": "Recent activity",
  "nav.changeLanguage": "Change language",
  "nav.main": "Main navigation",
  "nav.mobile": "Mobile navigation",
  "nav.menu": "Menu",
  "nav.build": "Build",
  "nav.commercial": "Offices & commercial",
  "nav.move": "Move",
  "nav.myAccount": "My account",
  "footer.menu": "Menu",
  "footer.follow": "Follow us",
  "footer.contact": "Location & contact",
  "footer.home": "Home",
  "footer.properties": "Properties",
  "footer.about": "About us",
  "footer.team": "Our team",
  "footer.contactUs": "Contact us",
  "footer.list": "List a property",
  "footer.tagline":
    "Your real estate expert for selling and renting villas, apartments, land and profitable opportunities in the Democratic Republic of the Congo.",
  "common.language": "Language",
  "theme.enableLight": "Switch to light theme",
  "theme.enableDark": "Switch to dark theme",
  "theme.light": "Light theme",
  "theme.dark": "Dark theme",
  "common.french": "French",
  "common.english": "English",
  "common.cancel": "Cancel",
  "error.notFound": "Page not found",
  "error.notFoundBody": "The page you're looking for doesn't exist or has been moved.",
  "error.goHome": "Go home",
  "error.load": "This page didn't load",
  "error.loadBody": "Something went wrong. You can refresh the page or head back home.",
  "error.retry": "Try again",
  "toast.signedOut": "You are logged out",
  "home.heroBadge": "Real estate in the DRC, with confidence",
  "home.heroTitle": "Your future home starts here",
  "home.heroBody": "Start your next chapter in a place made for you",
  "home.discoverListings": "Discover listings",
  "home.services": "Our services",
  "home.servicesTitle": "From the first click to the keys",
  "home.servicesBody":
    "Three journeys designed for the Congolese market and delivered by local teams.",
  "home.buy": "Buy",
  "home.rent": "Rent",
  "home.sell": "Sell",
  "home.findProperty": "Find my property",
  "home.viewRentals": "View rentals",
  "home.estimate": "Value my property",
  "home.featured": "This week's selection",
  "home.exceptional": "Exceptional properties",
  "home.allListings": "All listings",
  "home.interactiveMap": "Interactive map",
  "home.explore": "Explore property by property",
  "home.searchUnavailable": "Search unavailable",
  "home.noProperty": "No property matches",
  "home.resetFilter": "Reset quick filter",
  "home.listingsSync":
    "The list and map are synchronized: hover a listing to locate it, or click a marker to open its details.",
  "home.noPropertyBody":
    "Expand your search area or set an alert: we will notify you as soon as a property matches.",
  "home.seenListings": "You have seen all listings in this selection.",
  "home.propertiesOnMap": "properties on the map",
  "home.chooseProfile": "Choose your profile",
  "home.profileBody": "A simple journey tailored to your real estate project.",
  "home.client": "CLIENT",
  "home.promoter": "DEVELOPER",
  "home.commissionnaire": "PARTNER BROKER",
  "home.startSearch": "Start my search",
  "home.presentProgram": "Present a development",
  "home.becomePartner": "Become a partner",
  "home.promoterBadge": "Request developer badge",
  "home.promoterDescription":
    "Share your company details. Our team will review your file before approval.",
  "home.partnerDescription":
    "Tell us about your profile and network. Our team will contact you after reviewing your request.",
  "home.requiredFields": "Please complete all required fields.",
  "home.acceptPartnerTerms": "Please accept the partnership terms.",
  "home.partnerRequestSent": "Your partnership request has been sent.",
  "home.promoterRequestSent": "Your developer badge request has been sent.",
  "home.requestFailed": "Unable to send the request.",
  "search.buy": "Buy",
  "search.rent": "Rent",
  "search.new": "New",
  "search.land": "Land",
  "search.all": "All properties",
  "search.location": "City, neighborhood or postal code",
  "search.type": "Property type",
  "search.filters": "Filters",
  "search.advanced": "Advanced filters",
  "search.budget": "Budget",
  "search.surface": "Area",
  "search.bedrooms": "Bedrooms",
  "search.bathrooms": "Bathrooms",
  "search.amenities": "Amenities",
  "search.reset": "Reset",
  "search.results": "View results",
  "search.submit": "Search",
  "search.frequent": "Frequent searches:",
  "search.apartment": "Apartment",
  "search.house": "House",
  "search.villa": "Villa",
  "search.studio": "Studio",
  "search.commercial": "Commercial space",
  "search.office": "Office",
  "search.other": "Other",
  "search.parking": "Parking",
  "search.pool": "Swimming pool",
  "search.garden": "Garden",
  "search.elevator": "Elevator",
  "search.furnished": "Furnished",
  "search.in": "in",
  "search.sent": "search submitted",
  "service.buyBody":
    "A dedicated advisor reviews your budget, shortlists properties and organizes your visits in one day.",
  "service.rentBody":
    "Digital rental file, electronic lease and rent default guarantee. Move in within two weeks.",
  "service.sellBody":
    "Free valuation within 24 hours, professional photography and distribution across the country's leading portals.",
  "service.callback": "an advisor will call you back",
  "home.featuredDescription":
    "Three favorites selected by our advisors, all visited and verified on site.",
  "home.featuredError": "Unable to load listings from the database.",
  "listings.all": "All",
  "listings.sale": "For sale",
  "listings.rent": "For rent",
  "listings.new": "New",
  "listings.verified": "Verified",
  "listings.map": "Interactive map",
  "listings.explore": "Explore property by property",
  "listings.searchError": "Search unavailable",
  "listings.loadError": "Unable to load listings. Please try again shortly.",
  "listings.seen": "You have seen all listings in this selection.",
  "listings.loadingMore": "Loading more listings…",
  "newsletter.title": "Never miss the right property",
  "newsletter.body":
    "Receive new listings matching your criteria every morning before they are publicly shared.",
  "newsletter.email": "Email address",
  "newsletter.submit": "Create alert",
  "newsletter.invalid": "Enter a valid email address.",
  "newsletter.created": "Alert created: you will receive new properties every morning.",
  "newsletter.appTitle": "The mobile app, wherever you go",
  "newsletter.appBody":
    "Augmented-reality visits, instant notifications and direct messaging with agencies.",
  "newsletter.iosSoon": "Coming soon on iOS",
  "newsletter.androidSoon": "Coming soon on Android",
  "articles.eyebrow": "The AgenceRose journal",
  "articles.title": "Practical guidance for better living",
  "articles.body":
    "Practical advice, market trends and inspiration to buy, rent or sell with confidence.",
  "articles.all": "All articles",
  "articles.unavailable": "Articles are temporarily unavailable.",
  "articles.empty": "New articles are coming soon.",
  "articles.read": "Read",
  "properties.title": "All properties",
  "properties.body": "Find the property that fits your project, then contact its agency directly.",
  "properties.results": "Results",
  "properties.loading": "Loading…",
  "properties.available": "properties available",
  "properties.loadError": "Unable to load properties",
  "properties.retryBody": "Check the server connection and try again.",
  "properties.empty": "No property found",
  "properties.emptyBody": "Adjust your search criteria.",
  "properties.retry": "Try again",
  "contact.title": "Contact us",
  "contact.body":
    "A question about a property, a viewing or a partnership? Our team will answer from our Gombe office.",
  "contact.project": "Let's talk about your project",
  "contact.findUs": "Find us or write to us",
  "contact.instructions":
    "Choose the method that suits you. For an office viewing, we recommend calling before you travel.",
  "contact.office": "Our office",
  "contact.phone": "Phone",
  "contact.writeTeam": "Write to our team",
  "contact.email": "Email",
  "contact.call": "Call now",
  "property.forSale": "For sale",
  "property.forRent": "For rent",
  "property.new": "New",
  "property.verified": "Verified",
  "property.bedroomsShort": "beds",
  "property.bathroomsShort": "baths",
  "property.viewDetails": "View details",
  "property.favoriteAdded": "Added to your favorites",
  "property.favoriteRemoved": "Removed from your favorites",
  "property.favoriteUpdated": "Favorites updated",
  "property.openListing": "Open listing",
  "property.newDevelopment": "New development",
  "property.commercial": "Commercial",
  "property.apartment": "Apartment",
  "property.house": "House",
  "property.villa": "Villa",
  "property.studio": "Studio",
  "property.land": "Land",
  "property.office": "Office",
  "property.commercialSpace": "Commercial space",
  "property.other": "Other",
  "property.energyRating": "EPC",
  "property.description": "Description",
  "property.published": "Published",
  "property.reference": "Ref.",
  "property.amenities": "Features",
  "property.location": "Location",
  "property.share": "Share",
  "property.save": "Save",
  "property.message": "Message",
  "property.viewing": "Viewing",
  "property.sendMessage": "Send a message",
  "property.messageAssociated": "Your message will be attached to listing",
  "property.messageSent": "Message sent to the agency",
  "property.copyLink": "Listing link copied",
  "property.visitRequest": "Request a viewing",
  "property.visitDescription": "Choose your preferred time slot for listing",
  "property.desiredDateTime": "Preferred date and time",
  "property.additionalMessage": "Additional message",
  "property.send": "Send",
  "property.sendRequest": "Send request",
  "property.visitRequested": "Viewing request sent",
  "property.addFavorite": "Add to favorites",
  "property.removeFavorite": "Remove from favorites",
  "property.previousPhoto": "Previous photo",
  "property.nextPhoto": "Next photo",
  "property.photo": "Photo",
  "map.unavailable": "Mapbox is not available in this browser.",
  "map.invalidToken": "Invalid Mapbox token. Configure VITE_MAPBOX_TOKEN to display the map.",
  "map.loadFailed": "Mapbox could not be loaded.",
  "map.availableProperties": "Available properties map",
  "map.availablePropertiesKinshasa": "Available properties map in Kinshasa",
  "map.closeDetails": "Close property details",
  "map.recenter": "Recenter on results",
  "map.darkMode": "Switch map to dark mode",
  "map.exitFullscreen": "Exit full screen",
  "map.fullscreen": "View full screen",
  "map.rooms": "rooms",
  "Étapes de création": "Creation steps",
  Étape: "Step",
  sur: "of",
  "Type de bien": "Property type",
  "Quel bien souhaitez-vous publier ?": "What property would you like to list?",
  "Choisissez le type de transaction puis la catégorie du bien.":
    "Choose the transaction type, then the property category.",
  Adresse: "Address",
  "Où se situe votre bien ?": "Where is your property located?",
  "L'adresse exacte reste privée, seul le quartier est affiché.":
    "The exact address remains private; only the neighborhood is displayed.",
  Caractéristiques: "Features",
  "Les caractéristiques du bien": "Property features",
  "Surface, pièces et équipements disponibles.": "Area, rooms and available amenities.",
  "Bilan énergétique": "Energy assessment",
  "Indiquez la classe énergie et les émissions de gaz à effet de serre.":
    "Enter the energy rating and greenhouse gas emissions.",
  Photos: "Photos",
  "Ajoutez des photos": "Add photos",
  "Les annonces avec 8 photos reçoivent 3× plus de contacts.":
    "Listings with 8 photos receive 3x more inquiries.",
  "Décrivez votre bien": "Describe your property",
  "Un titre accrocheur et une description détaillée font la différence.":
    "A compelling title and detailed description make a difference.",
  "Prix de vente": "Sale price",
  "Prix et conditions": "Price and terms",
  "Définissez le prix et les options de visite.": "Set the price and viewing options.",
  Contact: "Contact",
  "Vos coordonnées": "Your contact details",
  "Comment les acheteurs peuvent-ils vous joindre ?": "How can buyers contact you?",
  "Type de transaction": "Transaction type",
  "Vous vendez ou vous louez ce bien ?": "Are you selling or renting this property?",
  Vente: "Sale",
  "Mettre un bien en vente": "List a property for sale",
  Location: "Rental",
  "Louer un bien meublé ou vide": "Rent out a furnished or unfurnished property",
  "Sélectionnez la catégorie correspondante.": "Select the relevant category.",
  Immeuble: "Building",
  Pays: "Country",
  "République démocratique du Congo": "Democratic Republic of the Congo",
  "Province / État": "Province / State",
  Ville: "City",
  Commune: "Municipality",
  Quartier: "Neighborhood",
  Avenue: "Street",
  "L'adresse complète n'est jamais affichée publiquement.":
    "The full address is never displayed publicly.",
  "Position approximative": "Approximate position",
  "Cliquez sur la carte pour remplir l'adresse, ou saisissez l'adresse pour recentrer la carte.":
    "Click the map to fill in the address, or enter the address to recenter the map.",
  "Surface et distribution": "Area and layout",
  "Surface habitable": "Living area",
  "Année de construction": "Year built",
  Équipements: "Amenities",
  "Surface du terrain": "Land area",
  "Surface commerciale": "Commercial area",
  Sanitaires: "Restrooms",
  "Surface de bureaux": "Office area",
  "Surface totale": "Total area",
  "Surface du parking": "Parking area",
  Chauffage: "Heating",
  "Accès routier": "Road access",
  Eau: "Water",
  Électricité: "Electricity",
  Clôture: "Fence",
  Vitrine: "Storefront",
  Réserve: "Storage room",
  "Accès livraison": "Delivery access",
  Sécurité: "Security",
  "Fibre optique": "Fiber optic internet",
  "Salle de réunion": "Meeting room",
  "Groupe électrogène": "Generator",
  Couvert: "Covered",
  Sécurisé: "Secure",
  "Accès 24h/24": "24/7 access",
  Vidéosurveillance: "Video surveillance",
  "Classe énergie (DPE)": "Energy rating (EPC)",
  "Émissions de GES": "GHG emissions",
  "Galerie de l'annonce": "Listing gallery",
  "La première photo servira de visuel principal.":
    "The first photo will be used as the main image.",
  Documents: "Documents",
  "Envoi en cours...": "Uploading...",
  "Téléverser un document": "Upload a document",
  "Supprimer le document": "Delete document",
  "Ajoutez les photos du bien": "Add property photos",
  "JPEG, PNG ou WebP, 10 Mo maximum": "JPEG, PNG or WebP, 10 MB maximum",
  "Choisir des photos": "Choose photos",
  "Photo principale": "Main photo",
  "Retirer la photo": "Remove photo",
  "Titre de l'annonce": "Listing title",
  "80 caractères maximum, soyez précis.": "80 characters maximum; be specific.",
  Titre: "Title",
  "Description détaillée": "Detailed description",
  caractères: "characters",
  "Points forts": "Highlights",
  "Séparez les points forts par une virgule.": "Separate highlights with commas.",
  "Atouts du bien": "Property highlights",
  Environnement: "Surroundings",
  "Transports à proximité": "Nearby transport",
  "Bus, taxi, arrêt principal": "Bus, taxi, main stop",
  "Écoles à proximité": "Nearby schools",
  "Primaire et secondaire": "Primary and secondary",
  "Commerces à proximité": "Nearby shops",
  "Supermarché, pharmacie": "Supermarket, pharmacy",
  "Espaces verts": "Green spaces",
  "Parc à moins de 500 m": "Park within 500 m",
  "Charge mensuelle": "Monthly rent",
  "Indiquez le montant mensuel demandé pour ce bien.":
    "Enter the monthly amount requested for this property.",
  "Un prix cohérent multiplie les contacts.": "A realistic price generates more inquiries.",
  Prix: "Price",
  Conditions: "Terms",
  "Charge négociable": "Rent negotiable",
  "Prix négociable": "Price negotiable",
  "Ouvert aux propositions": "Open to offers",
  "Visite virtuelle disponible": "Virtual tour available",
  "Visite 360° du bien": "360° property tour",
  "Disponible immédiatement": "Available immediately",
  "Sans délai de préavis": "No notice period",
  "Masquer la charge": "Hide rent",
  "Masquer le prix": "Hide price",
  "Montant communiqué sur demande": "Amount provided on request",
  "Moyen de contact préféré": "Preferred contact method",
  "Horaires de contact": "Contact hours",
  "Du lundi au vendredi": "Monday to Friday",
  Samedi: "Saturday",
  Retour: "Back",
  "Enregistrement...": "Saving...",
  "Enregistrer le brouillon": "Save draft",
  Terminer: "Finish",
  Continuer: "Continue",
  "Annonce automatiquement vérifiée": "Listing automatically verified",
  "Annonce envoyée pour vérification": "Listing sent for verification",
  "Votre agence partenaire est vérifiée : l'annonce a été publiée automatiquement.":
    "Your partner agency is verified: the listing was published automatically.",
  "L'annonce reste privée pendant le contrôle de l'équipe AgenceRose.":
    "The listing remains private while the AgenceRose team reviews it.",
  "Annonce publiée": "Listing published",
  "En attente de vérification": "Pending verification",
  Prévisualiser: "Preview",
  "Retour à l'accueil": "Back to home",
  "Reprendre un brouillon": "Resume a draft",
  "Déposer une annonce": "List a property",
  Réessayer: "Try again",
  "L'adresse complete n'est jamais affichee publiquement.":
    "The full address is never displayed publicly.",
  "Annee de construction": "Year built",
  Equipements: "Amenities",
  "Selectionnez la categorie correspondante.": "Select the relevant category.",
  "Classe energie (DPE)": "Energy rating (EPC)",
  "La premiere photo servira de visuel principal.":
    "The first photo will be used as the main image.",
  "Certains fichiers sont invalides ou depassent 20 Mo.": "Some files are invalid or exceed 20 MB.",
  "Televerser un document": "Upload a document",
  "Depuis combien de temps exercez-vous et sur quels types de biens ?":
    "How long have you worked in real estate and with which property types?",
  "Impossible de charger le brouillon": "Unable to load the draft",
  "Le brouillon existant doit etre charge avant l'enregistrement":
    "The existing draft must be loaded before saving",
  "Brouillon enregistre": "Draft saved",
  "Impossible d'enregistrer le brouillon": "Unable to save the draft",
  "Impossible d'envoyer les photos": "Unable to upload photos",
  "Impossible de supprimer la photo": "Unable to remove the photo",
  "Impossible d'envoyer les documents": "Unable to upload documents",
  "Impossible de supprimer le document": "Unable to delete the document",
  "Impossible d'envoyer l'annonce pour verification":
    "Unable to submit the listing for verification",
  "Brouillon restaure": "Draft restored",
  "Correction demandee :": "Correction requested:",
  "L'administrateur a demande des corrections sur cette annonce.":
    "The administrator requested corrections to this listing.",
  Reessayer: "Try again",
  "Correction demandée:": "Correction requested:",
  "L'administrateur a demandé des corrections sur cette annonce.":
    "The administrator requested corrections to this listing.",
  "photo(s) ajoutée(s)": "photo(s) added",
  "document(s) non envoyé(s)": "document(s) not uploaded",
  "ajouté(s)": "added",
  "document(s) ajouté(s)": "document(s) added",
  "Vous devez être connecté pour déposer une annonce.": "You must be logged in to list a property.",
  "Chargement de votre brouillon...": "Loading your draft...",
  "1. Informations du partenaire": "1. Realtor / partner information",
  "Ces coordonnées identifient la personne qui autorise la commercialisation.":
    "These details identify the person authorizing the marketing.",
  "Nom complet": "Full name",
  "Agence / société": "Agency / company name",
  "Téléphone / WhatsApp": "Phone / WhatsApp",
  Rôle: "Role",
  "Agent immobilier": "Realtor",
  Commissionnaire: "Commission agent",
  Agence: "Agency",
  "Représentant du propriétaire": "Owner representative",
  "2. Informations du bien": "2. Property information",
  "Vérifiez les informations déjà saisies dans les étapes précédentes.":
    "Review the property details already entered in the previous steps.",
  "Type et transaction": "Property type and transaction",
  "Surface et chambres": "Area and bedrooms",
  Prestations: "Amenities",
  "Aucune prestation renseignée": "No amenities provided",
  "Transports à proximité": "Nearby transport",
  "Écoles à proximité": "Nearby schools",
  "Commerces à proximité": "Nearby shops",
  "Espaces verts": "Green spaces",
  "Prix et disponibilité": "Price and availability",
  "Surface non renseignée": "Area not provided",
  "Prix non renseigné": "Price not provided",
  "Disponibilité à confirmer": "Availability to be confirmed",
  "Description non renseignée": "Description not provided",
  "photo(s)": "photo(s)",
  "vidéo(s)": "video(s)",
  "Nom de l’immeuble ou de la résidence": "Building / residence name",
  "Pour modifier les autres informations du bien, retournez aux étapes précédentes.":
    "To edit the other property details, return to the previous steps.",
  "3. Canaux de commercialisation autorisés": "3. Authorized marketing channels",
  "Cochez chaque canal sur lequel Agence Rose est autorisée à diffuser l'annonce.":
    "Select every channel on which Agence Rose may market the property.",
  "Site web Agence Rose": "Agence Rose website",
  "Instagram et réseaux sociaux": "Instagram / social media",
  "Publicité digitale": "Digital advertising",
  "Portails immobiliers": "Property portals",
  "WhatsApp aux clients potentiels": "WhatsApp to prospective clients",
  "Propositions et brochures clients": "Client proposals / brochures",
  "Visibilité publique du bien": "Public property visibility",
  "Agence Rose peut-elle afficher publiquement le nom de l’immeuble ?":
    "May Agence Rose display the building / residence name publicly?",
  "Visibilité de l’adresse": "Address visibility",
  "Adresse complète publiable": "Full address may be published",
  "L'adresse complète et le repère précis peuvent être affichés.":
    "The full address and precise location may be shown.",
  "Quartier ou zone uniquement": "Neighborhood / zone only",
  "Le quartier peut être affiché, sans rue ni position précise.":
    "The neighborhood may be shown, without the street or precise location.",
  "Adresse confidentielle": "Keep the address confidential",
  "La commune, le quartier et l'adresse ne seront pas affichés.":
    "The commune, neighborhood and address will not be displayed.",
  "DÉCLARATION ET AUTORISATION": "DECLARATION AND AUTHORIZATION",
  "Cette déclaration est obligatoire pour envoyer le bien à Agence Rose.":
    "This declaration is required before submitting the property to Agence Rose.",
  "Que je suis autorisé(e) par le propriétaire du bien ou son représentant dûment habilité à proposer ce bien à la vente ou à la location.":
    "I am authorized by the property owner or their duly authorized representative to offer this property for sale or rent.",
  "Que j’ai obtenu les autorisations nécessaires pour transmettre à Agence Rose les informations, photographies et/ou vidéos relatives au bien.":
    "I have obtained the necessary permissions to share the property's information, photographs and/or videos with Agence Rose.",
  "Que j’autorise Agence Rose à utiliser et diffuser ces éléments exclusivement dans le cadre de la commercialisation du bien, selon les canaux de diffusion que j’ai sélectionnés dans ce formulaire.":
    "I authorize Agence Rose to use and distribute these materials solely to market the property, through the channels selected in this form.",
  "Que je dispose des droits ou autorisations nécessaires concernant les photographies, vidéos et autres contenus transmis et que leur utilisation par Agence Rose à des fins de commercialisation ne porte pas, à ma connaissance, atteinte aux droits d’un tiers.":
    "I hold the necessary rights or permissions for the photographs, videos and other materials provided, and to my knowledge their use by Agence Rose for marketing does not infringe any third-party rights.",
  "Que les informations communiquées concernant le bien sont, à ma connaissance, exactes et à jour.":
    "To the best of my knowledge, the information provided about the property is accurate and up to date.",
  "Je m’engage à informer Agence Rose sans délai si le bien n’est plus disponible, si les conditions de commercialisation changent ou si l’autorisation du propriétaire est retirée.":
    "I will promptly inform Agence Rose if the property is no longer available, the marketing terms change, or the owner's authorization is withdrawn.",
  "Je comprends qu’Agence Rose peut demander, si nécessaire, une confirmation ou un justificatif supplémentaire de mon autorisation à commercialiser le bien.":
    "I understand that Agence Rose may request additional confirmation or proof of my authorization to market the property.",
  "Je confirme l’exactitude de ces déclarations et autorise Agence Rose à commercialiser ce bien selon les choix ci-dessus.":
    "I confirm these statements are accurate and authorize Agence Rose to market this property as selected above.",
  "Vous devez cocher cette case avant de pouvoir envoyer votre annonce.":
    "You must check this box before submitting your listing.",
  "Votre accord sera enregistré avec la date et la version de la déclaration.":
    "Your acceptance will be stored with the date and version of this declaration.",
  "Indiquez le nom complet du partenaire.": "Enter the partner's full name.",
  "Indiquez un numéro de téléphone ou WhatsApp valide.": "Enter a valid phone or WhatsApp number.",
  "Indiquez une adresse e-mail valide.": "Enter a valid email address.",
  "Choisissez au moins un canal de diffusion.": "Select at least one marketing channel.",
  "Acceptez la déclaration et l'autorisation pour continuer.":
    "Accept the declaration and authorization to continue.",
  "Photos JPEG, PNG ou WebP (10 Mo max) ; vidéos MP4, WebM ou MOV (50 Mo max).":
    "Photos: JPEG, PNG or WebP (10 MB max); videos: MP4, WebM or MOV (50 MB max).",
  "Choisir des photos ou vidéos": "Choose photos or videos",
  "Certains fichiers ne sont pas pris en charge ou dépassent la taille maximale.":
    "Some files are unsupported or exceed the maximum file size.",
  "Vidéo du bien": "Property video",
  Vidéo: "Video",
  "la vidéo": "the video",
  Retirer: "Remove",
  Photo: "Photo",
  "Autorisation marketing": "Marketing authorization",
  "Autorisation de commercialisation": "Marketing authorization",
  "Vérifiez les informations du bien, choisissez les canaux de diffusion et confirmez votre autorisation.":
    "Review the property details, choose the marketing channels, and confirm your authorization.",
  "Envoyer l’annonce": "Submit listing",
  "fichier(s) ajouté(s)": "file(s) added",
  "E-mail": "Email",
  Autre: "Other",
};

const dictionaries: Record<SiteLanguage, Messages> = { fr, en };

// These short UI phrases are also used by legacy/public routes that have not yet been
// converted to `t(...)`. The provider translates them at the DOM boundary so every route
// participates in the same language switch without touching user-generated content.
const staticTranslations: Record<string, string> = {
  "Type de prix": "Price type",
  "Prix fixe": "Fixed price",
  "Fourchette de prix": "Price range",
  "Prix minimum": "Minimum price",
  "Prix maximum": "Maximum price",
  "Masquer le prix sur le site": "Hide the price on the website",
  "Si cette case est cochée, aucun montant ne sera affiché aux visiteurs.": "When checked, no amount will be displayed to visitors.",
  "Indiquez un prix minimum et un prix maximum valides.": "Enter valid minimum and maximum prices.",
  "Le prix maximum doit être supérieur ou égal au prix minimum.": "The maximum price must be greater than or equal to the minimum price.",
  "Chargement des articles...": "Loading articles...",
  "Vérifiez la connexion au serveur puis rechargez la page.":
    "Check the server connection and reload the page.",
  "Les prochaines publications apparaîtront ici.": "Future publications will appear here.",
  "Conseils pratiques et étapes clés pour réussir votre achat immobilier.":
    "Practical advice and key steps for a successful property purchase.",
  "Conseils pratiques et bonnes pratiques pour trouver votre prochaine location.":
    "Practical advice and best practices for finding your next rental.",
  "Conseils pratiques, tendances du marché et inspirations pour acheter, louer ou vendre en toute confiance.":
    "Practical advice, market trends and inspiration to buy, rent or sell with confidence.",
  "Bien immobilier": "Other property",
  "chambre(s)": "room(s)",
  "salle(s) de bain": "bathroom(s)",
  "Construit en": "Built in",
  "Vue principale du bien": "Main property view",
  Vue: "View",
  "du bien": "of the property",
  "Aucune description renseignée.": "No description provided.",
  "Équipements et points forts": "Amenities and highlights",
  "Agence vérifiée": "Verified agency",
  "Contact de l'annonce": "Listing contact",
  document: "document",
  "Coordonnées de contact": "Contact details",
  "Ces trois coordonnées sont obligatoires pour envoyer votre annonce.":
    "These three contact details are required to submit your listing.",
  "Indiquez votre numéro de téléphone.": "Enter your phone number.",
  "Indiquez votre numéro WhatsApp.": "Enter your WhatsApp number.",
  "Indiquez votre adresse e-mail.": "Enter your email address.",
  "Redirection vers votre espace de publication...": "Redirecting to your publishing workspace...",
  "Mes favoris": "My favorites",
  "Chargement…": "Loading…",
  "Vous n'avez pas encore de favoris": "You do not have any favorites yet",
  "Ajoutez des biens à vos favoris pour les retrouver ici.":
    "Add properties to your favorites to find them here.",
  "Explorer les biens": "Explore properties",
  "Mes réservations": "My bookings",
  "À venir": "Upcoming",
  Passées: "Past",
  "Aucun rendez-vous dans cette section.": "No appointments in this section.",
  Annuler: "Cancel",
  Demandé: "Requested",
  Confirmé: "Confirmed",
  Refusé: "Declined",
  "À reprogrammer": "To reschedule",
  Annulé: "Cancelled",
  Terminé: "Completed",
  Messages: "Messages",
  "Aucun message pour l'instant": "No messages yet",
  Conversation: "Conversation",
  Retour: "Back",
  "Supprimer la conversation": "Delete conversation",
  "Supprimer cette conversation ?": "Delete this conversation?",
  "Cette action supprimera définitivement la conversation et tous ses messages pour les participants.":
    "This permanently deletes the conversation and all its messages for every participant.",
  Supprimer: "Delete",
  "Écrire un message…": "Write a message…",
  Envoyer: "Send",
  "Sélectionnez une conversation": "Select a conversation",
  Paramètres: "Settings",
  Sécurité: "Security",
  "Mot de passe actuel": "Current password",
  "Nouveau mot de passe": "New password",
  Confirmation: "Confirmation",
  "Mettre à jour": "Update",
  Notifications: "Notifications",
  Canaux: "Channels",
  "Types d’événement": "Event types",
  "Nouveau message": "New message",
  "Changement de statut d’une annonce": "Listing status change",
  "Rappel de rendez-vous": "Appointment reminder",
  Confidentialité: "Privacy",
  "Télécharger mes données": "Download my data",
  "Supprimer mon compte": "Delete my account",
  "Supprimer votre compte ?": "Delete your account?",
  "Cette action désactive définitivement votre compte et anonymise vos coordonnées.":
    "This permanently disables your account and anonymizes your contact details.",
  Confirmer: "Confirm",
  "Mon profil": "My profile",
  Prénom: "First name",
  Nom: "Last name",
  Téléphone: "Phone",
  "Langue préférée": "Preferred language",
  "Devise préférée": "Preferred currency",
  "bientôt disponible": "coming soon",
  "Communications marketing": "Marketing communications",
  "Recevoir les nouveautés et offres d’AgenceRose": "Receive AgenceRose news and offers",
  "Notifications WhatsApp": "WhatsApp notifications",
  "Être contacté par WhatsApp au sujet de mes demandes":
    "Be contacted by WhatsApp about my requests",
  Enregistrer: "Save",
  Changer: "Change",
  "Envoi...": "Uploading…",
  "Mes annonces": "My listings",
  "Espace propriétaire": "Owner area",
  "Suivez chaque étape de validation et répondez aux demandes de correction de l'équipe Agence Rose.":
    "Follow every validation step and respond to correction requests from the Agence Rose team.",
  "Déposer une annonce": "List a property",
  "Résumé des annonces": "Listing summary",
  Total: "Total",
  Publiées: "Published",
  "En validation": "Under review",
  "À corriger": "Needs correction",
  Terminées: "Completed",
  "Filtrer les annonces": "Filter listings",
  "Impossible de charger vos annonces.": "Unable to load your listings.",
  Réessayer: "Try again",
  "Annonce sans titre": "Untitled listing",
  "Localisation à compléter": "Location to be completed",
  "Mise à jour": "Updated",
  "Corriger l'annonce": "Correct listing",
  Continuer: "Continue",
  "Aucune annonce dans cette catégorie": "No listings in this category",
  "Vous n'avez pas encore d'annonce": "You do not have any listings yet",
  "Choisissez un autre filtre pour voir vos annonces.":
    "Choose another filter to see your listings.",
  "Créez votre première annonce et suivez sa validation depuis cette page.":
    "Create your first listing and follow its validation from this page.",
  "Aperçu privé": "Private preview",
  "Retour à l'accueil": "Back to home",
  "Aucune annonce sélectionnée": "No listing selected",
  "Impossible de charger l'annonce": "Unable to load the listing",
  "Chargement de l'annonce...": "Loading listing…",
  "Chargement de votre brouillon...": "Loading your draft…",
  "Vous devez être connecté pour déposer une annonce.": "You must be logged in to list a property.",
  "Invitation indisponible": "Invitation unavailable",
  "Invitation invalide": "Invalid invitation",
  "Compte créé": "Account created",
  "Rejoindre l'équipe Agence Rose": "Join the Agence Rose team",
  "Mot de passe": "Password",
  "Se connecter": "Log in",
  "Créer un compte": "Create an account",
  "Valable jusqu'au": "Valid until",
  "À propos": "About us",
  "Découvrir nos biens": "Discover our properties",
  "Parler à notre équipe": "Talk to our team",
  "Pourquoi nous ?": "Why us?",
  "Notre expertise": "Our expertise",
  "Notre équipe": "Our team",
  "Votre projet commence ici": "Your project starts here",
  "Nous contacter": "Contact us",
  "Immobilier en RDC": "Real estate in DRC",
  "Le guide pour acheter sereinement.": "A guide to buying with confidence.",
  "Le guide pour louer en confiance.": "A guide to renting with confidence.",
  "Des repères pour mieux habiter.": "Practical guidance for better living.",
  "Filtrer les guides": "Filter guides",
  "Les articles sont momentanément indisponibles.": "Articles are temporarily unavailable.",
  "Aucun article publié pour le moment.": "No articles published yet.",
  "Retour aux articles": "Back to articles",
  "Tous les articles": "All articles",
  "Article introuvable": "Article not found",
  "Cette publication n'est plus disponible.": "This publication is no longer available.",
  "Alerte créée : vous recevrez les nouveaux biens chaque matin.":
    "Alert created: you will receive new properties every morning.",
  "Bientôt disponible sur iOS": "Coming soon on iOS",
  "Bientôt disponible sur Android": "Coming soon on Android",
  "Immobilier en RDC": "Real estate in DRC",
  "Découvrir nos biens": "Discover our properties",
  "Parler à notre équipe": "Talk to our team",
  "Pourquoi nous ?": "Why us?",
  "L'immobilier, avec une vision claire du terrain.":
    "Real estate, with a clear view of the market.",
  "Un accompagnement adapté à chaque projet.": "Support tailored to every project.",
  "Les visages derrière Agence Rose.": "The people behind Agence Rose.",
  "Votre projet commence ici": "Your project starts here",
  "Parlons de votre prochain projet immobilier.": "Let's talk about your next real estate project.",
  "Nous contacter": "Contact us",
  "Votre expert immobilier pour acheter, vendre, louer et investir avec confiance en République démocratique du Congo.":
    "Your real estate expert for buying, selling, renting and investing with confidence in the Democratic Republic of the Congo.",
  "Agence Rose est votre expert immobilier pour la vente et la location de villas, appartements, terrains et opportunités rentables en RDC.":
    "Agence Rose is your real estate expert for selling and renting villas, apartments, land and profitable opportunities in the DRC.",
  "Notre équipe réunit connaissance du marché, disponibilité et sens du service. Nous prenons le temps de comprendre votre projet pour vous proposer des solutions adaptées, qu'il s'agisse de trouver un logement, vendre un bien ou préparer un investissement.":
    "Our team combines market knowledge, availability and a strong sense of service. We take the time to understand your project and offer tailored solutions, whether you are looking for a home, selling a property or preparing an investment.",
  "Une connaissance concrète du marché immobilier congolais et de ses réalités.":
    "A practical understanding of the Congolese real estate market and its realities.",
  "Des informations claires et un accompagnement attentif à chaque étape.":
    "Clear information and attentive support at every step.",
  "Nous construisons chaque collaboration autour de l'écoute et de vos priorités.":
    "We build every collaboration around listening and your priorities.",
  "Une équipe proche de vous, mobilisée pour donner à chaque projet immobilier l'attention qu'il mérite.":
    "A team close to you, committed to giving every real estate project the attention it deserves.",
  "Villas, appartements et biens professionnels sélectionnés selon votre projet.":
    "Villas, apartments and professional properties selected for your project.",
  "Des opportunités foncières étudiées avec une attention particulière portée à la localisation.":
    "Land opportunities assessed with particular attention to location.",
  "Une lecture claire du marché pour identifier des opportunités immobilières rentables en RDC.":
    "A clear view of the market to identify profitable real estate opportunities in the DRC.",
  "Un interlocuteur disponible de la recherche du bien jusqu'à la concrétisation du projet.":
    "A dedicated contact from property search through to project completion.",
  "Vendre avec AgenceRose": "Sell with AgenceRose",
  "Faisons estimer votre bien": "Let's value your property",
  "Donnez-nous les informations les plus précises possible. Notre équipe étudiera votre dossier et vous contactera avec une estimation argumentée.":
    "Give us the most accurate information possible. Our team will review your file and contact you with a detailed valuation.",
  "Type *": "Type *",
  "Projet *": "Project *",
  "État général *": "Overall condition *",
  Pièces: "Rooms",
  "Année de construction": "Year built",
  Occupation: "Occupancy",
  "Équipements et atouts": "Amenities and highlights",
  "Prix souhaité (optionnel)": "Desired price (optional)",
  Devise: "Currency",
  "En soumettant ce formulaire, vous acceptez qu'AgenceRose vous contacte au sujet de cette demande d'estimation.":
    "By submitting this form, you agree that AgenceRose may contact you about this valuation request.",
  "Soumettre ma demande": "Submit my request",
  "Demande bien reçue": "Request received",
  "Notre équipe va étudier votre bien et vous recontactera rapidement avec les prochaines étapes.":
    "Our team will review your property and get back to you shortly with the next steps.",
  "Cette invitation est invalide, expirée ou a déjà été utilisée.":
    "This invitation is invalid, expired or has already been used.",
  "Invitation d'équipe": "Team invitation",
  "L'agence vous invite à rejoindre son espace AgenceRose avec le rôle de":
    "The agency invites you to join its AgenceRose workspace as",
  "Accepter l'invitation": "Accept invitation",
  "Ce lien a expiré ou a déjà été utilisé.": "This link has expired or has already been used.",
  "Vous pouvez maintenant vous connecter.": "You can now log in.",
  "8 caractères, une majuscule et un chiffre minimum.":
    "At least 8 characters, one uppercase letter and one number.",
  "Créer mon compte": "Create my account",
  "Carte de l'agence AgenceRose à Gombe": "AgenceRose office map in Gombe",
  "Carte des biens disponibles": "Available properties map",
  "Fermer la fiche": "Close property details",
  "Ajouter aux favoris": "Add to favorites",
  "Retirer des favoris": "Remove from favorites",
  "Recentrer sur les résultats": "Recenter on results",
  "Passer la carte en mode sombre": "Switch map to dark mode",
  "Quitter le plein écran": "Exit full screen",
  "Afficher en plein écran": "View full screen",
  "Carte Mapbox de la localisation approximative": "Mapbox map of the approximate location",
  Partager: "Share",
  "Photo précédente": "Previous photo",
  "Photo suivante": "Next photo",
  "Bonjour, je souhaite obtenir plus d'informations sur cette annonce.":
    "Hello, I would like more information about this listing.",
  "Précisez vos disponibilités ou toute information utile.":
    "Tell us your availability or any useful information.",
  "Masquer le mot de passe": "Hide password",
  "Afficher le mot de passe": "Show password",
  "Code de vérification": "Verification code",
  "Liste de mes annonces": "My listings list",
  "AgenceRose · Kinshasa": "AgenceRose · Kinshasa",
  Description: "Description",
  Prestations: "Features",
  Localisation: "Location",
  "Envoyer un message": "Send a message",
  "Demander une visite": "Request a viewing",
  Garage: "Garage",
  Parking: "Parking",
  Jardin: "Garden",
  Piscine: "Swimming pool",
  Terrasse: "Terrace",
  Balcon: "Balcony",
  Cave: "Cellar",
  Ascenseur: "Elevator",
  Meublé: "Furnished",
  Climatisation: "Air conditioning",
  "Location longue durée": "Long-term rental",
  "Location courte durée": "Short-term rental",
  Excellent: "Excellent",
  "Bon état": "Good condition",
  "À rénover": "To renovate",
  "Occupé par le propriétaire": "Owner occupied",
  Loué: "Tenant occupied",
  Libre: "Vacant",
  "En construction": "Under construction",
};

const reverseStaticTranslations = new Map(
  Object.entries(staticTranslations).map(([frText, enText]) => [enText, frText]),
);
const normalizeStaticText = (value: string) => value.replace(/\s+/g, " ").trim();
const normalizedStaticTranslations = new Map(
  Object.entries(staticTranslations).map(([frText, enText]) => [
    normalizeStaticText(frText),
    enText,
  ]),
);
const normalizedReverseStaticTranslations = new Map(
  Object.entries(staticTranslations).map(([frText, enText]) => [
    normalizeStaticText(enText),
    frText,
  ]),
);
const originalText = new WeakMap<Text, string>();

function translateStaticDom(language: SiteLanguage) {
  if (typeof document === "undefined") return;
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  let node: Text | null;
  while ((node = walker.nextNode() as Text | null)) {
    const parent = node.parentElement;
    if (!parent || ["SCRIPT", "STYLE", "NOSCRIPT"].includes(parent.tagName)) continue;
    const current = node.nodeValue ?? "";
    const source = originalText.get(node) ?? current;
    if (!originalText.has(node)) {
      originalText.set(
        node,
        language === "fr"
          ? source
          : (reverseStaticTranslations.get(source) ??
            normalizedReverseStaticTranslations.get(normalizeStaticText(source)) ??
            source),
      );
    }
    const original = originalText.get(node) ?? source;
    const translatedValue =
      language === "en"
        ? (staticTranslations[original] ??
          normalizedStaticTranslations.get(normalizeStaticText(original)))
        : original;
    const leading = original.match(/^\s*/)?.[0] ?? "";
    const trailing = original.match(/\s*$/)?.[0] ?? "";
    const translated = translatedValue
      ? language === "fr"
        ? translatedValue
        : `${leading}${translatedValue.trim()}${trailing}`
      : undefined;
    if (translated && current !== translated) node.nodeValue = translated;
  }
}

const translatableAttributes = ["placeholder", "title", "aria-label", "alt"] as const;
const originalAttribute = new WeakMap<Element, Map<string, string>>();

function translateStaticAttributes(language: SiteLanguage) {
  if (typeof document === "undefined") return;
  const elements = document.body.querySelectorAll<HTMLElement>("*");
  for (const element of elements) {
    for (const attribute of translatableAttributes) {
      const current = element.getAttribute(attribute);
      if (!current) continue;
      let values = originalAttribute.get(element);
      if (!values) {
        values = new Map();
        originalAttribute.set(element, values);
      }
      const source = values.get(attribute) ?? reverseStaticTranslations.get(current) ?? current;
      if (!values.has(attribute)) values.set(attribute, source);
      let translated = language === "en" ? staticTranslations[source] : source;
      if (!translated && source.startsWith("Favoris (")) {
        translated = language === "en" ? source.replace("Favoris (", "Favorites (") : source;
      }
      if (translated && current !== translated) element.setAttribute(attribute, translated);
    }
  }
}

type I18nContextValue = {
  language: SiteLanguage;
  setLanguage: (language: SiteLanguage) => void;
  t: (key: string) => string;
};

const defaultI18n: I18nContextValue = {
  language: "fr",
  setLanguage: () => undefined,
  t: (key: string) => fr[key] ?? key,
};

const I18nContext = createContext<I18nContextValue>(defaultI18n);

export function I18nProvider({ children }: { children: ReactNode }) {
  // Start with the server-safe default, then hydrate the user's persisted choice on the client.
  const [language, setLanguageState] = useState<SiteLanguage>("fr");
  const languageRef = useRef<SiteLanguage>(language);
  languageRef.current = language;
  const setLanguage = (next: SiteLanguage) => {
    setLanguageState(next);
    setSiteLanguage(next);
  };

  useEffect(() => {
    setLanguageState(getSiteLanguage());
  }, []);

  useEffect(() => {
    document.documentElement.lang = language;
    translateStaticDom(language);
    translateStaticAttributes(language);
  }, [language]);

  useEffect(() => {
    if (typeof document === "undefined") return;
    const observer = new MutationObserver(() => {
      const currentLanguage = languageRef.current;
      translateStaticDom(currentLanguage);
      translateStaticAttributes(currentLanguage);
    });
    observer.observe(document.body, { childList: true, subtree: true, characterData: true });
    return () => observer.disconnect();
  }, []);

  const value = useMemo<I18nContextValue>(
    () => ({
      language,
      setLanguage,
      t: (key: string) =>
        dictionaries[language][key] ??
        dictionaries.fr[key] ??
        (language === "en" ? staticTranslations[key] : reverseStaticTranslations.get(key)) ??
        key,
    }),
    [language],
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

// The hook intentionally shares this context module with the provider.
// eslint-disable-next-line react-refresh/only-export-components
export function useI18n() {
  return useContext(I18nContext);
}
