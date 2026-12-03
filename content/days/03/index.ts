import type { DayContent } from '../../../domain/types';

export default {
  day: 3,
  kind: 'regalo',
  title: 'Noche de películas',
  subtitle: 'Un vale para el finde',
  payload: {
    description: 'Un regalito simple, de esos que siempre salen bien.',
    vouchers: [
      {
        title: 'Una noche de películas para el finde',
        text: 'Vos elegís la película y yo me encargo del resto: snacks, mantita y mimos.',
        images: [{ src: '/images/dia-03-nosotros.jpg', alt: 'Nosotros dos' }],
      },
    ],
    claimNote: 'Avisame con tiempo y armamos la noche para este finde.',
  },
} satisfies DayContent;
