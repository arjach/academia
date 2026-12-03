// Mini curso gratis: "7 días, 7 errores que hacen desaprobar el ingreso".
// Cada lección se lee en la web (/curso-gratis/N?t=token); el mail solo trae el link.
export type Leccion = { dia: number; titulo: string; asunto: string; cuerpo: string; ejercicio: { enunciado: string; respuesta: string } }

export const LECCIONES: Leccion[] = [
  {
    dia: 1,
    titulo: 'El signo menos que se escapa',
    asunto: 'Día 1: el error que más puntos cuesta en el ingreso',
    cuerpo: `Es el error más común en los exámenes de ingreso, y casi nunca es por no saber: es por apuro.

**El error.** Escribir −3² = 9. La potencia se hace antes que el signo, así que

$$-3^2 = -(3 \\cdot 3) = -9 \\qquad \\text{pero} \\qquad (-3)^2 = 9$$

**El mismo error, disfrazado.** Restar un paréntesis y cambiar el signo solo del primer término:

$$5 - (x - 2) = 5 - x + 2 = 7 - x$$

Muchos escriben 5 − x − 2. El menos de adelante cambia el signo de *todo* lo que está adentro.

**Cómo evitarlo.** Cuando veas un menos delante de un paréntesis o de una potencia, frená un segundo y preguntate: ¿a quién le toca este signo?`,
    ejercicio: { enunciado: 'Calculá: −2² + (−2)² − (3 − 5)', respuesta: '2. Es −4 + 4 − (−2) = 2.' },
  },
  {
    dia: 2,
    titulo: 'Fracciones que se simplifican mal',
    asunto: 'Día 2: la simplificación que parece correcta y no lo es',
    cuerpo: `**El error.** Tachar un término que suma:

$$\\frac{x + 6}{6} \\ne x + 1 \\qquad \\frac{x + 6}{6} \\ne x$$

Solo se puede simplificar lo que **multiplica** a todo el numerador y a todo el denominador. Lo correcto es

$$\\frac{x + 6}{6} = \\frac{x}{6} + 1$$

**El primo de este error.** Sumar fracciones sumando numeradores y denominadores: 1/2 + 1/3 no es 2/5, es 5/6.

**Cómo evitarlo.** Antes de tachar, factorizá. Si no podés escribir arriba y abajo como un producto con el mismo factor, no se tacha nada.`,
    ejercicio: { enunciado: 'Simplificá: (3x + 6) / 3', respuesta: 'x + 2. Primero se saca factor común: 3(x + 2) / 3.' },
  },
  {
    dia: 3,
    titulo: 'Despejar a las apuradas',
    asunto: 'Día 3: por qué tu despeje da otro número',
    cuerpo: `**Error 1: pasar dividiendo lo que suma.** En 2x + 4 = 10 hay que restar primero el 4 y recién después dividir por 2: x = 3. Si dividís por 2 solo el 2x y te olvidás del 4 (x + 4 = 5), te da x = 1.

**Error 2: la desigualdad que no se da vuelta.** Al multiplicar o dividir por un número **negativo**, el sentido cambia:

$$-2x > 6 \\;\\Rightarrow\\; x < -3$$

**Error 3: perder una solución.** En x² = 3x, dividir por x deja solo x = 3 y se pierde x = 0. Lo correcto es factorizar: x(x − 3) = 0.

**Cómo evitarlo.** Al terminar, reemplazá tu resultado en la ecuación original. Lleva diez segundos y te salva el ejercicio.`,
    ejercicio: { enunciado: 'Resolvé: 5 − 3x ≥ 11', respuesta: 'x ≤ −2. Al dividir por −3 se da vuelta el signo.' },
  },
  {
    dia: 4,
    titulo: 'El cuadrado de un binomio',
    asunto: 'Día 4: (a + b)² no es a² + b²',
    cuerpo: `Este error aparece en casi todos los exámenes y es fácil de evitar si lo **ves**.

$$(a + b)^2 = a^2 + 2ab + b^2$$

El cuadrado grande tiene cuatro partes: un a², un b² y **dos rectángulos a·b**. Mové los valores en el dibujo:

\`\`\`interactivo
M2
\`\`\`

**Lo mismo con la resta.** (x − 3)² = x² − 6x + 9. El término del medio lleva el signo, el último siempre es positivo.

**Cómo evitarlo.** Si dudás, escribilo como producto: (x − 3)(x − 3), y aplicá la distributiva.`,
    ejercicio: { enunciado: 'Desarrollá: (2x − 1)²', respuesta: '4x² − 4x + 1' },
  },
  {
    dia: 5,
    titulo: 'Raíces y potencias que no se reparten',
    asunto: 'Día 5: la raíz no se reparte en una suma',
    cuerpo: `**El error.**

$$\\sqrt{9 + 16} \\ne \\sqrt{9} + \\sqrt{16}$$

A la izquierda da √25 = 5; a la derecha, 3 + 4 = 7. La raíz (y cualquier potencia) se reparte en **productos y cocientes**, nunca en sumas o restas:

$$\\sqrt{9 \\cdot 16} = \\sqrt{9} \\cdot \\sqrt{16} = 12$$

**Otro clásico.** √(x²) no es x: es |x|. Por eso x² = 25 tiene dos soluciones, x = 5 y x = −5.

**Cómo evitarlo.** Probá la regla con números chicos antes de usarla. Si con 9 y 16 no funciona, tampoco funciona con letras.`,
    ejercicio: { enunciado: 'Resolvé: (x − 1)² = 16', respuesta: 'x = 5 y x = −3. Hay que considerar ±4.' },
  },
  {
    dia: 6,
    titulo: 'Física: unidades mezcladas',
    asunto: 'Día 6: el error de física que arruina un ejercicio bien planteado',
    cuerpo: `En física se puede plantear perfecto y llegar a un resultado absurdo por **mezclar unidades**.

**El error.** Un auto va a 72 km/h durante 10 s. ¿Cuánto recorre? Si hacés 72 · 10 = 720, sumaste km/h con segundos. Primero hay que pasar a m/s:

$$72 \\ \\tfrac{km}{h} = \\frac{72\\,000 \\ m}{3600 \\ s} = 20 \\ \\tfrac{m}{s} \\quad\\Rightarrow\\quad d = 20 \\cdot 10 = 200 \\ m$$

Atajo: de km/h a m/s se divide por 3,6.

**El otro error: el signo de g.** En un tiro hacia arriba, si tomás positivo hacia arriba, la aceleración es −9,8 m/s². Elegí un sentido positivo al principio y respetalo hasta el final.

**Cómo evitarlo.** Escribí las unidades en cada paso. Si al final no te dan metros, segundos o lo que corresponda, hay un error en el camino.`,
    ejercicio: { enunciado: 'Un auto frena de 108 km/h a 0 en 6 s. ¿Cuál es su aceleración en m/s²?', respuesta: '−5 m/s². 108 km/h = 30 m/s y a = (0 − 30) / 6.' },
  },
  {
    dia: 7,
    titulo: 'No saber qué te falta',
    asunto: 'Día 7: el error más caro (y tu regalo)',
    cuerpo: `Los seis errores anteriores se arreglan practicando. El séptimo es el más caro: **estudiar todo igual**, repasar lo que ya sabés y llegar al examen sin saber dónde estás flojo.

**Cómo evitarlo.** Medirte antes de estudiar. Para eso armamos un **diagnóstico gratis de 15 minutos**: 24 preguntas de matemática y física que te dicen qué unidades tenés firmes y cuáles no, con la explicación de cada error y un plan semana a semana hasta tu examen.

**Tu regalo por terminar el curso.** Con el código **CURSO7** tenés 15 % de descuento en cualquier compra de la tienda: un pack por unidad, consultas con foto o el programa completo.

Y si en estos días te trabaste con algún ejercicio, tu primera consulta con foto a una profe es gratis.`,
    ejercicio: { enunciado: 'Hacé el diagnóstico y anotá cuál fue tu unidad más floja.', respuesta: 'Esa es la unidad por donde conviene empezar.' },
  },
]

// Las fórmulas escritas como $$…$$ en una sola línea pasan a bloque, para que se vean grandes.
const enBloque = (md: string) => md.replace(/^\$\$(.+)\$\$$/gm, (_, f) => `$$\n${f}\n$$`)
for (const l of LECCIONES) l.cuerpo = enBloque(l.cuerpo)

export const leccion = (dia: number) => LECCIONES.find((l) => l.dia === dia)
