// Professionnels du voyage : guides, travel planners et agences.
// Profils d'exemple en cours de référencement (phase 1), reliés aux villes du catalogue.
import { PhotoKey } from './photos';

export type ProKind = 'guide' | 'planner' | 'agency';

export interface Pro {
  id: string;
  kind: ProKind;
  name: string;
  city: string;
  tagline: string;
  bio: string;
  years: number;
  rating: number;
  reviews: number;
  languages: string[];
  specialties: string[];
  /** Tarif indicatif en FCFA ; null = sur devis */
  price: number | null;
  cover: PhotoKey;
  phone: string;
  verified: boolean;
  /** Délai de réponse habituel */
  response: string;
  /** Voyageurs accompagnés / dossiers traités */
  trips: number;
}

type Row = [
  name: string, city: string, tagline: string, bio: string, years: number, rating: number, reviews: number,
  languages: string[], specialties: string[], price: number | null, cover: PhotoKey, phone: string,
  verified: boolean, response: string, trips: number,
];

const build = (kind: ProKind, rows: Row[]): Pro[] =>
  rows.map(([name, city, tagline, bio, years, rating, reviews, languages, specialties, price, cover, phone, verified, response, trips], i) => ({
    id: `${kind}-${i + 1}`, kind, name, city, tagline, bio, years, rating, reviews,
    languages, specialties, price, cover, phone, verified, response, trips,
  }));

