export interface TutorHelpItem {
  title: string;
  description: string;
  example: string;
}

export const TUTOR_TIER_HELP = {
  enabled: {
    title: "Estado del plan",
    description:
      "Activa o pausa el acceso al Tutor IA para los estudiantes de este nivel sin afectar a los demás planes.",
    example: "Si pausas Plan Gratuito, solo alumnos con pago o aula podrán usar el tutor.",
  },
  daily_turns_limit: {
    title: "Mensajes por día",
    description:
      "Cantidad máxima de mensajes que cada alumno de este plan puede enviar al tutor por día (reinicia a medianoche UTC). Los saludos recordados no consumen cupo. Un valor de 0 deja el plan sin mensajes ese día.",
    example: "Con 5 en Free, cada estudiante puede practicar 5 intercambios diarios. Además rige el tope global: vale el menor entre este cupo y el tope global de mensajes.",
  },
  cloud_voice_enabled: {
    title: "Voz en la nube",
    description:
      "Si está activo, este plan sintetiza la voz del tutor en la nube (API con respaldo nativo automático si falla). Si está desactivado, solo usa la voz gratuita del teléfono.",
    example: "Activado usa ElevenLabs cuando está disponible; desactivado ahorra 100% de consumo API de audio.",
  },
  max_input_chars: {
    title: "Máx. letras del alumno",
    description:
      "Largo máximo permitido en cada mensaje que escribe o dicta el estudiante. Evita envíos gigantes que disparen el costo por mensaje.",
    example: "400 letras equivalen a un párrafo corto de 3 a 4 oraciones.",
  },
  voice_live_enabled: {
    title: "Voz en vivo (manos libres)",
    description:
      "Permite abrir el modo conversación continua por voz sin tocar el teclado. Ideal para diferenciar planes pagos de cuentas gratuitas.",
    example: "Desactivado en Free; activado en Prueba, Aulas y Suscripción.",
  },
  custom_voices_enabled: {
    title: "Selector de voces premium",
    description:
      "Habilita elegir entre distintas voces de profesor en la nube. Si está desactivado, el alumno usa la voz predeterminada.",
    example: "Permite cambiar entre voces como George, Rachel, Bella o Daniel.",
  },
} as const satisfies Record<string, TutorHelpItem>;

export const TUTOR_GLOBAL_HELP = {
  max_output_tokens: {
    title: "Respuesta más larga",
    description:
      "Largo máximo de cada respuesta del tutor, medido en tokens por respuesta (no por día). Valores más altos permiten explicaciones más extensas pero cuestan más en ese mensaje.",
    example: "360 tokens por respuesta equivalen a 2–4 oraciones claras más una corrección breve.",
  },
  max_history_turns: {
    title: "Mensajes anteriores que recuerda",
    description:
      "Cuántos mensajes recientes lee el tutor en cada turno. Lo anterior a esa ventana lo conserva como un resumen breve de la charla, así la conversación nunca se corta por larga.",
    example: "Con 6, el tutor lee los últimos 6 mensajes y el resumen de todo lo anterior.",
  },
  cache_ttl_hours: {
    title: "Saludo recordado (horas)",
    description:
      "Por cuántas horas se reutiliza el mismo saludo inicial para un mismo nivel y tema, sin volver a consultar a la IA ni gastar cupo del alumno.",
    example: "Con 24h, los saludos de bienvenida repetidos no gastan cuota ni costo.",
  },
  improvements_daily_limit: {
    title: "Correcciones guardadas por día",
    description:
      "Máximo de correcciones ('Una mejora') que cada alumno puede guardar por día. Al guardar, la frase entra a su repaso espaciado para practicarla en los próximos días.",
    example: "Con 20, cada alumno puede guardar hasta 20 correcciones por día.",
  },
  global_daily_turns_cap: {
    title: "Tope global de mensajes",
    description:
      "Suma de mensajes de todos los alumnos de la plataforma por día; es un freno de costo total, no un cupo por alumno. Si se alcanza antes que el cupo del plan, rige el global y el tutor se pausa hasta el día siguiente. Un valor de 0 significa sin límite global.",
    example: "2.000 mensajes diarios totales entre toda la app.",
  },
  global_daily_speech_cap: {
    title: "Tope global de audios",
    description:
      "Cantidad de audios nuevos sintetizados en la nube por día entre todos los alumnos (1 audio nuevo cuenta 1; los repetidos ya generados no cuentan). Al superarse, el móvil sigue hablando con la voz del teléfono. Un valor de 0 significa sin límite global.",
    example: "1.500 audios nuevos al día en toda la plataforma.",
  },
  tts_mode: {
    title: "Modo de síntesis de voz",
    description:
      "Permite usar voz natural en la nube (con respaldo automático del teléfono) o forzar solo la voz gratuita del dispositivo en emergencias de costo.",
    example: "Cambia a 'Solo voz nativa' si querés pausar el gasto de audio en la nube al instante.",
  },
} as const satisfies Record<string, TutorHelpItem>;
