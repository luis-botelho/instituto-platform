import { SiteFooter } from '@/components/site-footer'
import { SiteHeader } from '@/components/site-header'

export function SiteChrome({ children }: { children: React.ReactNode }) {
  return (
    <>
      <SiteHeader />
      <div id="conteudo-principal">{children}</div>
      <SiteFooter />
    </>
  )
}
