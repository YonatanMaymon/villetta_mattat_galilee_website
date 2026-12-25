import { GALLERY_HERO as HE_HERO, GALLERY_PHOTOS as HE_PHOTOS } from '../gallery'

export const GALLERY_HERO = {
  image: HE_HERO.image,
  title: 'Gallery',
  subtitle: 'A picture is worth a thousand words',
}

export const GALLERY_HEADING = {
  title: 'Come to the Villetta',
  subtitle: "A couples' retreat waiting to host you",
}

/** English descriptions of the same photos, by file. */
export const GALLERY_ALTS_EN: Record<string, string> = {
  '/assets/gallery-al6-4251.jpg': 'Living room with glass walls and a sunset view over the Western Galilee',
  '/assets/gallery-al6-4239.jpg': 'Living room under a wooden ceiling, with a large sofa and a hanging rattan chair',
  '/assets/gallery-al6-4206.jpg': 'The Villetta from outside: wooden porch, stone path and lavender',
  '/assets/gallery-al6-4197.jpg': 'Stone path between trees, stone walls and flowers',
  '/assets/gallery-al6-4202.jpg': 'The path to the Villetta through the woodland trees at dusk',
  '/assets/gallery-al6-4233.jpg': 'Wooden balcony with a table, chairs and wine facing the sunset over the Galilee',
  '/assets/gallery-al6-4170.jpg': "A woman standing by the living room's glass wall",
  '/assets/gallery-al6-4134.jpg': 'A woman drinking white wine on the balcony, facing the view',
  '/assets/gallery-al6-4122.jpg': 'A bottle of our own wine beside a glass',
  '/assets/gallery-al6-4123.jpg': 'A white ceramic planter and green leaves on a wooden shelf',
  '/assets/gallery-al6-4126.jpg': 'Table for two on the balcony, with white wine and two glasses, facing the view',
  '/assets/gallery-al6-4127.jpg': 'A smiling woman with a glass of white wine at the balcony table',
  '/assets/gallery-al6-4180.jpg': 'The dry sauna in the garden, between a stone wall and greenery',
  '/assets/gallery-al6-4190.jpg': 'A woman resting on a wooden bench in the sauna',
  '/assets/gallery-al6-4178.jpg': 'Inside the sauna: wooden benches and a wooden bucket',
  '/assets/gallery-al6-4107.jpg': 'A white bed beside a window open to the trees',
  '/assets/gallery-al6-4096.jpg': 'The sofa corner, with cushions, a throw and the view through the glass',
  '/assets/gallery-al6-4066.jpg': 'A hanging rattan chair in the living room, with the deck and the view beyond the glass',
  '/assets/gallery-al6-4052.jpg': 'Dining corner: round table, cane chairs and a view of the trees',
  '/assets/gallery-al6-4049.jpg': 'Cushions and a pink throw on the sofa',
  '/assets/gallery-al6-4079.jpg': 'The sofa along the glass wall, with the deck outside',
  '/assets/gallery-al6-4101.jpg': 'The bedroom: a double bed facing windows onto the trees',
  '/assets/gallery-al6-3970.jpg': 'Breakfast: bread, cheeses, olives, vegetables and an omelette',
  '/assets/gallery-al6-3949.jpg': 'Lavender in the garden by the porch',
  '/assets/gallery-al6-3945.jpg': 'Iron table and chairs in a garden seating corner among rocks and trees',
  '/assets/gallery-al6-3943.jpg': 'A scent diffuser and nuts in a glass jar',
  '/assets/gallery-al6-3939.jpg': 'A view through the door to the bed',
  '/assets/gallery-03.jpg': 'A wooden console with jars, a scent diffuser and books',
  '/assets/gallery-ginatyarak4.jpg': 'Picking eggplants in our vegetable garden',
  '/assets/gallery-ginatyarak7.jpg': 'A wicker basket of eggplants, tomatoes and basil from the garden',
  '/assets/gallery-ginatyarak8.jpg': 'Fresh cherry tomatoes from the garden in cupped hands',
  '/assets/gallery-mitbah12.jpg': 'Baking rolls for breakfast in the kitchen',
  '/assets/gallery-mitbah13.jpg': 'Fresh rolls coming out of the oven',
  '/assets/gallery-shulahan-1.jpg': 'The breakfast table set for two, with dips and pastries',
  '/assets/gallery-al6-3866.jpg': 'The dining corner facing glass walls and an open view',
  '/assets/gallery-villetapnim5.jpg': 'The bedroom with a white double bed and curtains',
  '/assets/gallery-04.jpg': 'The Villetta among the treetops on Mount Mattat',
  '/assets/gallery-shot12.jpg': 'A couple on the balcony looking out over the Galilee hills at sunset',
  '/assets/hero-jacuzzi.jpg': 'The jacuzzi on the deck facing the Galilee view',
  '/assets/gallery-10-breakfast.jpg': 'Breakfast for two laid out on a round table',
  '/assets/gallery-aruha.jpg': 'Breakfast: breads, figs, cheeses and dips',
  '/assets/menu-background.jpg': 'The Villetta lit up in the evening, with a stone path and trees',
  '/assets/gallery-al6-4241.jpg': 'The living room: a large sofa, a wooden table and the open kitchen behind',
}

export const GALLERY_PHOTOS = HE_PHOTOS.map((photo) => ({ ...photo, alt: GALLERY_ALTS_EN[photo.src] ?? photo.alt }))
