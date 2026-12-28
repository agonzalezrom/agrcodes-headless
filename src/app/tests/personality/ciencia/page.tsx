import type {Metadata} from 'next'
import Link from 'next/link'

import {TestNav} from '@/components/personality/test-nav'
import {Bar} from '@/components/personality/ui'
import {SiteFooter} from '@/components/site-footer'
import {TableOfContents} from '@/components/table-of-contents'
import {CHARACTERS} from '@/lib/personality/characters'
import {TRAITS, TYPES} from '@/lib/personality/copy'
import {characterShare, combinations, RELIABILITY, SAMPLE_SIZE, TYPE_SHARES} from '@/lib/personality/score'
import {TEST_PATH} from '@/lib/personality/share'
import {cn} from '@/lib/utils'

const title = 'En qué se basa el test de personalidad'
const description = 'Qué mide el test, de dónde salen los tipos y la rareza, y qué no puede decirte.'

export const metadata: Metadata = {
    title,
    description,
    alternates: {canonical: `${TEST_PATH}/ciencia`},
    openGraph: {type: 'article', locale: 'es_MX', siteName: 'agrcodes.com', url: `${TEST_PATH}/ciencia`, title, description},
    twitter: {card: 'summary_large_image', creator: '@agonzalezrom', title, description},
}

const HEADINGS = [
    {level: 2 as const, text: 'Los cinco rasgos', slug: 'rasgos'},
    {level: 2 as const, text: 'Los diez personajes', slug: 'personajes'},
    {level: 2 as const, text: '¿Existen los tipos?', slug: 'tipos'},
    {level: 2 as const, text: 'Qué tan rara es cada combinación', slug: 'rareza'},
    {level: 2 as const, text: 'Cómo está hecho', slug: 'metodo'},
    {level: 2 as const, text: 'Lo que no puede decirte', slug: 'limites'},
    {level: 2 as const, text: 'Fuentes', slug: 'fuentes'},
]

/** Kerber, Roth y Herzberg (2021), N = 22,820. */
const FIVE_TYPES = [
    {name: 'Subcontrolado', share: 24.6, about: 'Responsabilidad y apertura bajas.'},
    {name: 'Reservado', share: 22.5, about: 'Neuroticismo, extraversión y apertura bajo la media; responsabilidad sobre ella.'},
    {name: 'Vulnerable-resiliente', share: 21.2, about: 'Alto en los cinco rasgos, incluido el neuroticismo.'},
    {name: 'Sobrecontrolado', share: 17.3, about: 'Neuroticismo alto; extraversión y apertura bajas.'},
    {name: 'Resiliente', share: 14.4, about: 'Neuroticismo bajo y el resto alto.'},
]

const SOURCES = [
    {text: 'Johnson, J. A. (2014). Measuring thirty facets of the Five Factor Model with a 120-item public domain inventory.', href: 'https://doi.org/10.1016/j.jrp.2014.05.003'},
    {text: 'Johnson, J. A. Datos abiertos del IPIP-NEO.', href: 'https://osf.io/tbmh5/'},
    {text: 'Gerlach, M. et al. (2018). A robust data-driven approach identifies four personality types across four large data sets.', href: 'https://doi.org/10.1038/s41562-018-0419-z'},
    {text: 'Gerlach, M., Revelle, W. y Amaral, L. (2019). Respuesta a Freudenstein et al.', href: 'https://doi.org/10.1038/s41562-019-0722-3'},
    {text: 'Katahira, K. et al. (2020). Crítica: una distribución sesgada puede producir tipos falsos.', href: 'https://doi.org/10.3389/fdata.2020.00008'},
    {text: 'Kerber, A., Roth, M. y Herzberg, P. Y. (2021). Personality types revisited.', href: 'https://doi.org/10.1371/journal.pone.0244849'},
    {text: 'Haslam, N. et al. (2020). Dimensions over categories: a meta-analysis of taxometric research.', href: 'https://doi.org/10.1017/S003329172000183X'},
    {text: 'Kajonius, P. J. y Johnson, J. A. (2019). Assessing the structure of the Five Factor Model (IPIP-NEO-120).', href: 'https://doi.org/10.5964/ejop.v15i2.1671'},
    {text: 'Simms, L. J. et al. (2019). Does the number of response options matter? Psychological Assessment.', href: 'https://researchconnect.buffalo.edu/en/publications/does-the-number-of-response-options-matter-psychometric-perspecti/'},
    {text: 'Huang, J. L. et al. (2012). Detecting and deterring insufficient effort responding to surveys.', href: 'https://doi.org/10.1007/s10869-011-9231-8'},
    {text: 'Pittenger, D. J. (2005). Cautionary comments regarding the Myers-Briggs Type Indicator. Cifras tomadas de fuentes que lo citan.'},
]

