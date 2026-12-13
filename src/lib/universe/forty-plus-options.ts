// src/lib/universe/forty-plus-options.ts
//
// Choix proposés dans le profil SferaLuna 40+ (libellés affichés + valeurs
// stockées). Partagé par le formulaire et la validation de l'API.

export type Option = { value: string; label: string };

export const INTENTIONS: Option[] = [
  { value: "serieuse", label: "Une relation sérieuse" },
  { value: "occasionnelle", label: "Une relation occasionnelle" },
  { value: "amitie", label: "De l’amitié" },
  { value: "non_exclusive", label: "Une relation non exclusive consentie" },
  { value: "polyamoureuse", label: "Une relation polyamoureuse" },
  { value: "decouverte", label: "Je découvre, sans objectif défini" },
];

export const GENDERS: Option[] = [
  { value: "femme", label: "Femme" },
  { value: "homme", label: "Homme" },
  { value: "non_binaire", label: "Personne non binaire" },
  { value: "autre", label: "Je me décris autrement" },
];

export const SEEKING: Option[] = [
  { value: "femmes", label: "Des femmes" },
  { value: "hommes", label: "Des hommes" },
  { value: "non_binaires", label: "Des personnes non binaires" },
];

export const ORIENTATIONS: Option[] = [
  { value: "heterosexuelle", label: "Hétérosexuelle" },
  { value: "gay", label: "Gay" },
  { value: "lesbienne", label: "Lesbienne" },
  { value: "bisexuelle", label: "Bisexuelle" },
  { value: "pansexuelle", label: "Pansexuelle" },
  { value: "queer", label: "Queer" },
  { value: "asexuelle", label: "Asexuelle" },
  { value: "autre", label: "Autre" },
];

export const SITUATIONS: Option[] = [
  { value: "celibataire", label: "Célibataire" },
  { value: "separee", label: "Séparé·e" },
  { value: "divorcee", label: "Divorcé·e" },
  { value: "veuve", label: "Veuf·ve" },
  { value: "relation_non_exclusive", label: "En relation non exclusive consentie" },
];

export const STRUCTURES: Option[] = [
  { value: "monogame", label: "Monogame" },
  { value: "non_exclusive", label: "Non exclusive" },
  { value: "polyamoureuse", label: "Polyamoureuse" },
  { value: "non_precise", label: "Je préfère ne pas préciser" },
];

export const ACTIVITES: Option[] = [
  { value: "voyages", label: "Voyages" },
  { value: "gastronomie", label: "Gastronomie" },
  { value: "culture", label: "Musées et expositions" },
  { value: "cinema", label: "Cinéma" },
  { value: "lecture", label: "Lecture" },
  { value: "musique", label: "Musique et concerts" },
  { value: "randonnee", label: "Randonnée et nature" },
  { value: "sport", label: "Sport" },
  { value: "bien_etre", label: "Bien-être" },
  { value: "danse", label: "Danse" },
  { value: "jardinage", label: "Jardinage" },
  { value: "benevolat", label: "Bénévolat" },
  { value: "cuisine", label: "Cuisine" },
  { value: "theatre", label: "Théâtre" },
];

export const SORTIES: Option[] = [
  { value: "cafe", label: "Un café en terrasse" },
  { value: "diner", label: "Un dîner" },
  { value: "balade", label: "Une balade" },
  { value: "expo", label: "Une exposition" },
  { value: "concert", label: "Un concert" },
  { value: "atelier", label: "Un atelier" },
  { value: "visio", label: "D’abord un appel vidéo" },
];

export const DISPONIBILITES: Option[] = [
  { value: "semaine_journee", label: "En semaine, en journée" },
  { value: "semaine_soir", label: "En semaine, le soir" },
  { value: "weekend", label: "Le week-end" },
  { value: "variable", label: "Selon les semaines" },
];

export const RYTHMES: Option[] = [
  { value: "quotidien", label: "Échanger chaque jour" },
  { value: "quelques_fois_semaine", label: "Quelques fois par semaine" },
  { value: "a_mon_rythme", label: "À mon rythme, sans pression" },
];

export const VALEURS: Option[] = [
  { value: "sincerite", label: "Sincérité" },
  { value: "respect", label: "Respect" },
  { value: "humour", label: "Humour" },
  { value: "curiosite", label: "Curiosité" },
  { value: "bienveillance", label: "Bienveillance" },
  { value: "liberte", label: "Liberté" },
  { value: "engagement", label: "Engagement" },
  { value: "famille", label: "Famille" },
  { value: "independance", label: "Indépendance" },
  { value: "spiritualite", label: "Spiritualité" },
];

export const CONTACT_POLICIES: Option[] = [
  { value: "compatibles", label: "Les personnes dont les intentions sont compatibles avec les miennes" },
  { value: "affinites_mutuelles", label: "Seulement après un intérêt réciproque" },
];

export const values = (list: Option[]) => list.map((o) => o.value) as [string, ...string[]];
export const labelOf = (list: Option[], value?: string | null) => list.find((o) => o.value === value)?.label ?? "";

/** Champs requis pour terminer l'inscription 40+ (partagé par l'API et le formulaire). */
export function missingForCompletion(p: {
  pseudonyme?: string | null;
  departement?: string | null;
  intentions?: string[] | null;
  seekingGenders?: string[] | null;
}) {
  const missing: string[] = [];
  if (!p.pseudonyme || p.pseudonyme.trim().length < 2) missing.push("pseudonyme");
  if (!p.departement) missing.push("departement");
  if (!p.intentions?.length) missing.push("intentions");
  if (!p.seekingGenders?.length) missing.push("seekingGenders");
  return missing;
}
