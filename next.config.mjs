/** @type {import('next').NextConfig} */
export default {
  outputFileTracingIncludes: { '/material/[unidad]': ['./content/unidades/**'], '/temario': ['./content/unidades/**'], '/temario/[unidad]': ['./content/unidades/**'], '/practica/[unidad]': ['./content/unidades/**'], '/tp-online': ['./content/unidades/**'] },
  // Las piezas de Instagram se pueden descargar desde otras páginas (por ejemplo, para cargar anuncios).
  async headers() {
    return [{ source: '/redes/:archivo*', headers: [{ key: 'Access-Control-Allow-Origin', value: '*' }] }]
  },
}