export const GUIDES = build('guide', [
  ['Kouassi Jean', 'Man', 'Cascades, montagnes et culture Dan', 'Né au pied de la Dent de Man, Jean emmène ses voyageurs sur les sentiers des cascades, au pont de lianes et dans les villages où se danse le masque.', 8, 4.9, 214, ['Français', 'Anglais', 'Yacouba'], ['Randonnée', 'Cascades', 'Masques Dan'], 25000, 'dentMan', '+225 07 58 21 44 90', true, 'moins d’1 h', 640],
  ['Yao Marie', 'Abidjan', 'Abidjan côté lagune, maquis et nuits', 'Marie fait découvrir le Plateau, Treichville et Cocody comme une Abidjanaise : bateau-bus, marché, alloco du soir et maquis réputés.', 5, 4.8, 167, ['Français', 'Anglais'], ['City tour', 'Gastronomie', 'Vie nocturne'], 20000, 'lagoonBoat', '+225 01 42 78 36 11', true, 'moins d’1 h', 520],
  ['Koné Ibrahim', 'Yamoussoukro', 'Basilique, lacs sacrés et histoire', 'Historien de formation, Ibrahim raconte la capitale politique : la Basilique Notre-Dame-de-la-Paix, les crocodiles sacrés et l’architecture des années 70.', 12, 5.0, 308, ['Français', 'Anglais', 'Baoulé'], ['Histoire', 'Architecture', 'Patrimoine'], 22000, 'basilique', '+225 05 77 33 21 08', true, '2 h', 910],
  ['Adjoua Sylvie', 'Grand-Bassam', 'Patrimoine UNESCO et plages', 'Sylvie guide le quartier colonial classé UNESCO, le musée national du costume et les ateliers d’artisans, avant une fin de journée sur la plage.', 6, 4.8, 132, ['Français', 'Anglais', 'Espagnol'], ['Patrimoine', 'Musées', 'Artisanat'], 18000, 'bassamColonial', '+225 07 88 99 45 33', true, 'moins d’1 h', 410],
  ['Bamba Seydou', 'Bouaké', 'Marchés, artisanat et carnaval', 'Seydou connaît chaque allée du grand marché de Bouaké, les tisserands et les meilleurs garbas. Il organise aussi la visite pendant le carnaval.', 7, 4.7, 96, ['Français', 'Dioula'], ['Marchés', 'Artisanat', 'Festivals'], 15000, 'bouakeAvenue', '+225 01 55 44 22 91', false, '3 h', 280],
  ['Diallo Fatoumata', 'San-Pédro', 'Côte sauvage et écotourisme', 'Fatoumata relie San-Pédro aux plages de Monogaga et aux portes du parc de Taï, avec une attention particulière au tourisme responsable.', 9, 4.9, 188, ['Français', 'Anglais'], ['Écotourisme', 'Plages', 'Nature'], 25000, 'sanpedroBeach', '+225 07 22 11 66 88', true, '1 h', 530],
  ['Traoré Amadou', 'Abidjan', 'Art, musées et shopping malin', 'Amadou combine le Musée des civilisations, les galeries de Cocody et le marché de Treichville pour rapporter de beaux objets au juste prix.', 10, 4.8, 241, ['Français', 'Anglais', 'Dioula'], ['Art', 'Musées', 'Shopping'], 22000, 'museeIvory', '+225 05 99 33 77 44', true, 'moins d’1 h', 760],
  ['Ouattara Awa', 'Man', 'Trekking et villages de l’Ouest', 'Awa propose des treks d’une à trois journées entre montagnes, plantations de café et villages perchés, nuit chez l’habitant comprise.', 4, 4.7, 74, ['Français', 'Anglais'], ['Trekking', 'Villages', 'Nuit chez l’habitant'], 30000, 'cascade', '+225 01 66 88 99 22', false, '2 h', 190],
  ['Soro Klénan', 'Korhogo', 'Pays sénoufo, toiles et forgerons', 'Klénan ouvre les portes des villages de peintres sur toile de Fakaha, des forgerons de Koni et des potières de Katiola.', 11, 4.9, 156, ['Français', 'Sénoufo', 'Dioula'], ['Artisanat', 'Culture sénoufo', 'Villages'], 20000, 'toile', '+225 07 14 52 63 70', true, '2 h', 470],
  ['Gnaoré Patrice', 'Taï', 'Forêt primaire et chimpanzés', 'Pisteur certifié, Patrice accompagne les sorties dans le parc national de Taï, à la recherche des chimpanzés et des oiseaux de la forêt.', 14, 5.0, 122, ['Français', 'Anglais', 'Guéré'], ['Faune', 'Forêt', 'Photographie'], 35000, 'chimp', '+225 05 31 47 82 16', true, '4 h', 380],
  ['Kra Aya', 'Assinie', 'Lagune, îles et sports nautiques', 'Aya organise les balades en pirogue vers les îles Ehotilé, le paddle au lever du soleil et les déjeuners de poisson braisé les pieds dans l’eau.', 6, 4.8, 139, ['Français', 'Anglais'], ['Lagune', 'Sports nautiques', 'Îles'], 20000, 'assinieLagoon', '+225 07 46 21 90 35', true, 'moins d’1 h', 350],
  ['Ouattara Moussa', 'Kong', 'Mosquées soudanaises et route du Nord', 'Moussa raconte l’histoire de l’empire de Kong et guide entre les mosquées soudanaises, les marchés et les villages du Tchologo.', 9, 4.7, 58, ['Français', 'Dioula'], ['Histoire', 'Architecture', 'Patrimoine'], 18000, 'kong', '+225 01 73 28 64 50', false, '1 jour', 160],
  ['Koffi Ange', 'Bondoukou', 'La ville aux mille mosquées', 'Ange fait le tour de Bondoukou, de son musée, de la maison de Samory et des villages koulango de l’Est.', 5, 4.6, 41, ['Français', 'Koulango'], ['Patrimoine', 'Musées', 'Culture'], 15000, 'bondoukou', '+225 05 62 19 47 83', false, '1 jour', 110],
]);

