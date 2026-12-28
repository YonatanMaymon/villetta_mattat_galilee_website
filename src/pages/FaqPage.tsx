import { Link } from 'react-router-dom'
import Accordion, { type AccordionItem } from '../components/Accordion'
import PageHero from '../components/PageHero'
import { useLanguage } from '../i18n/LanguageContext'

export default function FaqPage() {
  const {
    localize,
    data: {
      faq: { FAQ_HERO, FAQ_ITEMS },
    },
  } = useLanguage()

  const items: AccordionItem[] = FAQ_ITEMS.map((item) => ({
    id: item.id,
    title: item.question,
    content: (
      <p className="text-[15px] leading-7 text-neutral-700">
        {item.answer.map((part, i) =>
          typeof part === 'string' ? (
            part
          ) : (
            <Link key={i} to={localize(part.href)} className="cursor-pointer underline underline-offset-2">
              {part.text}
            </Link>
          ),
        )}
      </p>
    ),
  }))

  return (
    <>
      <PageHero {...FAQ_HERO} />
      <main id="content" className="scroll-mt-20 bg-linen-texture px-4 py-20 sm:py-24">
        <div className="mx-auto max-w-[900px] border border-neutral-200/80 bg-white p-6 shadow-[0_0_0_3px_rgba(255,255,255,0.55)] sm:px-12 sm:pb-[52px] sm:pt-[44px]">
          <Accordion items={items} defaultOpenId={FAQ_ITEMS[0]?.id} />
        </div>
      </main>
    </>
  )
}
