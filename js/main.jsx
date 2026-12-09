(function () {
  const page = document.body.dataset.page;
  const rootEl = document.getElementById("root");
  if (!rootEl) return;

  const viewsMap = {
    login: window.AppViews.LoginView,
    galeria: window.AppViews.GaleriaView,
    subir: window.AppViews.SubirView,
    detalle: window.AppViews.DetalleView,
    usuarios: window.AppViews.UsuariosView
  };

  const SelectedView = viewsMap[page] || window.AppViews.LoginView;
  const root = ReactDOM.createRoot(rootEl);
  root.render(<SelectedView />);
})();