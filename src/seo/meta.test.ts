import { describe, expect, it } from 'vitest'
import type { Lang } from '../i18n/paths'
import { PAGE_PATHS, getPageHead, inlineJson } from './meta'

const LANGS: Lang[] = ['he', 'en']

const descriptionOf = (path: string, lang: Lang) =>
  getPageHead(path, lang).tags.find((tag) => tag.attrs.name === 'description')?.attrs.content ?? ''

const scriptsOf = (path: string, lang: Lang) => getPageHead(path, lang).tags.filter((tag) => tag.tag === 'script')

const jsonLdTypes = (lang: Lang): string[] =>
  JSON.parse(scriptsOf('/', lang)[0]?.text ?? '{}')['@graph'].map((node: { '@type': string }) => node['@type'])

describe.each(LANGS)('page titles and descriptions (%s)', (lang) => {
  const titles = PAGE_PATHS.map((path) => getPageHead(path, lang).title)
  const descriptions = PAGE_PATHS.map((path) => descriptionOf(path, lang))

  it('fit in a Google result, which cuts longer ones short', () => {
    for (const title of titles) expect(title.length, title).toBeLessThanOrEqual(65)
    for (const description of descriptions) {
      expect(description.length, description).toBeGreaterThan(50)
      expect(description.length, description).toBeLessThanOrEqual(160)
    }
  })

  it('differ on every page', () => {
    expect(new Set(titles).size).toBe(titles.length)
    expect(new Set(descriptions).size).toBe(descriptions.length)
  })
})

describe('share tags', () => {
  it('name the other language as an alternate locale', () => {
    const alternates = (lang: Lang) =>
      getPageHead('/', lang)
        .tags.filter((tag) => tag.attrs.property === 'og:locale:alternate')
        .map((tag) => tag.attrs.content)
    expect(alternates('he')).toEqual(['en_US'])
    expect(alternates('en')).toEqual(['he_IL'])
  })
})

describe('pages', () => {
  it('include the footer-only pages, so they are prerendered and in the sitemap', () => {
    expect(PAGE_PATHS).toEqual(expect.arrayContaining(['/accessibility', '/privacy', '/terms']))
    expect(new Set(PAGE_PATHS).size).toBe(PAGE_PATHS.length)
  })
})

describe('structured data', () => {
  it('is one script per page: the business on the home pages, breadcrumbs on the others', () => {
    for (const lang of LANGS) {
      for (const path of PAGE_PATHS) {
        const scripts = scriptsOf(path, lang)
        expect(scripts, path).toHaveLength(1)
        const data = JSON.parse(scripts[0]?.text ?? '{}')
        const types = data['@graph'].map((node: { '@type': string }) => node['@type'])
        if (path === '/') expect(types, path).toContain('LodgingBusiness')
        else expect(types, path).toContain('BreadcrumbList')
      }
    }
  })

  it('gives each inner page a two-step trail from the home page, in its own language', () => {
    const trail = JSON.parse(scriptsOf('/price', 'en')[0]?.text ?? '{}')['@graph'][0]
    const items = trail.itemListElement as { position: number; name: string; item: string }[]
    expect(items.map((item) => item.position)).toEqual([1, 2])
    expect(items.map((item) => item.name)).toEqual(['Home', 'Prices'])
    expect(items[1]?.item).toMatch(/\/en\/price$/)
  })

  it('gives the street and region in the business address', () => {
    const business = (lang: Lang) =>
      JSON.parse(scriptsOf('/', lang)[0]?.text ?? '{}')['@graph'].find(
        (node: { '@type': string }) => node['@type'] === 'LodgingBusiness',
      )
    expect(business('he').address.addressRegion).toBe('הגליל המערבי')
    expect(business('he').address.streetAddress).toBe('הזיתים 16')
    expect(business('en').address.streetAddress).toBe('HaZeitim 16')
    expect(business('he').address.postalCode).toBe('1388000')
    expect(business('en').address.postalCode).toBe('1388000')
    expect(business('en').address.addressRegion).toBe('Western Galilee')
  })

  it('puts every FAQ question and answer in the FAQ page data, links as plain text', () => {
    for (const lang of LANGS) {
      const graph = JSON.parse(scriptsOf('/faq', lang)[0]?.text ?? '{}')['@graph']
      const faq = graph.find((node: { '@type': string }) => node['@type'] === 'FAQPage')
      expect(faq.mainEntity.length).toBe(11)
      for (const q of faq.mainEntity) {
        expect(q.name.length).toBeGreaterThan(5)
        expect(q.acceptedAnswer.text.length).toBeGreaterThan(10)
      }
    }
  })

  it('has no structured data on the not-found page', () => {
    expect(scriptsOf('/page-not-found', 'he')).toHaveLength(0)
  })

  it('gives the site name only on the Hebrew home page, the root Google reads it from', () => {
    expect(jsonLdTypes('he')).toEqual(['WebSite', 'LodgingBusiness'])
    expect(jsonLdTypes('en')).toEqual(['LodgingBusiness'])
  })

  it('cannot close its script tag early, and still parses to the same data', () => {
    const data = { name: '</script><script>alert(1)</script>' }
    expect(inlineJson(data)).not.toContain('<')
    expect(JSON.parse(inlineJson(data))).toEqual(data)
  })
})