const sample = SAMPLE_SIZE.toLocaleString('es-MX')

export default function SciencePage() {
    const combos = combinations()

    return (
        <div className="min-h-screen flex flex-col">
            <TestNav href={TEST_PATH} label="Test"/>
            <main className="flex-1 mx-auto w-full max-w-[1080px] px-6 py-12 md:py-16">
                <article className="xl:grid xl:grid-cols-[minmax(0,680px)_200px] xl:gap-x-12 xl:justify-center">
                    <div className="mx-auto xl:mx-0 w-full max-w-[680px]">
                        <header className="mb-12">
                            <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-muted-foreground mb-5">
                                Test de personalidad
                            </p>
                            <h1 className="text-3xl md:text-4xl lg:text-5xl font-semibold tracking-tight leading-[1.1]">{title}</h1>
                        </header>

                        <div className="prose">
                            <p>
                                El test usa el modelo de los Cinco Grandes, que describe a las personas con cinco escalas
                                continuas. Tu resultado se compara con {sample} adultos reales, no con porcentajes inventados.
                            </p>

                            <h2 id="rasgos">Los cinco rasgos</h2>
                            {TRAITS.map((trait) => (
                                <div key={trait.name}>
                                    <h3>{trait.name}</h3>
                                    <p>{trait.about}</p>
                                    <ul>
                                        <li><strong>Bajo, {trait.low.toLowerCase()}:</strong> {trait.lowText}</li>
                                        <li><strong>Alto, {trait.high.toLowerCase()}:</strong> {trait.highText}</li>
                                    </ul>
                                </div>
                            ))}

                            <h2 id="personajes">Los diez personajes</h2>
                            <p>
                                Son una forma de contar tu resultado, no un tipo científico. Te toca el personaje del rasgo
                                donde más te alejas de la mitad de la muestra, y el «con algo de» sale del segundo. Es más
                                estable que una etiqueta de cinco letras: al partir el test de 120 en dos mitades, 53 % de los
                                adultos conserva el mismo personaje, contra 39 % que conserva la misma combinación alto/bajo.
                            </p>
                            <p>
                                El famoso es una afinidad que elegimos por un episodio documentado de su vida. Nadie le aplicó
                                el test y todos murieron ya, porque asignarle personalidad a alguien vivo sería inventar. Las
                                frases son de los personajes, no citas de ellos.
                            </p>
                            <ul>
                                {CHARACTERS.map((character, i) => (
                                    <li key={character.slug}>
                                        <strong>{character.name}</strong> ({TRAITS[Math.floor(i / 2)].name.toLowerCase()} {i % 2 ? 'alto' : 'bajo'},{' '}
                                        {characterShare('full', i).toFixed(1)} %): {character.famous}. {character.because}
                                    </li>
                                ))}
                            </ul>

                            <h2 id="tipos">¿Existen los tipos?</h2>
                            <p>
                                A medias: son zonas densas, no cajones. En un metaanálisis de 317 hallazgos, los que apoyan
                                dimensiones superan cinco a uno a los que apoyan categorías (Haslam et al., 2020). Aun así,
                                hay perfiles que aparecen más de lo que dicta el azar.
                            </p>
                            <h3>Los cuatro tipos de Gerlach et al. (2018)</h3>
                            <p>
                                Salieron de más de 1.5 millones de cuestionarios. El porcentaje es la parte de los {sample} adultos
                                de referencia cuyo tipo más cercano es ese.
                            </p>
                            <ShareList
                                items={TYPES.map((type, i) => ({...type, share: Math.round(TYPE_SHARES[i])})).sort((a, b) => b.share - a.share)}
                            />
                            <p>
                                Cercano no es igual: solo 1 de cada 10 adultos cae a menos de una desviación estándar del
                                centro de algún tipo. Los propios autores coinciden en que estas tipologías no deben usarse en
                                contextos aplicados, y Katahira et al. (2020) mostraron que una distribución sesgada puede
                                producir tipos que no existen.
                            </p>
                            <h3>Los cinco tipos de Kerber et al. (2021)</h3>
                            <p>Muestra alemana de 22,820 personas. Amplía el modelo clásico resiliente, sobrecontrolado y subcontrolado.</p>
                            <ShareList items={FIVE_TYPES}/>
                            <h3>¿Y los 16 tipos como INFJ o INTJ?</h3>
                            <p>
                                Parten cada escala por la mitad y tratan a quien queda apenas a un lado como opuesto de quien
                                queda apenas al otro. Por eso el resultado cambia: Pittenger (2005) reúne estudios donde entre
                                39 % y 76 % de las personas obtiene otro tipo a las cinco semanas. Sus defensores responden que
                                las escalas sueltas sí son estables, y es cierto; lo frágil es la etiqueta de cuatro letras.
                            </p>

                            <h2 id="rareza">Qué tan rara es cada combinación</h2>
                            <p>
                                Si cortas los cinco rasgos por la mitad salen 32 combinaciones. Si fueran independientes, cada
                                una tendría 3.1 % de la gente. No lo son: la más común es al menos seis veces más frecuente que
                                la más rara.
                            </p>
                            <p>Una estrella llena es la mitad alta del rasgo; un punto, la mitad baja.</p>
                        </div>

                        <div className="mt-6 text-sm">
                            <div className="grid grid-cols-[repeat(5,2rem)_1fr_3.5rem] items-end gap-1 pb-2 text-xs text-muted-foreground">
                                {TRAITS.map((trait) => <span key={trait.name} className="text-center">{trait.short}</span>)}
                            </div>
                            {combos.map(({above, frequency}) => (
                                <div key={above.join()} className="grid grid-cols-[repeat(5,2rem)_1fr_3.5rem] items-center gap-1 h-7">
                                    {above.map((isAbove, i) => (
                                        <span key={i} className="grid place-items-center">
                                            <span className="sr-only">{TRAITS[i].name} {isAbove ? 'alto' : 'bajo'}</span>
                                            <svg viewBox="0 0 20 20" className="size-4" aria-hidden="true">
                                                <path
                                                    d={isAbove ? 'M10 0Q11.6 8.4 20 10Q11.6 11.6 10 20Q8.4 11.6 0 10Q8.4 8.4 10 0Z' : 'M10 7.5a2.5 2.5 0 1 0 0 5a2.5 2.5 0 1 0 0-5Z'}
                                                    className={cn(isAbove ? 'fill-foreground' : 'fill-muted-foreground')}
                                                />
                                            </svg>
                                        </span>
                                    ))}
                                    <span className="pl-3"><Bar value={(frequency / combos[0].frequency) * 100} track={false}/></span>
                                    <span className="text-right tabular-nums">{frequency.toFixed(1)} %</span>
                                </div>
                            ))}
                        </div>

                        <div className="prose mt-6">
                            <p>
                                Son frecuencias observadas en {sample} adultos con el test de 120 preguntas. Raro significa poco
                                frecuente en esa muestra, no mejor ni más profundo.
                            </p>

                            <h2 id="metodo">Cómo está hecho</h2>
                            <h3>Las preguntas</h3>
                            <p>
                                Son los 120 ítems del IPIP-NEO-120 (Johnson, 2014), de dominio público. La versión de 60 usa los
                                dos ítems de cada faceta que mejor predicen la escala larga de 300, combinando frases directas e
                                inversas para compensar la tendencia a decir que sí. En 320,128 personas, la estructura de cinco
                                factores del test largo se sostuvo con ajuste aceptable, no brillante (Kajonius y Johnson, 2019).
                            </p>
                            <h3>Seis opciones, ninguna neutral</h3>
                            <p>
                                Simms et al. (2019) compararon escalas de 2 a 11 opciones con 1,358 personas: con 5 o menos se
                                pierde precisión y arriba de 6 no se gana nada. Seis además elimina el centro. La evidencia de que
                                quitarlo mejore la validez por sí solo es mixta.
                            </p>
                            <h3>El puntaje</h3>
                            <p>
                                Se compara con {sample} adultos que contestaron cada ítem entre 2001 y 2011. Ellos usaron 5
                                opciones; aquí las 6 se convierten a esa escala. En una simulación, el desfase fue menor a 0.04
                                desviaciones estándar.
                            </p>
                            <h3>Qué tan consistente es</h3>
                            <p>
                                Alfa de Cronbach en la muestra de referencia. Arriba de 0.80 es buena; apertura con 60 preguntas
                                es la más débil.
                            </p>
                            <table>
                                <thead>
                                <tr><th>Rasgo</th><th>60 preguntas</th><th>120 preguntas</th></tr>
                                </thead>
                                <tbody>
                                {TRAITS.map((trait, i) => (
                                    <tr key={trait.name}>
                                        <td>{trait.name}</td>
                                        <td>{RELIABILITY.short[i].toFixed(2)}</td>
                                        <td>{RELIABILITY.full[i].toFixed(2)}</td>
                                    </tr>
                                ))}
                                </tbody>
                            </table>

                            <h2 id="limites">Lo que no puede decirte</h2>
                            <p>
                                <strong>No es la población de México.</strong> La referencia son voluntarios de internet que
                                contestaron en inglés: 68 % de Estados Unidos, edad mediana de 24 años y solo 257 de México. Tu
                                percentil es frente a ellos.
                            </p>
                            <p>
                                <strong>La traducción no está validada.</strong> Los ítems originales sí tienen respaldo; esta
                                versión en español mexicano se hizo para este test y no ha pasado por un estudio propio.
                            </p>
                            <p>
                                <strong>No diagnostica ni selecciona.</strong> Mide cómo te describes tú. No detecta trastornos y
                                no debe usarse para contratar, evaluar o descartar a nadie.
                            </p>
                            <p>
                                <strong>No guarda tus respuestas.</strong> Se quedan en tu navegador. Si compartes, el enlace lleva
                                tus cinco puntajes y el nombre que escribas. El correo solo hace falta para la caricatura con
                                IA: sirve para mandarte un código y no se guarda, salvo que te suscribas al blog.
                            </p>

                            <h2 id="fuentes">Fuentes</h2>
                            <ul>
                                {SOURCES.map(({text, href}) => (
                                    <li key={text}>
                                        {text}{' '}
                                        {href && <a href={href} target="_blank" rel="noopener noreferrer">Ver fuente</a>}
                                    </li>
                                ))}
                            </ul>
                        </div>

                        <Link
                            href={TEST_PATH}
                            className="mt-12 inline-flex items-center justify-center min-h-12 rounded-lg bg-foreground text-background px-6 font-medium hover:opacity-85 transition-opacity"
                        >
                            Hacer el test
                        </Link>
                    </div>
                    <aside className="hidden xl:block">
                        <div className="sticky top-24 mt-24">
                            <TableOfContents headings={HEADINGS}/>
                        </div>
                    </aside>
                </article>
            </main>
            <SiteFooter/>
        </div>
    )
}

function ShareList({items}: {items: {name: string; share: number; about: string}[]}) {
    return (
        <div className="space-y-4">
            {items.map(({name, share, about}) => (
                <div key={name}>
                    <div className="flex justify-between gap-4 text-base">
                        <strong>{name}</strong>
                        <span className="tabular-nums">{share} %</span>
                    </div>
                    <Bar value={share}/>
                    <span className="block mt-1.5 text-sm text-muted-foreground">{about}</span>
                </div>
            ))}
        </div>
    )
}
