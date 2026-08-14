import type { Metadata } from "next";
export const metadata: Metadata = { title: "Seguridad y privacidad" };
export default function SafetyPage() {
  return (
    <article className="prose-page">
      <p className="eyebrow">Uso responsable</p>
      <h1>Seguridad y privacidad</h1>
      <p className="lead">
        La plataforma reduce la exposición de datos, pero cada publicación sigue siendo
        responsabilidad de quien la crea.
      </p>
      <h2>No publiques</h2>
      <ul>
        <li>Números de documento, historias clínicas o datos bancarios.</li>
        <li>Ubicaciones exactas de personas o mascotas encontradas en el texto público.</li>
        <li>Datos de menores que no sean indispensables para su búsqueda.</li>
        <li>Rumores o información que no puedas atribuir.</li>
      </ul>
      <h2>Contactos y ubicaciones protegidas</h2>
      <p>
        Los teléfonos solo se revelan a usuarios que iniciaron sesión y cada acceso queda
        registrado. Las ubicaciones exactas de hallazgos y ayudas sensibles siguen la misma regla.
      </p>
      <h2>Moderación comunitaria</h2>
      <p>
        Tres reportes distintos en 24 horas ponen una publicación bajo revisión; no la ocultan
        automáticamente. La etiqueta “puede estar desactualizada” aparece cuando al menos tres
        personas lo señalan y esas señales superan las confirmaciones vigentes.
      </p>
      <h2>Canales oficiales</h2>
      <p>
        En una emergencia vital llama al 123. Confirma instrucciones de evacuación, albergues y
        restricciones con autoridades locales y organismos de socorro.
      </p>
    </article>
  );
}
