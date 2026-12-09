const { useState, useEffect } = React;

function Navbar({ activePage }) {
  const userBadge = window.APP_CONFIG.currentUser.badge;

  return (
    <header className="header-app">
      <div className="brand-logo">🛡️ Galería Cloud Segura</div>
      <nav>
        <ul className="nav-links">
          <li className="nav-item">
            <a href="galeria.html" className={activePage === "galeria" ? "active" : ""}>
              Galería
            </a>
          </li>
          <li className="nav-item">
            <a href="subir.html" className={activePage === "subir" ? "active" : ""}>
              Registrar Imagen
            </a>
          </li>
          <li className="nav-item">
            <a href="usuarios.html" className={activePage === "usuarios" ? "active" : ""}>
              Gestión Usuarios
            </a>
          </li>
          <li className="nav-item">
            <a href="index.html">Salir</a>
          </li>
        </ul>
      </nav>
      <div className="user-badge"> {userBadge}</div>
    </header>
  );
}

function Footer() {
  return (
    <footer className="footer-app">
      <p>&copy; 2026 Galería Cloud Segura - Proyecto Integrador</p>
    </footer>
  );
}

function LoginView() {
  const [usuario, setUsuario] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  function handleSubmit(e) {
    e.preventDefault();
    if (!usuario.trim() || !password.trim()) {
      setError("Ingresa tu correo o usuario y contraseña.");
      return;
    }
    setError("");
    window.location.href = "galeria.html";
  }

  return (
    <div className="login-wrapper">
      <div className="form-card">
        <div style={{ textAlign: "center", marginBottom: "1.5rem" }}>
          <h1 className="brand-logo" style={{ justifyContent: "center", fontSize: "1.75rem" }}>
            Galería Cloud Segura
          </h1>
          <p style={{ color: "var(--text-muted)", marginTop: "0.5rem", fontSize: "0.9rem" }}>
            Acceso seguro al repositorio de imágenes
          </p>
        </div>

        {error && <div className="status-box status-error">{error}</div>}

        <form onSubmit={handleSubmit} noValidate>
          <div className="form-group">
            <label htmlFor="username">Correo o Usuario</label>
            <input
              type="text"
              id="username"
              className="form-control"
              placeholder="ejemplo@cloud.com"
              value={usuario}
              onChange={(e) => setUsuario(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">Contraseña</label>
            <input
              type="password"
              id="password"
              className="form-control"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <button type="submit" className="btn btn-primary" style={{ width: "100%", marginTop: "1rem" }}>
            Ingresar al Sistema
          </button>
        </form>
      </div>
    </div>
  );
}

function GaleriaView() {
  const categorias = ["Todas", "Infraestructura", "Backups", "Seguridad"];
  const [imagenes, setImagenes] = useState([]);
  const [categoriaActiva, setCategoriaActiva] = useState("Todas");
  const [busqueda, setBusqueda] = useState("");
  const [consultaActiva, setConsultaActiva] = useState("");
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelado = false;

    async function obtenerImagenes() {
      setCargando(true);
      setError("");

      try {
        const params = new URLSearchParams();
        if (categoriaActiva && categoriaActiva !== "Todas") {
          params.append("categoria", categoriaActiva);
        }
        if (consultaActiva.trim()) {
          params.append("buscar", consultaActiva.trim());
        }

        const queryString = params.toString() ? `?${params.toString()}` : "";
        const resp = await fetch(`${window.APP_CONFIG.apiBaseUrl}/imagenes${queryString}`);

        if (!resp.ok) {
          throw new Error("Respuesta no válida de la API");
        }

        const data = await resp.json();
        if (!cancelado) {
          setImagenes(data);
        }
      } catch (err) {
        if (!cancelado) {
          setError(`No se pudo consultar la API en ${window.APP_CONFIG.apiBaseUrl}. Verifica que esté ejecutándose y tenga CORS habilitado.`);
          setImagenes([]);
        }
      } finally {
        if (!cancelado) {
          setCargando(false);
        }
      }
    }

    obtenerImagenes();
    return () => {
      cancelado = true;
    };
  }, [categoriaActiva, consultaActiva]);

  function handleBuscar(e) {
    e.preventDefault();
    setConsultaActiva(busqueda);
  }

  return (
    <>
      <Navbar activePage="galeria" />
      <main className="main-container">
        <h2 className="page-title">Explorador de Recursos</h2>

        <section className="toolbar">
          <form className="search-box" onSubmit={handleBuscar}>
            <input
              type="text"
              id="input-busqueda"
              className="form-control"
              placeholder="Buscar por título o descripción..."
              value={busqueda}
              onChange={(e) => {
                setBusqueda(e.target.value);
                if (e.target.value === "") {
                  setConsultaActiva("");
                }
              }}
            />
            <button type="submit" id="btn-buscar" className="btn btn-primary">
              Buscar
            </button>
          </form>

          <div className="categories-bar">
            {categorias.map((cat) => (
              <span
                key={cat}
                className={`chip ${categoriaActiva === cat ? "active" : ""}`}
                onClick={() => setCategoriaActiva(cat)}
              >
                {cat}
              </span>
            ))}
          </div>
        </section>

        {cargando && (
          <div className="status-box status-loading">
            Cargando imágenes desde la API...
          </div>
        )}

        {!cargando && error && (
          <div className="status-box status-error">
            {error}
          </div>
        )}

        {!cargando && !error && imagenes.length === 0 && (
          <div className="status-box">
            No se encontraron imágenes para el filtro o búsqueda seleccionada.
          </div>
        )}

        {!cargando && !error && imagenes.length > 0 && (
          <section className="gallery-grid">
            {imagenes.map((img) => (
              <article key={img.id} className="image-card">
                <div className="card-img-wrapper">
                  <img
                    src={img.url}
                    alt={img.titulo}
                    onError={(e) => {
                      e.currentTarget.style.display = "none";
                    }}
                  />
                </div>
                <div className="card-body">
                  <h3 className="card-title">{img.titulo}</h3>
                  <span className="card-category">{img.categoria}</span>
                  <p className="card-desc">{img.descripcion}</p>
                  <div className="card-footer">
                    <span>Por: {img.responsable}</span>
                    <a
                      href={`detalle.html?id=${img.id}`}
                      className="btn btn-primary"
                      style={{ padding: "0.3rem 0.6rem", fontSize: "0.8rem" }}
                    >
                      Ver detalle
                    </a>
                  </div>
                </div>
              </article>
            ))}
          </section>
        )}
      </main>
      <Footer />
    </>
  );
}

