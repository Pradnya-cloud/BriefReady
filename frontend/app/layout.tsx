import './globals.css'
import { Fraunces, DM_Sans, JetBrains_Mono } from 'next/font/google'

const fraunces = Fraunces({ subsets:['latin'], weight:['600'], variable:'--font-fraunces' })
const dm = DM_Sans({ subsets:['latin'], weight:['400','500','700'], variable:'--font-dm' })
const jetbrains = JetBrains_Mono({ subsets:['latin'], weight:['400'], variable:'--font-jetbrains' })

export const metadata = {
  title: 'BriefReady',
  description: 'Vague request in. Verified brief out.',
  openGraph: { title:'BriefReady', description:'Vague request in. Verified brief out.' },
}

export default function RootLayout({children}:{children:React.ReactNode}){
  return <html lang="en" className={`${fraunces.variable} ${dm.variable} ${jetbrains.variable}`}><body>{children}</body></html>
}
