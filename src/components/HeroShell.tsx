import type { ReactNode } from 'react'
import { ArrowDown } from 'lucide-react'
import { useLanguage } from '../i18n/LanguageContext'

interface HeroShellProps {
  background: ReactNode
  title: string
  subtitle: string
  children?: ReactNode
  /** Vertical nudge for the copy block (Tailwind margin utility). */
  contentClassName?: string
  /** A control pinned over the background, positioned by the caller (the video's pause button). */
  corner?: ReactNode
}

/** Full-screen hero: background media, dark gradient, centred copy, scroll cue to #content. */
export default function HeroShell({
  background,
  title,
  subtitle,
  children,
  contentClassName = 'mt-24',
  corner,
}: HeroShellProps) {
  const { t } = useLanguage()

  return (
    <section className="relative flex h-screen min-h-[560px] items-center justify-center overflow-hidden bg-black text-white">
      {background}
      <div className="absolute inset-0 bg-gradient-to-b from-black/80 via-black/25 to-black/50" />

      <div className={`relative z-10 px-4 text-center ${contentClassName}`}>
        <h1 className="text-4xl font-normal sm:text-5xl">{title}</h1>
        {subtitle && <p className="mx-auto mt-2 max-w-[740px] text-lg sm:text-xl">{subtitle}</p>}
        {children}
      </div>

      <a
        href="#content"
        aria-label={t.scrollDown}
        className="absolute bottom-6 left-1/2 z-10 -translate-x-1/2 motion-safe:animate-bounce"
      >
        <ArrowDown size={32} strokeWidth={1.25} />
      </a>
      {corner}
    </section>
  )
}
