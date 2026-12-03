import Markdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import remarkMath from 'remark-math'
import rehypeKatex from 'rehype-katex'
import Interactivo from './interactivos'

// Markdown del material: tablas, fórmulas en $$…$$, $ como signo de pesos y dibujos interactivos.
export default function Md({ children }: { children: string }) {
  return (
    <Markdown
      remarkPlugins={[remarkGfm, [remarkMath, { singleDollarTextMath: false }]]}
      rehypePlugins={[rehypeKatex]}
      components={{
        // Un bloque ```interactivo con el código de unidad se reemplaza por el dibujo interactivo.
        pre({ node, children, ...resto }) {
          const code = node?.children?.[0] as { properties?: { className?: string[] }; children?: { value?: string }[] } | undefined
          if (code?.properties?.className?.includes('language-interactivo')) return <Interactivo id={code.children?.[0]?.value ?? ''} />
          return <pre {...resto}>{children}</pre>
        },
      }}
    >
      {children}
    </Markdown>
  )
}