export const PLANNERS = build('planner', [
  ['Aurore Voyages sur mesure', 'Abidjan', 'Séjours personnalisés de A à Z', 'Aurore conçoit votre voyage selon vos envies et votre budget : hébergements, chauffeurs, guides et tables, avec un carnet de route clair.', 6, 4.9, 182, ['Français', 'Anglais'], ['Sur mesure', 'Budget maîtrisé', 'Famille'], 50000, 'plateauDay', '+225 05 33 91 28 44', true, 'moins d’1 h', 420],
  ['Africa Trip Planner', 'Grand-Bassam', 'Voyages culturels et écotourisme', 'Une équipe qui imagine des circuits responsables entre patrimoine, artisans et nature, avec des partenaires locaux sélectionnés.', 10, 4.9, 264, ['Français', 'Anglais', 'Allemand'], ['Culture', 'Écotourisme', 'Petits groupes'], 75000, 'palaisNzima', '+225 27 21 30 55 60', true, '2 h', 690],
  ['CI Adventure Planning', 'Yamoussoukro', 'Aventure et grands espaces', 'Spécialiste des itinéraires nature : parc de la Comoé, montagnes de l’Ouest, forêt de Taï, avec logistique 4x4 et bivouacs.', 5, 4.7, 88, ['Français', 'Anglais'], ['Aventure', 'Nature', 'Safari'], 60000, 'comoeBuck', '+225 05 44 77 88 22', true, '3 h', 210],
  ['Sublime Trip Designer', 'Abidjan', 'Luxe, lune de miel et voyages d’affaires', 'Hôtels d’exception, villas à Assinie, transferts privés et réservations dans les meilleures adresses : chaque détail est pensé.', 8, 5.0, 205, ['Français', 'Anglais', 'Arabe'], ['Luxe', 'Lune de miel', 'Affaires'], 120000, 'hotelIvoirePool', '+225 01 88 99 33 55', true, 'moins d’1 h', 380],
  ['Discover Côte d’Ivoire', 'Man', 'Treks et cultures de l’Ouest', 'Des programmes de 3 à 10 jours dans l’Ouest montagneux, avec guides locaux, nuits en village et fêtes de masques.', 7, 4.8, 117, ['Français', 'Anglais'], ['Trekking', 'Masques', 'Villages'], 45000, 'danMaskDance', '+225 07 22 55 88 11', true, '2 h', 300],
  ['Ébène Voyages Planning', 'Bouaké', 'Le Centre et le Nord en un voyage', 'Ébène relie Bouaké, Korhogo et Kong en un itinéraire fluide, entre marchés, artisans et patrimoine soudanais.', 4, 4.6, 52, ['Français', 'Dioula'], ['Culture', 'Route du Nord', 'Artisanat'], 40000, 'toile', '+225 01 27 64 83 19', false, '4 h', 120],
  ['Lagune & Sable', 'Assinie', 'Week-ends balnéaires clés en main', 'Week-ends et séjours au bord de l’eau à Assinie, Jacqueville et Grand-Bassam : hébergement, transferts et activités nautiques.', 6, 4.8, 143, ['Français', 'Anglais'], ['Plage', 'Week-end', 'Groupes'], 35000, 'assinieBeach', '+225 07 81 36 52 94', true, '1 h', 460],
  ['Saveurs d’Ivoire Tours', 'Abidjan', 'Circuits gourmands et maquis', 'Des parcours culinaires d’Abidjan à Yamoussoukro : marchés, cours de cuisine, maquis référencés et rencontres avec les productrices d’attiéké.', 5, 4.9, 98, ['Français', 'Anglais'], ['Gastronomie', 'Maquis', 'Cours de cuisine'], 30000, 'ivorianDishes', '+225 05 18 72 46 31', true, 'moins d’1 h', 250],
]);

