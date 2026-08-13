# Proyecto: Fulton Safe Django

## Arquitectura
- **Django**: Backend, plantillas y ORM (SQLite en dev, PostgreSQL planificado para prod).
- **Frontend**: Django Templates con Vanilla JS y CSS custom (Vanguard Design System).
- **Apps**:
  - `store`: Catálogo, carrito, checkout público.
  - `dashboard`: Panel interno para control de pedidos y gastos (KPIs).
  - `users`: Modelo de usuario personalizado (AbstractUser).

## Reglas de Desarrollo
1. **Separación de Responsabilidades**:
   - `dashboard/models.py` maneja las entidades internas y de negocio (Order, Expense).
   - `store/models.py` maneja los productos públicos (Product, Category).
2. **Estilos y Diseño (Vanguard)**:
   - Usa siempre el sistema de diseño provisto en `frontend/static/store/css/styles.css`.
   - Elementos comunes: `.wrap`, `.page-header`, `.reveal`, `.cards`, `.card`, `.btn primary/secondary/ghost`.
3. **Variables de Entorno**:
   - Para configuración de entornos, usar `.env` y `python-decouple`.
4. **URLs y Rutas**:
   - `store`: `/`
   - `dashboard`: `/dashboard/`
   - `admin`: `/admin/` (Portal de empleados Fulton Safe)
