import type { Metadata } from 'next'
import Link from 'next/link'
import { PageHero } from '@/components/page-hero'

export const metadata: Metadata = {
  title: 'Observatório Mambucaba',
  description: 'Referências e materiais disponíveis sobre o Observatório Mambucaba e o ICPT.',
  alternates: { canonical: '/observatorio' },
}

const resources = [
  { href: '/sobre', label: 'Conheça o Observatório', description: 'Missão, metodologia e história institucional.' },
  { href: '/instituto', label: 'Instituto ICPT', description: 'Contexto institucional e atuação territorial.' },
  { href: '/publicacoes', label: 'Publicações', description: 'Materiais disponibilizados nesta plataforma.' },
  { href: '/metodologia', label: 'Metodologia', description: 'Orientações sobre a organização das demandas.' },
  { href: '/demandas', label: 'Organizar um relato', description: 'Prepare uma minuta local e acesse as orientações para encaminhamento oficial.' },
  { href: '/radar', label: 'Radar', description: 'Referências de fontes públicas.' },
]

export default function ObservatorioPage() {
  return (
    <main>
      <PageHero eyebrow="Memória e participação" title="Observatório Mambucaba" description="Referências de inteligência territorial cidadã ligadas ao Instituto Cidadania e Políticas Territoriais (ICPT)." />
      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div role="status" className="rounded-2xl border border-border bg-card p-6">
          <h2 className="font-serif text-2xl font-semibold">Site externo indisponível</h2>
          <p className="mt-3 leading-relaxed text-muted-foreground">O endereço externo do Observatório está indisponível no momento. Esta página reúne referências que já existem no Caminhos; não representa um relançamento do Observatório nem confirma novos atendimentos. O Caminhos continua independente para explorar o território.</p>
        </div>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {resources.map(({ href, label, description }) => (
            <Link key={href} href={href} className="rounded-2xl border border-border bg-card p-5 hover:bg-secondary focus-visible:outline-2 focus-visible:outline-ring">
              <h2 className="font-serif text-lg font-semibold">{label}</h2>
              <p className="mt-2 text-sm text-muted-foreground">{description}</p>
            </Link>
          ))}
        </div>
        <Link href="/" className="mt-8 inline-flex rounded-full bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground">Voltar ao Caminhos</Link>
      </section>
    </main>
  )
}
