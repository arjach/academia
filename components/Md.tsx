import Markdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import remarkMath from 'remark-math'
import rehypeKatex from 'rehype-katex'

// Markdown del material: tablas, fórmulas en $$…$$ y $ como signo de pesos.
export default function Md({ children }: { children: string }) {
  return (
    <Markdown remarkPlugins={[remarkGfm, [remarkMath, { singleDollarTextMath: false }]]} rehypePlugins={[rehypeKatex]}>
      {children}
    </Markdown>
  )
}
