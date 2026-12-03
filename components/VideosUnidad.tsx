import { embebible, videosDe } from '@/lib/profes'

// Videos cortos que las profes cargaron para una unidad.
export default async function VideosUnidad({ unidad, max }: { unidad: string; max?: number }) {
  const videos = (await videosDe(unidad)).slice(0, max)
  if (!videos.length) return null
  return (
    <section className="videos">
      <h2>La profe lo explica</h2>
      <div className="videos-grilla">
        {videos.map((v) => {
          const src = embebible(v.url)
          return (
            <figure key={v.id} className="video">
              {src
                ? <iframe src={src} title={v.titulo} loading="lazy" allow="accelerometer; encrypted-media; gyroscope; picture-in-picture" allowFullScreen />
                : <a className="btn sec" href={v.url} target="_blank" rel="noopener">Ver el video</a>}
              <figcaption><b>{v.titulo}</b>{v.profiles?.nombre && <span> · {v.profiles.nombre}</span>}</figcaption>
            </figure>
          )
        })}
      </div>
    </section>
  )
}
