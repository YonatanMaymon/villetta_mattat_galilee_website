import { FAQ_HERO as HE_HERO, type FaqItem } from '../faq'

export const FAQ_HERO = {
  image: HE_HERO.image,
  title: 'Frequently Asked Questions',
  subtitle: '',
}

// A translation of the Hebrew answers (src/data/faq.ts), in the same order.
export const FAQ_ITEMS: FaqItem[] = [
  {
    id: 'one-night',
    question: 'Can we book a single night?',
    answer: [
      'Yes, there is no minimum stay. Two nights or more get a discount; see ',
      { text: 'our prices', href: '/price' },
      '.',
    ],
  },
  {
    id: 'included',
    question: "What's included in the stay?",
    answer: [
      'Breakfast from the farm, a bottle of wine from our vineyard, soft drinks and beers in the fridge, and use of ' +
        'the jacuzzi, the sauna and the gym.',
    ],
  },
  {
    id: 'kids-pets',
    question: 'Can we bring children, a baby or a dog?',
    answer: ['No. The Villetta hosts one couple only, with no children, babies or pets.'],
  },
  {
    id: 'size',
    question: 'How big is the Villetta?',
    answer: ['150 m² for one couple only, facing the Galilee view, so the whole place is yours.'],
  },
  {
    id: 'check-in',
    question: 'What are the check-in and check-out times?',
    answer: ["Check-in from 15:00, check-out by 11:00. If earlier or later is possible, we'll let you know."],
  },
  {
    id: 'breakfast',
    question: "What's in the breakfast?",
    answer: [
      'Sourdough bread or rolls, a pastry and homemade cookies, homemade jam, cheeses and labneh, juice from ' +
        'seasonal fruit or herbs, and spreads made from seasonal vegetables.',
    ],
  },
  {
    id: 'heating',
    question: 'Is there heating in winter?',
    answer: ['Yes. There is underfloor heating and air conditioning.'],
  },
  {
    id: 'sauna',
    question: 'How does the sauna work?',
    answer: ["The Finnish sauna runs by prior arrangement. Tell us when you'd like it, and we'll get it ready."],
  },
  {
    id: 'accessibility',
    question: 'Is the Villetta accessible?',
    answer: ['Yes, the house is wheelchair accessible.'],
  },
  {
    id: 'nearby',
    question: 'What is there to do nearby?',
    answer: [
      'Hurfeish is 5 to 10 minutes away, Safed about 20 minutes and the sea about 40 minutes. More ideas on our ',
      { text: "What's Nearby", href: '/the-area' },
      ' page.',
    ],
  },
  {
    id: 'cancellation',
    question: 'What is the cancellation policy?',
    answer: [
      'Cancelling up to 8 days before arrival is free, 4 to 7 days before costs 50%, and 3 days or less costs the ' +
        'full price. If other guests rebook the dates, the charge is cancelled. If the security situation prevents ' +
        'the stay, cancelling is free. Full details in our ',
      { text: 'terms', href: '/terms' },
      '.',
    ],
  },
  {
    id: 'directions',
    question: 'How do we get there?',
    answer: ['HaZeitim 16, Mattat. In Waze, search for "וילטה מתת גליל".'],
  },
]
