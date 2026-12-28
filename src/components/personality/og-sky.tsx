import {ImageResponse} from 'next/og'
import {TRAITS} from '@/lib/personality/copy'
import {seededRandom, starPath} from '@/lib/personality/sky'

export const OG_SIZE = {width: 1200, height: 630}

/** Tarjeta para enlaces: la misma constelación del resultado sobre el cielo de og-image.jpg. */
export function skyImage({percentiles, eyebrow, title, subtitle, footer, sky = ['#0b1020', '#16234a', '#1d2d5c'], accent = '#ffd866'}: {
    percentiles: number[]
    eyebrow: string
    title: string
    subtitle: string
    footer: string
    sky?: [string, string, string]
    accent?: string
}) {
    const random = seededRandom(percentiles.join())
    const points = percentiles.map((p, i) => ({x: 120 + i * 240, y: 320 + (1 - p / 100) * 160}))

    return new ImageResponse(
        (
            <div style={{width: '100%', height: '100%', display: 'flex', flexDirection: 'column', background: sky[0], color: '#f3e9c6', position: 'relative'}}>
                <svg width="1200" height="630" viewBox="0 0 1200 630" style={{position: 'absolute', inset: 0}}>
                    <circle cx="600" cy="760" r="560" fill={sky[1]}/>
                    <circle cx="600" cy="820" r="430" fill={sky[2]}/>
                    {Array.from({length: 90}, (_, i) => (
                        <circle key={i} cx={random() * 1200} cy={random() * 630} r={0.8 + random() * 2} fill="#f3e9c6" opacity={0.3 + random() * 0.5}/>
                    ))}
                    <path
                        d={points.map(({x, y}, i) => `${i ? 'L' : 'M'}${x} ${y}`).join('')}
                        stroke="#f3e9c6" strokeWidth="3" strokeOpacity="0.75" fill="none"
                    />
                    {points.map(({x, y}, i) => <path key={i} d={starPath(x, y, 30)} fill={accent}/>)}
                    {points.map(({x, y}, i) => <circle key={i} cx={x} cy={y} r="9" fill={accent}/>)}
                </svg>
                <div style={{display: 'flex', flexDirection: 'column', padding: '42px 64px 0'}}>
                    <div style={{display: 'flex', fontSize: 28, opacity: 0.8}}>{eyebrow}</div>
                    <div style={{display: 'flex', fontSize: 76, letterSpacing: -3, lineHeight: 1.1, marginTop: 6}}>{title}</div>
                    <div style={{display: 'flex', fontSize: 31, color: accent, marginTop: 10}}>{subtitle}</div>
                </div>
                {TRAITS.map((trait, i) => (
                    <div key={trait.name} style={{position: 'absolute', left: i * 240, width: 240, top: 520, display: 'flex', justifyContent: 'center', fontSize: 23, opacity: 0.85}}>
                        {trait.name}
                    </div>
                ))}
                <div style={{position: 'absolute', left: 0, right: 0, bottom: 26, display: 'flex', justifyContent: 'center', fontSize: 25}}>{footer}</div>
            </div>
        ),
        OG_SIZE,
    )
}
