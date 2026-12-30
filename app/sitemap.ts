import type { MetadataRoute } from 'next'
import { EXPERIENCIAS } from '@/lib/data'
import { siteConfig } from '@/lib/site-config'

const routes = ['', '/observatorio', '/instituto', '/conhecer', '/visitar', '/experiencias', '/mapa', '/hospedar', '/monte-seu-caminho', '/participar', '/demandas', '/painel-interativo', '/controle-social', '/controle-social/experiencias', '/saude', '/radar', '/publicacoes', '/relatorio-orcamentario', '/metodologia', '/sobre', '/contato', '/politica-privacidade', '/politica-cookies', '/politica-ia', '/termos-uso']

export default function sitemap(): MetadataRoute.Sitemap {
  const staticPages = routes.map((route) => ({
    url: `${siteConfig.url}${route}`,
    changeFrequency: route === '' ? ('weekly' as const) : ('monthly' as const),
    priority: route === '' ? 1 : 0.7,
  }))
  const experiences = EXPERIENCIAS.map(({ slug }) => ({
    url: `${siteConfig.url}/experiencias/${slug}`,
    changeFrequency: 'monthly' as const, priority: 0.7,
  }))
  return [...staticPages, ...experiences]
}
