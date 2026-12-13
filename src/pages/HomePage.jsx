import { Link } from 'react-router-dom';

export default function HomePage() {
  return (
    <div>
      <header className="sticky-header">
        <div>
          <h1>Inicio</h1>
          <p className="sticky-subtitle">Bienvenido a ksocial_net</p>
        </div>
      </header>

      <section className="home-hero">
        <span className="hero-badge">React + JSONPlaceholder</span>
        <h2>Conecta, publica y explora la comunidad en un espacio estilo X.</h2>
        <p>
          Explora los perfiles de usuarios conectados a la API pública, consulta sus
          publicaciones por autor y crea, edita o elimina contenido desde un feed limpio
          con modo claro y oscuro.
        </p>

        <div className="hero-actions">
          <Link to="/users" className="btn btn-primary">
            Explorar Usuarios
          </Link>
          <Link to="/posts" className="btn btn-secondary">
            Ver Publicaciones
          </Link>
        </div>
      </section>

      <section className="home-cards" aria-label="Accesos principales">
        <article className="feature-card">
          <div>
            <h3>Directorio de Usuarios</h3>
            <p>
              Consulta la lista completa de usuarios desde <code>GET /users</code> con
              nombre, correo, empresa y acceso directo a sus publicaciones.
            </p>
          </div>
          <div>
            <Link to="/users" className="btn btn-accent-ghost">
              Ir a Usuarios →
            </Link>
          </div>
        </article>

        <article className="feature-card">
          <div>
            <h3>Feed de Publicaciones</h3>
            <p>
              Revisa las publicaciones desde <code>GET /posts</code>, redacta nuevas
              entradas, edita las existentes o elimínalas con validación instantánea.
            </p>
          </div>
          <div>
            <Link to="/posts" className="btn btn-accent-ghost">
              Ir a Publicaciones →
            </Link>
          </div>
        </article>
      </section>
    </div>
  );
}
