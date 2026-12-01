import type { DayContent } from '../../../domain/types';

export default {
  day: 1,
  kind: 'cancion',
  title: 'Tus canciones',
  subtitle: 'Las primeras canciones que nos dedicamos',
  payload: {
    tracks: [
      {
        id: 'amor-completo',
        title: 'Amor Completo',
        artist: 'Mon Laferte',
        album: 'Mon Laferte, Vol. 1',
        audio: { src: `${import.meta.env.BASE_URL}audio/amor-completo.mp3`, mimeType: 'audio/mpeg' },
        coverImage: { src: `${import.meta.env.BASE_URL}images/dia-01-portada.jpg`, alt: 'Carátula de Amor Completo, Mon Laferte' },
        photo: { src: `${import.meta.env.BASE_URL}images/dia-01-foto.jpeg`, alt: 'Maxi y Tristan' },
        photoCaption: 'Un pedacito de nosotros',
        message: 'Dale play acá mismo y después seguí bajando para leer tu carta.',
        letter: {
          paragraphs: [
            'Quería que el primer regalo de este calendario fuera una canción. Y no cualquiera: *Amor Completo* fue la primera que me dedicaste vos.',
            'Hay canciones que consiguen decir cosas que a veces no sabemos cómo explicar, y esta es una de ellas. Cada vez que suena me acuerdo de que pensaste en mí para elegirla, y eso para mí vale muchísimo. Me hace pensar en vos, en lo lindo que es tenerte en mi vida y en todo lo que significa compartir este pedacito de camino juntos.',
            'No quería empezar diciembre con cualquier cosa. Quería empezar recordándote que me gusta elegirte, que disfruto de nuestros momentos y que, incluso en los días más simples, hay algo de vos que hace que todo sea un poquito más especial.',
            'Así que poné play, pensá en nosotros y disfrutá de este primer regalito. Esta fue la primera canción que me dedicaste; la que sigue es la primera que te dediqué yo.',
          ],
          signature: 'Con mucho amor,\nMaxi.',
        },
      },
      {
        id: 'sos-todo-lo-que-esta-bien',
        title: 'Sos todo lo que está bien',
        artist: 'Silvestre y La Naranja',
        audio: { src: `${import.meta.env.BASE_URL}audio/sos-todo-lo-que-esta-bien.mp3`, mimeType: 'audio/mpeg' },
        coverImage: { src: `${import.meta.env.BASE_URL}images/sos%20todo%20lo%20que%20esta%20bien.webp`, alt: 'Carátula de Sos todo lo que está bien, Silvestre y La Naranja' },
        message: 'Y si todavía tenés ganas de más, esta también es para vos.',
        letter: {
          paragraphs: [
            'Este segundo regalito también es una canción, y es la primera que te dediqué yo a vos. Vos me diste a Mon; yo te devuelvo esta.',
            'Elegí *Sos todo lo que está bien* porque es increíble todo lo que me hacés sentir, y lo enamorado que estoy de vos. En medio de los días raros, de las corridas y los cansancios, siempre aparecés como ese lugar donde todo se acomoda un poquito.',
            'Con vos entendí que lo lindo no siempre es lo grande: a veces es un mensaje a la mañana, una risa a destiempo, quedarnos un ratito más. Gracias por ser, sin esfuerzo, lo mejor de mis días.',
            'Así que dale play, y si alguna vez dudás de algo, acordate de esto: para mí, vos sos todo lo que está bien.',
          ],
          signature: 'Con todo mi amor,\nMaxi.',
        },
      },
    ],
  },
} satisfies DayContent;
