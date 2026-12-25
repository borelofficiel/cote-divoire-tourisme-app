import { PhotoKey } from './photos';
import type { ExploreFilters } from '../components/ExplorePage';

/**
 * Bandeau des thématiques (document « Retour Rencontre avec CIV Tourisme »).
 * Thématique → Activité → Exemple d’offre commercialisable.
 * Les offres sont des exemples à construire avec les opérateurs, pas des offres déjà disponibles.
 */
export interface Theme {
  theme: string;
  activity: string;
  offer: string;
  img: PhotoKey;
  /** Où mène l'appui : une page dédiée ou l'explorateur filtré */
  target: { page: 'explore'; filters: ExploreFilters } | { page: 'events' | 'maquis' | 'destinations'; data?: unknown };
}

export const THEMES: Theme[] = [
  { theme: 'Nature & aventure', activity: 'Randonnée', offer: 'Randonnée guidée dans les montagnes de Man', img: 'dentMan', target: { page: 'explore', filters: { city: 'Man' } } },
  { theme: 'Plages & nautisme', activity: 'Kayak', offer: 'Excursion sur la lagune d’Assinie', img: 'assinieLagoon', target: { page: 'explore', filters: { city: 'Assinie' } } },
  { theme: 'Culture & patrimoine', activity: 'Visite historique', offer: 'Circuit guidé du quartier France de Grand-Bassam', img: 'bassamColonial', target: { page: 'explore', filters: { city: 'Grand-Bassam', category: 'Activités à découvrir' } } },
  { theme: 'Gastronomie', activity: 'Atelier culinaire', offer: 'Initiation à la préparation de l’attiéké', img: 'attiekeFish', target: { page: 'maquis' } },
  { theme: 'Écotourisme', activity: 'Observation animalière', offer: 'Excursion guidée dans un parc national', img: 'comoeBuck', target: { page: 'explore', filters: { category: 'Activités à découvrir', subCategory: 'Nature & parcs' } } },
  { theme: 'Événements', activity: 'Festival', offer: 'Séjour autour du FEMUA', img: 'folkDance', target: { page: 'events' } },
  { theme: 'Sports & loisirs', activity: 'Golf', offer: 'Journée d’initiation au golf', img: 'hotelGarden', target: { page: 'explore', filters: { city: 'Abidjan', category: 'Activités à découvrir' } } },
  { theme: 'Artisanat', activity: 'Tissage', offer: 'Découverte du métier de tisserand', img: 'weaverMan', target: { page: 'explore', filters: { city: 'Korhogo' } } },
  { theme: 'Bien-être', activity: 'Spa', offer: 'Week-end détente en couple', img: 'hotelIvoirePool', target: { page: 'explore', filters: { category: 'Hébergements' } } },
  { theme: 'Agrotourisme', activity: 'Découverte du cacao', offer: 'Visite d’une plantation de cacao', img: 'abengMarket', target: { page: 'explore', filters: { query: 'cacao' } } },
  { theme: 'Tourisme religieux', activity: 'Visite culturelle', offer: 'Visite guidée de la basilique de Yamoussoukro', img: 'basilique', target: { page: 'explore', filters: { city: 'Yamoussoukro' } } },
  { theme: 'Tourisme urbain', activity: 'City tour', offer: 'Découverte des quartiers d’Abidjan', img: 'plateauDay', target: { page: 'explore', filters: { city: 'Abidjan', category: 'Activités à découvrir' } } },
  { theme: 'Tourisme d’affaires', activity: 'Team building', offer: 'Séjour d’entreprise à Assinie', img: 'assinieBeach', target: { page: 'explore', filters: { city: 'Assinie', category: 'Hébergements' } } },
  { theme: 'Famille & éducation', activity: 'Sortie pédagogique', offer: 'Découverte de la biodiversité', img: 'banco', target: { page: 'explore', filters: { query: 'parc' } } },
];
