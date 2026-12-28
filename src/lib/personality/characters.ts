/**
 * Los diez personajes: uno por cada extremo de los cinco rasgos. A cada persona le toca el del rasgo
 * donde más se aleja de la mitad de la muestra.
 *
 * El famoso es una afinidad editorial basada en un episodio documentado de su vida; nadie le aplicó
 * el test. Todos murieron ya: a alguien vivo no le asignamos personalidad. La frase es del personaje,
 * nunca una cita de esa persona.
 */
export interface Character {
  /** Identificador en rutas; no cambiarlo sin redirigir. */
  slug: string
  name: string
  about: string
  phrase: string
  famous: string
  /** El episodio que justifica la afinidad. */
  because: string
  /** Cielo del flyer, de más oscuro a más claro, y color de acento. */
  palette: {sky: [string, string, string]; accent: string}
  /** Escena para la ilustración con IA, y el guiño que aporta cuando es el personaje secundario. */
  art: {scene: string; twist: string}
}

/** Mismo orden que los rasgos (N, E, O, A, C), primero el extremo bajo y luego el alto. */
export const CHARACTERS: Character[] = [
  {
    slug: 'piloto',
    name: 'Piloto',
    about: 'Mantienes la calma cuando todo tiembla.',
    phrase: 'El ruido llega; mi pulso no cambia.',
    famous: 'Neil Armstrong',
    because: 'En 1968 saltó de una nave de práctica segundos antes de que se estrellara. Esa misma tarde estaba de vuelta en su oficina.',
    palette: {sky: ['#13294b', '#1c3a66', '#2a5287'], accent: '#ffb03a'},
    art: {
      scene: 'a pilot with vintage goggles calmly flying a tiny patched-up airplane through a wild thunderstorm while sipping tea',
      twist: 'an unbothered, relaxed expression no matter what happens around',
    },
  },
  {
    slug: 'centinela',
    name: 'Centinela',
    about: 'Notas lo que puede salir mal antes que nadie.',
    phrase: 'Siento la tormenta antes que las nubes.',
    famous: 'Franz Kafka',
    because: 'Dudó tanto de su obra que pidió quemarla al morir. Su amigo Max Brod no le hizo caso y hoy es un clásico.',
    palette: {sky: ['#241b4d', '#33286b', '#47398c'], accent: '#ffd866'},
    art: {
      scene: 'a night watchperson on a tall wall holding a huge lantern, wide alert eyes, surrounded by a dozen umbrellas, pointing at one tiny cloud',
      twist: 'one hand always ready with an umbrella, eyes scanning the horizon',
    },
  },
  {
    slug: 'guardafaros',
    name: 'Guardafaros',
    about: 'Recargas en silencio y eliges bien tu compañía.',
    phrase: 'En mi silencio cabe un mundo entero.',
    famous: 'Emily Dickinson',
    because: 'Casi no salía de casa y publicó apenas unos cuantos poemas en vida. En su cuarto dejó cerca de 1,800.',
    palette: {sky: ['#0d3145', '#14455c', '#1f5f78'], accent: '#ff8f70'},
    art: {
      scene: 'a lighthouse keeper reading happily by the lamp of a cozy lighthouse on a lonely rock in a calm sea, a cat asleep nearby',
      twist: 'a quiet private corner with a warm reading lamp',
    },
  },
  {
    slug: 'alma-de-la-fiesta',
    name: 'Alma de la fiesta',
    about: 'Donde llegas, sube la energía.',
    phrase: 'Si hay música, ya somos amigos.',
    famous: 'Celia Cruz',
    because: 'Cantó durante más de medio siglo y su saludo, «¡Azúcar!», ponía de pie a cualquier sala.',
    palette: {sky: ['#4a1242', '#6b1d58', '#8f2c6d'], accent: '#ffd866'},
    art: {
      scene: 'a joyful host dancing with maracas in a street party full of paper lanterns, music notes and dancing neighbors',
      twist: 'a small cheerful crowd and floating music notes',
    },
  },
  {
    slug: 'pies-en-la-tierra',
    name: 'Pies en la tierra',
    about: 'Prefieres lo que ya funciona.',
    phrase: 'Lo que funciona no pasa de moda.',
    famous: 'Roald Amundsen',
    because: 'Llegó primero al Polo Sur con perros y pieles, métodos ya probados por los inuit, mientras Scott estrenaba trineos de motor.',
    palette: {sky: ['#3a2417', '#563621', '#77502f'], accent: '#9fe0cf'},
    art: {
      scene: 'a hiker with enormous well-worn boots, carefully repaired gear and a paper map, walking steadily along a mountain trail at night',
      twist: 'sturdy, simple, well-repaired tools',
    },
  },
  {
    slug: 'mente-inquieta',
    name: 'Mente inquieta',
    about: 'Quieres saber cómo funciona todo.',
    phrase: 'Una respuesta me dura dos preguntas.',
    famous: 'Sor Juana Inés de la Cruz',
    because: 'De niña le pidió a su mamá que la vistiera de hombre para poder entrar a la universidad.',
    palette: {sky: ['#1d1f5c', '#2b2f80', '#3e44a6'], accent: '#7fe0d4'},
    art: {
      scene: 'a curious scholar surrounded by floating open books, a telescope, gears and half-built gadgets, reaching for a star with tongs',
      twist: 'an odd invention or a floating open book',
    },
  },
  {
    slug: 'rebelde',
    name: 'Rebelde',
    about: 'Dices lo que piensas y no cedes por quedar bien.',
    phrase: 'Te digo la verdad aunque no me vuelvas a invitar.',
    famous: 'María Félix',
    because: 'Le dijo que no a Hollywood porque los papeles que le ofrecían le parecían estereotipos.',
    palette: {sky: ['#4a1020', '#6e1a2c', '#93293c'], accent: '#ffd866'},
    art: {
      scene: 'a rebel in a leather jacket standing on a wooden crate with a giant megaphone, one eyebrow raised, confident smirk',
      twist: 'a raised eyebrow and a defiant smirk',
    },
  },
  {
    slug: 'mano-amiga',
    name: 'Mano amiga',
    about: 'Cuidas a los demás y haces equipo.',
    phrase: 'Si cabe uno, cabemos todos.',
    famous: 'Audrey Hepburn',
    because: 'Dejó casi por completo el cine y dedicó sus últimos años a las misiones de UNICEF.',
    palette: {sky: ['#5a1f3a', '#7d2f4f', '#a34668'], accent: '#ffe0a3'},
    art: {
      scene: 'a kind neighbor sharing hot soup and blankets from a tiny food cart with a line of grateful little animals',
      twist: 'a small animal friend being taken care of',
    },
  },
  {
    slug: 'espiritu-libre',
    name: 'Espíritu libre',
    about: 'Improvisas y te adaptas sobre la marcha.',
    phrase: 'El plan es ver qué pasa.',
    famous: 'Mario Moreno «Cantinflas»',
    because: 'Hablaba con tanto enredo e improvisación que el diccionario de la RAE adoptó el verbo «cantinflear».',
    palette: {sky: ['#0f3a52', '#18566f', '#28768f'], accent: '#ffc24d'},
    art: {
      scene: 'a carefree traveler riding a giant kite over rooftops, mismatched socks, a map flying away in the wind',
      twist: 'mismatched socks and belongings blowing away in the wind',
    },
  },
  {
    slug: 'perfeccionista',
    name: 'Perfeccionista',
    about: 'Planeas, cumples y cuidas el detalle.',
    phrase: 'Si lo voy a hacer, lo hago bien.',
    famous: 'Marie Curie',
    because: 'Procesó toneladas de mineral durante años para obtener una décima de gramo de radio.',
    palette: {sky: ['#14352f', '#1e4c43', '#2c675a'], accent: '#ffd866'},
    art: {
      scene: 'a meticulous craftsperson in a spotless workshop placing the last tiny gear of a perfect machine with tweezers',
      twist: 'neatly aligned tools and a tidy outfit',
    },
  },
]

export interface CharacterMatch {
  primary: Character
  /** Segundo rasgo más marcado: el «con algo de…». */
  secondary: Character
  index: number
}

const poleOf = (trait: number, percentile: number) => trait * 2 + (percentile > 50 ? 1 : 0)

export function matchCharacter(percentiles: number[]): CharacterMatch {
  const order = percentiles.map((_, i) => i).sort((a, b) => Math.abs(percentiles[b] - 50) - Math.abs(percentiles[a] - 50))
  const index = poleOf(order[0], percentiles[order[0]])
  return {index, primary: CHARACTERS[index], secondary: CHARACTERS[poleOf(order[1], percentiles[order[1]])]}
}

export const findCharacter = (slug: string) => CHARACTERS.find((character) => character.slug === slug)

/** Principal y secundario nunca salen del mismo rasgo. */
export const canCombine = (a: Character, b: Character) =>
  Math.floor(CHARACTERS.indexOf(a) / 2) !== Math.floor(CHARACTERS.indexOf(b) / 2)
