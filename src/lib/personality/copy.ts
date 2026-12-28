/** Textos del test. Mismo orden de rasgos que `score.ts`: N, E, O, A, C. */
export interface TraitCopy {
  name: string
  short: string
  low: string
  high: string
  about: string
  lowText: string
  midText: string
  highText: string
  /** Frases para el flyer cuando este rasgo es el que más destaca. */
  lowPhrase: string
  highPhrase: string
}

export const TRAITS: TraitCopy[] = [
  {
    name: 'Neuroticismo',
    short: 'Neu',
    low: 'Estabilidad',
    high: 'Reactividad',
    about: 'Qué tan fácil y fuerte se activan la ansiedad, el enojo o la tristeza.',
    lowText: 'Te alteras poco y te recuperas rápido. El costo posible: subestimar riesgos o la angustia de otros.',
    midText: 'Te afecta lo que afectaría a casi cualquiera, sin vivir en alerta ni en calma permanente.',
    highText: 'Sientes el estrés antes y con más fuerza. Detectas amenazas pronto, pero te cuesta más soltarlas.',
    lowPhrase: 'El ruido llega; el centro no se mueve.',
    highPhrase: 'Siento la gravedad antes de ver el planeta.',
  },
  {
    name: 'Extraversión',
    short: 'Ext',
    low: 'Introversión',
    high: 'Sociabilidad',
    about: 'Cuánta energía, iniciativa social y emoción positiva buscas y muestras.',
    lowText: 'Prefieres pocos estímulos y grupos chicos. No es timidez: es menor necesidad de interacción.',
    midText: 'Disfrutas a la gente y también el silencio; manda la situación más que el rasgo.',
    highText: 'Buscas gente, acción y protagonismo. Contagias energía y puedes llenar espacios que otros querían usar.',
    lowPhrase: 'También hay mundos enteros en silencio.',
    highPhrase: 'Una estrella se entiende mejor en compañía.',
  },
  {
    name: 'Apertura',
    short: 'Ape',
    low: 'Lo concreto',
    high: 'Curiosidad',
    about: 'Interés por ideas, arte, novedad y formas distintas de ver las cosas.',
    lowText: 'Te inclinas por lo probado, práctico y conocido. Aportas pies en la tierra; el cambio te cuesta más.',
    midText: 'Aceptas lo nuevo cuando le ves sentido, sin buscarlo por sí mismo.',
    highText: 'Te atraen las ideas abstractas, la estética y el cambio. Generas opciones con facilidad y la rutina te pesa.',
    lowPhrase: 'Conozco mi órbita, y por eso llego.',
    highPhrase: 'Todo mapa me parece un borrador.',
  },
  {
    name: 'Amabilidad',
    short: 'Ama',
    low: 'Competencia',
    high: 'Cooperación',
    about: 'Tendencia a confiar, cooperar y cuidar frente a competir y desconfiar.',
    lowText: 'Defiendes tu postura y dudas de las intenciones ajenas. Útil al negociar; genera más fricción.',
    midText: 'Cooperas de entrada y pones límites si hace falta.',
    highText: 'Priorizas la armonía y el bienestar ajeno. Generas confianza y puede costarte decir que no.',
    lowPhrase: 'Prefiero una verdad incómoda a una órbita prestada.',
    highPhrase: 'Mi luz también sirve para que otros vean.',
  },
  {
    name: 'Responsabilidad',
    short: 'Res',
    low: 'Espontaneidad',
    high: 'Disciplina',
    about: 'Orden, autodisciplina, cumplimiento y planeación.',
    lowText: 'Improvisas y te adaptas sin plan. Los pendientes largos o aburridos se te escapan más.',
    midText: 'Cumples lo importante y dejas algo de margen al desorden.',
    highText: 'Planeas, cumples y terminas. El riesgo es la rigidez o exigirte de más.',
    lowPhrase: 'No todo viaje necesita plan de vuelo.',
    highPhrase: 'El universo es caos; mi agenda no.',
  },
]

export const FACETS = [
  'Ansiedad', 'Enojo', 'Ánimo bajo', 'Timidez social', 'Excesos', 'Fragilidad ante el estrés',
  'Cordialidad', 'Gusto por grupos', 'Asertividad', 'Nivel de actividad', 'Búsqueda de emoción', 'Alegría',
  'Imaginación', 'Interés artístico', 'Profundidad emocional', 'Gusto por lo nuevo', 'Curiosidad intelectual', 'Cuestionar lo establecido',
  'Confianza', 'Honestidad', 'Altruismo', 'Cooperación', 'Modestia', 'Compasión',
  'Autoeficacia', 'Orden', 'Sentido del deber', 'Ambición de logro', 'Autodisciplina', 'Cautela',
]

/** Tipos de Gerlach et al. (2018), en el orden de `TYPE_CENTERS`. */
export const TYPES = [
  {name: 'Promedio', about: 'Neuroticismo y extraversión algo altos, apertura baja.'},
  {name: 'Reservado', about: 'Estable, poco abierto a la novedad, ni muy extravertido ni muy retraído.'},
  {name: 'Egocéntrico', about: 'Extravertido, con apertura, amabilidad y responsabilidad por debajo de la media.'},
  {name: 'Modelo a seguir', about: 'Neuroticismo bajo y los otros cuatro rasgos altos. Más frecuente con la edad.'},
]

export const ANSWERS = [
  'Muy falso', 'Falso', 'Más falso que cierto', 'Más cierto que falso', 'Cierto', 'Muy cierto',
] as const

/** Escenas entre las que se elige la ilustración con IA. */
export const ART_SCENES = [
  {id: 'luna', name: 'Luna'},
  {id: 'oceano', name: 'Océano'},
  {id: 'ciudad', name: 'Ciudad'},
  {id: 'bosque', name: 'Bosque'},
  {id: 'nave', name: 'Nave'},
] as const
export type ArtScene = (typeof ART_SCENES)[number]['id']
export const ART_RECAPTCHA_ACTION = 'personality_art'

export const isArtScene = (value: string): value is ArtScene => ART_SCENES.some(({id}) => id === value)

/** Índice del rasgo más alejado de la mitad: el que mejor distingue a la persona. */
export function standoutTrait(percentiles: number[]): number {
  return percentiles.reduce((best, p, i) => (Math.abs(p - 50) > Math.abs(percentiles[best] - 50) ? i : best), 0)
}

export function standoutPhrase(percentiles: number[]): string {
  const i = standoutTrait(percentiles)
  return percentiles[i] > 50 ? TRAITS[i].highPhrase : TRAITS[i].lowPhrase
}

/** Un nivel por rasgo: b (bajo), m (medio) o a (alto). Es lo único del perfil que recibe la IA. */
export function traitLevels(percentiles: number[]): string {
  return percentiles.map((p) => (p <= 30 ? 'b' : p >= 70 ? 'a' : 'm')).join('')
}

/** 1 decimal como máximo, sin «.0». */
export function formatPercent(value: number): string {
  return `${Number(value.toFixed(1))} %`
}
