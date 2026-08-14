import type { Metadata } from "next";
export const metadata: Metadata = { title: "Acerca de" };
export default function AboutPage() {
  return (
    <article className="prose-page">
      <p className="eyebrow">Propósito</p>
      <h1>Una red simple para ayudarnos</h1>
      <p className="lead">
        Juntos somos más conecta búsquedas, hallazgos, ayudas y lugares de apoyo sin reemplazar los
        canales oficiales.
      </p>
      <h2>Qué puedes hacer</h2>
      <ul>
        <li>Buscar y reportar personas o mascotas desaparecidas y encontradas.</li>
        <li>Ofrecer o solicitar transporte, alimentos, agua, alojamiento e insumos.</li>
        <li>Compartir centros de acopio, albergues, cocinas y puntos de atención.</li>
        <li>Aportar señales de vigencia y notas breves a cada publicación.</li>
      </ul>
      <h2>Principios</h2>
      <p>
        Prioridad móvil, lenguaje claro, privacidad por defecto en datos sensibles y moderación
        humana. La aplicación puede instalarse, pero no almacena publicaciones de emergencia para
        uso sin conexión porque podrían quedar obsoletas.
      </p>
    </article>
  );
}
