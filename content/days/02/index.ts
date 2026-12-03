import type { DayContent } from '../../../domain/types';

export default {
  day: 2,
  kind: 'regalo',
  title: 'Vales de la casa',
  subtitle: 'Cortesía del chef',
  payload: {
    description: 'Hoy el regalo es para la panza y para el corazón: dos vales para canjear cuando quieras, con música de chef de fondo.',
    sound: { src: '/audio/le-festin.mp3', mimeType: 'audio/mpeg' },
    soundLabel: 'Le Festin · Ratatouille',
    vouchers: [
      {
        title: 'Un almuerzo de ñoquis cocinado por mí',
        text: 'Ñoquis caseros, salsa y todo, preparados por mí. Vos solo tenés que venir con hambre.',
        images: [
          { src: '/images/dia-02-noquis-plato.jpg', alt: 'Plato de ñoquis con salsa' },
          { src: '/images/dia-02-noquis-probando.jpg', alt: 'Probando los ñoquis' },
        ],
      },
      {
        title: 'Una cena con tus suegros',
        text: 'Mesa grande, buena comida y la compañía de siempre. Una cena para disfrutar en familia.',
        images: [{ src: '/images/dia-02-cena-suegros.jpg', alt: 'Cena en familia' }],
      },
    ],
    claimNote: 'Los dos vales se canjean cuando vos elijas: solo avisame y lo organizo.',
  },
} satisfies DayContent;
