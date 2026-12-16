// Ejemplo de datos de entrega: «Semilla», la revisión pública del sitio
// (laboratoriodelpoeta.com/revision/semilla.pdf). La lectura devuelta, las
// decisiones, el plan y la ficha son de ejemplo, para ver el formato.
export default {
  titulo: 'Semilla',
  modalidad: 'Mentoría individual',
  fecha: '2026-12-16T12:00:00',
  mentor: 'Mentor',
  avance: 'avance 2',
  antes: [
    'Bajo la tierra,', '[[abandonada y a oscuras]]', '[[está]] la semilla.', 'Nadie la [[ha regado]],', '[[solo algunas gotas de lluvia]]', '[[que supo aprovechar.]]', '',
    '[[Creció, logró tallo, flores,]]', '[[pero]] no se desprende', 'de las marchitas.', '[[Siempre mira la semilla que fue]]', '[[y eso]] no le deja', 'ver el árbol que es hoy.',
  ],
  despues: [
    '[[Aquí,]] bajo la tierra', '[[una semilla.]]', '',
    'Nadie la [[regó.]]', '[[De la lluvia supo aprovecharse.]]', 'Abandonada y [[oscura,]]', '[[creció y creció,]]', '[[un tallo primero, después flores:]]', '[[ella]] no se desprende', 'de las marchitas.', '',
    '[[Pero algo la detiene.]]', '[[Se mira;]]', 'la semilla que fue', 'no le deja ver el árbol que es hoy.',
  ],
  notas: [
    { recurso: 'Depuración del título', lugar: 'título', operador: 'supresion', bloque: 9, texto: '«Semilla melancólica» pasa a «Semilla»: se suprime el adjetivo que declaraba la emoción para que el poema la suscite.' },
    { recurso: 'Elipsis verbal, deixis y cualidad', lugar: 'vv. 1–2, 5', operador: 'supresion', bloque: 3, texto: '«Bajo la tierra, abandonada y a oscuras / está la semilla» pasa a «Aquí, bajo la tierra / una semilla»: sin verbo, y con «Aquí» que sitúa al lector; «a oscuras» pasa a «oscura» y califica a la semilla, no al lugar.' },
    { recurso: 'Condensación y cambio de tiempo verbal', lugar: 'vv. 3–4', operador: 'sustitucion', bloque: 3, texto: '«Nadie la ha regado» pasa a «Nadie la regó», y las gotas de lluvia se resumen en un solo verso; el pretérito indefinido cierra el hecho en lugar de dejarlo abierto.' },
    { recurso: 'Repetición y gradación', lugar: 'vv. 6–7', operador: 'adicion', bloque: 4, texto: '«Creció, logró tallo, flores» pasa a «creció y creció, un tallo primero, después flores»: la repetición da duración y «primero... después» convierte la enumeración en secuencia.' },
    { recurso: 'Desplazamiento del giro y asíndeton', lugar: 'vv. 10–13', operador: 'traslado', bloque: 6, texto: 'el «pero» sale de «pero no se desprende» y reaparece en un verso nuevo, «Pero algo la detiene», que abre la estrofa final con suspenso; se suprime «y eso» y la causa queda yuxtapuesta.' },
    { recurso: 'Reflexividad y estructura', lugar: 'vv. 11–13', operador: 'sustitucion', bloque: 9, texto: '«Siempre mira la semilla que fue» pasa a «Se mira»: la semilla se vuelve objeto de su propia mirada. Las dos estrofas de seis versos pasan a tres (2, 7 y 4).' },
    { recurso: 'Corrección de puntuación', lugar: 'v. 11', operador: 'puntuacion', bloque: 4, texto: 'la coma tras «Se mira» pasa a punto y coma.' },
  ],
  cierre: 'La herramienta principal es la depuración de adjetivos y conectores explicativos.',
  lectura: 'Lo que me queda después de leerlo es la semilla mirándose: una planta que ya dio flores y todavía no se reconoce. Imaginé un jardín de invierno, la tierra fría y la lluvia como único cuidado. Me detuve en «y eso no le deja»: ahí el poema me explicaba lo que yo ya estaba sintiendo, y la imagen perdía fuerza. También en «Semilla melancólica», que me anticipaba la emoción antes de que el poema me la diera. Lo que más vive es el contraste entre lo que fue y lo que es: es el centro del poema y merece todo el espacio.',
  trayectoria: [
    { nombre: 'borrador', resumen: '12 versos, 2 estrofas; título «Semilla melancólica».' },
    { nombre: 'avance 2', ops: 'supresión, sustitución, adición, traslado, corte', resumen: '13 versos, 3 estrofas (2, 7, 4); título «Semilla».' },
  ],
  decisiones: {
    conservar: ['La oposición entre la semilla que fue y el árbol que es.', 'El verso «de las marchitas», sin cambios.'],
    modificar: ['Los adjetivos y conectores que explican la emoción.', 'El orden de la estrofa final, para que el giro llegue con suspenso.'],
    revisar: ['Si «Aquí» sitúa o sobra: probalo en voz alta con y sin él.'],
  },
  plan: {
    objetivo: 'Que la imagen de la semilla diga sola lo que hoy explican los conectores.',
    lectura: { obra: 'Alejandra Pizarnik, «Árbol de Diana» (1962).', pregunta: '¿Cómo dice una pérdida sin nombrar la emoción?' },
    criterio: 'En el próximo avance no queda ningún conector explicativo («y eso», «porque», «siempre») y cada estrofa se sostiene con un solo verbo con movimiento.',
    fecha: 'antes del próximo encuentro',
  },
  ficha: {
    patron: 'Adjetivo o conector que declara la emoción que la imagen ya produce.',
    formal: 'τ_{n+1} = τ_n ∖ (Adj_{emo} ∪ Conect_{expl})',
    recurso: 'Elipsis verbal y deixis («Aquí, bajo la tierra / una semilla»).',
  },
  cita: 'Autor, Nombre. «Semilla». Poema inédito, revisado por Mentor, sesión de mentoría, avance 2, Laboratorio del Poeta, 16 de diciembre de 2026.',
};
