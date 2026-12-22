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

  const image = getSpaceArt(space).image;
  return `https://images.unsplash.com/${image}?auto=format&fit=crop&w=${width}&q=88`;
}

export function getApiData(response) {
  return response?.data?.data ?? response?.data ?? [];
}
