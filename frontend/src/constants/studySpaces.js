export const categoryArt = {
  YEN_TINH: {
    image: 'photo-1445116572660-236099ec97a0',
    label: 'Library',
    icon: '▤',
  },
  CA_PHE: {
    image: 'photo-1495474472287-4d71bcdd2085',
    label: 'Cafe',
    icon: '☕',
  },
  THIEN_NHIEN: {
    image: 'photo-1441974231531-c6227db76b6e',
    label: 'Nature',
    icon: '♧',
  },
  TOI_GIAN: {
    image: 'photo-1497366754035-f200968a6e72',
    label: 'Window',
    icon: '▧',
  },
  LIBRARY: { image: 'photo-1507842217343-583bb7270b66', label: 'Library', icon: '▤' },
  STUDY: { image: 'photo-1497366754035-f200968a6e72', label: 'Study', icon: '✎' },
  CABIN: { image: 'photo-1448375240586-882707db888b', label: 'Cabin', icon: '⌂' },
  BEACH: { image: 'photo-1507525428034-b723cf961d3e', label: 'Beach', icon: '≈' },
  MOUNTAIN: { image: 'photo-1464822759023-fed622ff2c3b', label: 'Mountain', icon: '△' },
  SUNSET: { image: 'photo-1470252649378-9c29740c9fa8', label: 'Sunset', icon: '☼' },
  CITY: { image: 'photo-1519501025264-65ba15a82390', label: 'City', icon: '▥' },
  NIGHT: { image: 'photo-1519681393784-d120267933ba', label: 'Night', icon: '☾' },
  RAIN: { image: 'photo-1501339847302-ac426a4a7cbb', label: 'Rain', icon: '☂' },
  GARDEN: { image: 'photo-1497250681960-ef046c08a56e', label: 'Garden', icon: '♧' },
  WATERFALL: { image: 'photo-1432405972618-c60b0225b8f9', label: 'Waterfall', icon: '≋' },
  DESERT: { image: 'photo-1509316785289-025f5b846b35', label: 'Desert', icon: '◇' },
  HOME: { image: 'photo-1493663284031-b7e3aefcae8e', label: 'Home', icon: '⌂' },
  FIREPLACE: { image: 'photo-1480074568708-e7b720bb3f09', label: 'Fireplace', icon: '♨' },
};

export const navGroups = [
  [
    { id: 'spaces', label: 'Spaces', icon: '◉' },
    { id: 'sounds', label: 'Sounds', icon: '◖' },
    { id: 'calendar', label: 'Cal', icon: '▦' },
  ],
  [
    { id: 'timer', label: 'Timer', icon: '◴' },
    { id: 'tasks', label: 'Tasks', icon: '☷' },
    { id: 'notes', label: 'Notes', icon: '✎' },
    { id: 'media', label: 'Media', icon: '▷' },
    { id: 'more', label: 'More', icon: '•••' },
  ],
];

export function getSpaceArt(space) {
  return categoryArt[space?.category] ?? categoryArt.THIEN_NHIEN;
}

export function getSpacePhoto(space, width = 1000) {
  if (space?.imageUrl) return space.imageUrl;
  if (space) return '';

  const image = getSpaceArt(space).image;
  return `https://images.unsplash.com/${image}?auto=format&fit=crop&w=${width}&q=88`;
}

export function getApiData(response) {
  return response?.data?.data ?? response?.data ?? [];
}