export const AGENCIES = build('agency', [
  ['Ivoire Voyages', 'Abidjan', 'Billets, circuits, hôtels et visas', 'Agence généraliste installée au Plateau : billetterie aérienne, réservations d’hôtels, circuits organisés et accompagnement pour les visas.', 15, 4.8, 512, ['Français', 'Anglais'], ['Billetterie', 'Circuits', 'Visa'], null, 'plateauCathedral', '+225 20 21 22 23 24', true, '1 h', 4200],
  ['Sublime Travel CI', 'Yamoussoukro', 'Voyages organisés et séjours tout inclus', 'Circuits au départ de Yamoussoukro vers tout le pays, transferts et séjours tout inclus pour particuliers et groupes.', 7, 4.6, 140, ['Français', 'Anglais'], ['Voyages organisés', 'Tout inclus', 'Transferts'], 85000, 'basilique', '+225 30 64 90 12 35', true, '3 h', 980],
  ['Afrique Découverte', 'Abidjan', 'Safari, écotourisme et groupes', 'Expéditions dans les parcs de la Comoé et de Taï, voyages scolaires et séminaires en pleine nature.', 12, 4.9, 377, ['Français', 'Anglais', 'Allemand'], ['Safari', 'Écotourisme', 'Groupes'], 150000, 'comoeMonkey', '+225 01 45 67 89 12', true, '2 h', 2600],
  ['Grand-Bassam Tours', 'Grand-Bassam', 'Patrimoine, plages et culture', 'Excursions à la journée depuis Abidjan, visites du quartier France et séjours en bord de mer.', 9, 4.8, 226, ['Français', 'Anglais'], ['Patrimoine', 'Excursions', 'Plages'], 25000, 'bassamColonial', '+225 27 88 99 33 44', true, '1 h', 1500],
  ['Lagunes Voyages', 'Abidjan', 'Croisières lagune et city tours', 'Balades en bateau sur la lagune Ébrié, city tours et organisation d’événements privés au bord de l’eau.', 8, 4.7, 189, ['Français', 'Anglais'], ['Croisières', 'City tours', 'Événements'], 30000, 'lagoonBoatYellow', '+225 05 22 33 44 55', true, '1 h', 1300],
  ['Man Évasion', 'Man', 'Montagnes et cascades de l’Ouest', 'Agence locale spécialiste du Tonkpi : circuits, guides, hébergements et transport depuis Abidjan.', 6, 4.9, 164, ['Français'], ['Montagne', 'Cascades', 'Circuits'], 70000, 'cascade', '+225 07 77 55 33 11', true, '2 h', 820],
  ['Nord Horizon', 'Korhogo', 'Pays sénoufo et route des artisans', 'Circuits culturels dans le Poro et le Tchologo : villages d’artisans, fêtes traditionnelles et mosquées soudanaises.', 10, 4.7, 98, ['Français', 'Dioula', 'Sénoufo'], ['Culture', 'Artisanat', 'Patrimoine'], 65000, 'kong', '+225 05 46 81 27 93', false, '4 h', 640],
  ['Côte Ouest Travel', 'San-Pédro', 'Balnéaire et forêt de Taï', 'Séjours entre San-Pédro, Grand-Béréby et Taï : plages, observation des chimpanzés et pêche en mer.', 9, 4.8, 152, ['Français', 'Anglais'], ['Balnéaire', 'Forêt', 'Pêche'], 90000, 'berebySea', '+225 07 39 64 18 52', true, '2 h', 910],
  ['Assinie Escapades', 'Assinie', 'Villas, îles et sports nautiques', 'Location de villas, sorties en bateau, jet-ski et soirées sur la plage, à une heure et demie d’Abidjan.', 5, 4.6, 87, ['Français', 'Anglais'], ['Villas', 'Nautique', 'Week-end'], 40000, 'jacqPalms', '+225 01 92 57 38 46', false, '1 h', 560],
  ['Est Découverte', 'Abengourou', 'Royaumes de l’Est et cacao', 'Visites de la cour royale de l’Indénié, des plantations de cacao et du marché d’Abengourou, extension possible vers Bondoukou.', 4, 4.5, 39, ['Français', 'Agni'], ['Royaumes', 'Cacao', 'Patrimoine'], 45000, 'abengMarket', '+225 05 84 26 71 39', false, '1 jour', 210],
]);

export const PROS: Record<ProKind, Pro[]> = { guide: GUIDES, planner: PLANNERS, agency: AGENCIES };

export const PRICE_UNIT: Record<ProKind, string> = { guide: 'jour', planner: 'voyage', agency: 'personne' };

export const initials = (name: string) =>
  name.replace(/[’']/g, ' ').split(/\s+/).filter(w => /^[A-ZÀ-Ý]/.test(w)).slice(0, 2).map(w => w[0]).join('');
