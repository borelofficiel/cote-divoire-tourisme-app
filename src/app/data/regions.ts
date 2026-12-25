import { CATALOG, CITIES, CatalogItem, CityInfo } from './catalog';

/**
 * Découpage administratif : 31 régions + 2 districts autonomes (Abidjan, Yamoussoukro) = 33.
 * Chaque région ouvre un mini-site alimenté par la même base de données (CATALOG),
 * filtrée sur les villes de la région.
 */
export interface Region {
  id: string;
  name: string;
  kind: 'district-autonome' | 'region';
  /** District de rattachement (pour les régions) */
  district: string;
  chefLieu: string;
  lat: number;
  lng: number;
}

const R = (name: string, district: string, chefLieu: string, lat: number, lng: number): Region => ({
  id: name.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-'),
  name,
  kind: 'region',
  district,
  chefLieu,
  lat,
  lng,
});

export const REGIONS: Region[] = [
  { id: 'abidjan', name: 'District autonome d’Abidjan', kind: 'district-autonome', district: 'Abidjan', chefLieu: 'Abidjan', lat: 5.36, lng: -4.008 },
  { id: 'yamoussoukro', name: 'District autonome de Yamoussoukro', kind: 'district-autonome', district: 'Yamoussoukro', chefLieu: 'Yamoussoukro', lat: 6.8276, lng: -5.2893 },
  // Bas-Sassandra
  R('Gbôklé', 'Bas-Sassandra', 'Sassandra', 4.95, -6.083),
  R('Nawa', 'Bas-Sassandra', 'Soubré', 5.785, -6.606),
  R('San-Pédro', 'Bas-Sassandra', 'San-Pédro', 4.7485, -6.636),
  // Comoé
  R('Indénié-Djuablin', 'Comoé', 'Abengourou', 6.73, -3.496),
  R('Sud-Comoé', 'Comoé', 'Aboisso', 5.467, -3.207),
  // Denguélé
  R('Folon', 'Denguélé', 'Minignan', 9.997, -7.836),
  R('Kabadougou', 'Denguélé', 'Odienné', 9.51, -7.565),
  // Gôh-Djiboua
  R('Gôh', 'Gôh-Djiboua', 'Gagnoa', 6.131, -5.951),
  R('Lôh-Djiboua', 'Gôh-Djiboua', 'Divo', 5.837, -5.357),
  // Lacs
  R('Bélier', 'Lacs', 'Toumodi', 6.557, -5.016),
  R('Iffou', 'Lacs', 'Daoukro', 7.059, -3.963),
  R('Moronou', 'Lacs', 'Bongouanou', 6.651, -4.204),
  R('N’Zi', 'Lacs', 'Dimbokro', 6.65, -4.705),
  // Lagunes
  R('Agnéby-Tiassa', 'Lagunes', 'Agboville', 5.928, -4.213),
  R('Grands-Ponts', 'Lagunes', 'Dabou', 5.32, -4.377),
  R('La Mé', 'Lagunes', 'Adzopé', 6.107, -3.86),
  // Montagnes
  R('Cavally', 'Montagnes', 'Guiglo', 6.543, -7.493),
  R('Guémon', 'Montagnes', 'Duékoué', 6.742, -7.349),
  R('Tonkpi', 'Montagnes', 'Man', 7.4125, -7.5547),
  // Sassandra-Marahoué
  R('Haut-Sassandra', 'Sassandra-Marahoué', 'Daloa', 6.877, -6.45),
  R('Marahoué', 'Sassandra-Marahoué', 'Bouaflé', 6.99, -5.744),
  // Savanes
  R('Bagoué', 'Savanes', 'Boundiali', 9.521, -6.487),
  R('Poro', 'Savanes', 'Korhogo', 9.458, -5.629),
  R('Tchologo', 'Savanes', 'Ferkessédougou', 9.593, -5.194),
  // Vallée du Bandama
  R('Gbêkê', 'Vallée du Bandama', 'Bouaké', 7.694, -5.03),
  R('Hambol', 'Vallée du Bandama', 'Katiola', 8.137, -5.1),
  // Woroba
  R('Béré', 'Woroba', 'Mankono', 8.059, -6.19),
  R('Bafing', 'Woroba', 'Touba', 8.283, -7.683),
  R('Worodougou', 'Woroba', 'Séguéla', 7.961, -6.673),
  // Zanzan
  R('Bounkani', 'Zanzan', 'Bouna', 9.27, -3.0),
  R('Gontougo', 'Zanzan', 'Bondoukou', 8.04, -2.8),
];

export const getRegion = (id: string) => REGIONS.find(r => r.id === id);

/** Région d'une ville du catalogue (le champ CityInfo.region porte le nom exact de la région). */
export const regionOfCity = (city: CityInfo | undefined) => (city ? REGIONS.find(r => r.name === city.region) : undefined);

export const citiesInRegion = (region: Region): CityInfo[] => CITIES.filter(c => c.region === region.name);

export const itemsInRegion = (region: Region): CatalogItem[] => {
  const names = new Set(citiesInRegion(region).map(c => c.name));
  return CATALOG.filter(i => names.has(i.city));
};

/** Photo de couverture : celle de la première ville référencée, sinon aucune (carte typographique). */
export const regionCover = (region: Region): string | null => citiesInRegion(region)[0]?.image ?? null;