function SubirView() {
  const [url, setUrl] = useState("");
  const [titulo, setTitulo] = useState("");
  const [categoria, setCategoria] = useState("");
  const [responsable, setResponsable] = useState(window.APP_CONFIG.currentUser.nombre);
  const [descripcion, setDescripcion] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [mensaje, setMensaje] = useState({ tipo: "", texto: "" });

  async function handleSubmit(e) {
    e.preventDefault();

    if (!url.trim() || !titulo.trim() || !categoria || !descripcion.trim()) {
      setMensaje({
        tipo: "error",
        texto: "Completa la URL de la imagen, título, categoría y descripción antes de registrar."
      });
      return;
    }

    setEnviando(true);
    setMensaje({ tipo: "loading", texto: "Registrando imagen en la API..." });

    try {
      const resp = await fetch(`${window.APP_CONFIG.apiBaseUrl}/imagenes`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          url: url.trim(),
          titulo: titulo.trim(),
          categoria,
          responsable: responsable.trim() || window.APP_CONFIG.currentUser.nombre,
          descripcion: descripcion.trim()
        })
      });

      if (!resp.ok) {
        throw new Error("Error en el registro");
      }

      setMensaje({
        tipo: "success",
        texto: "¡Imagen registrada correctamente! Actualizando galería..."
      });

      setTimeout(() => {
        window.location.href = "galeria.html";
      }, 1000);
    } catch (err) {
      setEnviando(false);
      setMensaje({
        tipo: "error",
        texto: "No se pudo registrar la imagen. Revisa que la API esté activa y permita peticiones POST."
      });
    }
  }

  const estadoClass =
    mensaje.tipo === "error"
      ? "status-box status-error"
      : mensaje.tipo === "success"
      ? "status-box status-success"
      : "status-box status-loading";

  return (
    <>
      <Navbar activePage="subir" />
      <main className="main-container">
        <div className="form-card" style={{ maxWidth: "650px" }}>
          <h2 className="page-title" style={{ marginBottom: "1rem" }}>Registrar Nueva Imagen</h2>

          {mensaje.texto && <div className={estadoClass}>{mensaje.texto}</div>}

          <form onSubmit={handleSubmit} noValidate>
            <div className="form-group">
              <label htmlFor="img-url">URL de la Imagen en Amazon S3 *</label>
              <input
                type="url"
                id="img-url"
                className="form-control"
                placeholder="https://galeria-cloud-imagenes-2026.s3.us-east-1.amazonaws.com/infraestructura/Topologia.jpg"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="img-title">Título o Nombre *</label>
              <input
                type="text"
                id="img-title"
                className="form-control"
                placeholder="Ej: Diagrama de arquitectura VPC"
                value={titulo}
                onChange={(e) => setTitulo(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="img-category">Categoría *</label>
              <select
                id="img-category"
                className="form-control"
                value={categoria}
                onChange={(e) => setCategoria(e.target.value)}
                required
              >
                <option value="">Selecciona una categoría...</option>
                <option value="Infraestructura">Infraestructura</option>
                <option value="Backups">Backups</option>
                <option value="Seguridad">Seguridad</option>
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="img-user">Usuario Responsable</label>
              <input
                type="text"
                id="img-user"
                className="form-control"
                value={responsable}
                onChange={(e) => setResponsable(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label htmlFor="img-desc">Descripción *</label>
              <textarea
                id="img-desc"
                className="form-control"
                rows="4"
                placeholder="Detalla las especificaciones de esta imagen o diagrama..."
                value={descripcion}
                onChange={(e) => setDescripcion(e.target.value)}
                required
              />
            </div>

            <div style={{ display: "flex", gap: "1rem", justifyContent: "flex-end", marginTop: "1.5rem" }}>
              <a href="galeria.html" className="btn" style={{ backgroundColor: "var(--bg-card)" }}>
                Cancelar
              </a>
              <button type="submit" className="btn btn-primary" disabled={enviando}>
                {enviando ? "Guardando..." : "Guardar e Importar"}
              </button>
            </div>
          </form>
        </div>
      </main>
      <Footer />
    </>
  );
}

function DetalleView() {
  const [imagen, setImagen] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const id = params.get("id");

    if (!id) {
      setError("No se indicó el identificador de la imagen.");
      setCargando(false);
      return;
    }

    async function cargarDetalle() {
      try {
        const resp = await fetch(`${window.APP_CONFIG.apiBaseUrl}/imagenes/${id}`);
        if (!resp.ok) {
          throw new Error("Imagen no encontrada");
        }
        const data = await resp.json();
        setImagen(data);
      } catch (err) {
        setError("No se pudo obtener el detalle de la imagen desde la API.");
      } finally {
        setCargando(false);
      }
    }

    cargarDetalle();
  }, []);

  const iniciales = imagen?.responsable
    ? imagen.responsable
        .split(" ")
        .map((n) => n[0])
        .join("")
        .substring(0, 2)
        .toUpperCase()
    : "EP";

  return (
    <>
      <Navbar activePage="galeria" />
      <main className="main-container">
        <div style={{ marginBottom: "1rem" }}>
          <a href="galeria.html" style={{ color: "var(--accent-cyan)", fontWeight: 500 }}>
            &larr; Volver a la Galería
          </a>
        </div>

        {cargando && (
          <div className="status-box status-loading">Cargando detalle de la imagen...</div>
        )}

        {!cargando && error && (
          <div className="status-box status-error">{error}</div>
        )}

        {!cargando && !error && imagen && (
          <div className="detail-layout">
            <div className="detail-preview">
              <img src={imagen.url} alt={imagen.titulo} />
            </div>

            <div className="detail-info">
              <div>
                <span className="card-category">{imagen.categoria}</span>
                <h2 style={{ fontSize: "1.5rem", marginTop: "0.5rem" }}>{imagen.titulo}</h2>
              </div>

              <div className="info-block">
                <label>Descripción</label>
                <p>{imagen.descripcion}</p>
              </div>

              <div className="info-block">
                <label>Usuario Responsable</label>
                <div className="user-card-info" style={{ marginTop: "0.5rem" }}>
                  <div className="user-avatar">{iniciales}</div>
                  <div>
                    <strong>{imagen.responsable}</strong>
                    <div style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>
                      Rol: {window.APP_CONFIG.currentUser.rol}
                    </div>
                  </div>
                </div>
              </div>

              <div className="info-block">
                <label>Fecha de Carga</label>
                <p>{imagen.fecha}</p>
              </div>

              <div style={{ borderTop: "1px solid var(--border-color)", paddingTop: "1rem", display: "flex", flexDirection: "column", gap: "0.5rem" }}>
                <a
                  href={imagen.url}
                  target="_blank"
                  rel="noreferrer"
                  className="btn btn-primary"
                  style={{ width: "100%" }}
                >
                  Abrir / Descargar Imagen
                </a>
                <button
                  type="button"
                  className="btn btn-danger"
                  style={{ width: "100%" }}
                  onClick={() => alert("Acción reservada para el rol Administrador.")}
                >
                  Eliminar Recurso (Admin)
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
      <Footer />
    </>
  );
}

function UsuariosView() {
  const [usuarios] = useState([
    {
      id: 1,
      nombre: "Emilio Poveda",
      correo: "e.poveda@cloud.com",
      rol: "Administrador",
      activo: true
    },
    {
      id: 2,
      nombre: "María Fernanda Gómez",
      correo: "m.gomez@cloud.com",
      rol: "Operador",
      activo: true
    },
    {
      id: 3,
      nombre: "Carlos Andrés Salazar",
      correo: "c.salazar@cloud.com",
      rol: "Invitado",
      activo: false
    }
  ]);

  return (
    <>
      <Navbar activePage="usuarios" />
      <main className="main-container">
        <h2 className="page-title">Panel de Control de Usuarios</h2>

        <div className="table-responsive">
          <table className="custom-table">
            <thead>
              <tr>
                <th>Nombre Completo</th>
                <th>Correo Electrónico</th>
                <th>Rol Asignado</th>
                <th>Estado</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {usuarios.map((u) => (
                <tr key={u.id}>
                  <td><strong>{u.nombre}</strong></td>
                  <td>{u.correo}</td>
                  <td>
                    <span className="card-category">{u.rol}</span>
                  </td>
                  <td>
                    <span className={`status-badge ${u.activo ? "status-active" : "status-inactive"}`}>
                      {u.activo ? "Activo" : "Inactivo"}
                    </span>
                  </td>
                  <td>
                    <button
                      type="button"
                      className="btn"
                      style={{ padding: "0.3rem 0.6rem", fontSize: "0.8rem", backgroundColor: "var(--bg-card)" }}
                      onClick={() => alert(`Editando usuario: ${u.nombre}`)}
                    >
                      Editar
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </main>
      <Footer />
    </>
  );
}

window.AppViews = {
  LoginView,
  GaleriaView,
  SubirView,
  DetalleView,
  UsuariosView
};