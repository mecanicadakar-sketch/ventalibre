# Venta Libre App

Plataforma para que cada cliente cree su catálogo y reciba pedidos por WhatsApp. Cada cliente se registra con su email y clave, tiene su propia tienda (`tudominio.com/t/nombre-de-la-tienda`) y un límite de productos según su plan. Vos administrás todo desde `/admin`.

| Plan | Precio | Productos | Fotos por producto |
|---|---|---|---|
| Gratis | Gs. 0 | hasta 10 | 3 |
| Emprendedor | Gs. 99.000 /mes | hasta 100 | 10 |
| Empresario | Gs. 199.000 /mes | ilimitados | 30 |

Los límites están en `lib/plans.js` y se aplican en el servidor, no se pueden saltar desde el navegador.

## Qué incluye

- Registro e ingreso con email y clave (claves guardadas con bcrypt, sesión por cookie segura).
- Tienda pública para celular: buscador, categorías, variantes, stock, carrito y envío del pedido por WhatsApp.
- Cada pedido queda registrado en el panel del cliente (pendiente, entregado, cancelado).
- Panel del cliente: productos, categorías, pedidos, datos de la tienda, enlace, QR y uso de su plan.
- Panel de administrador (`/admin`): lista de clientes, cambio de plan, suspender o reactivar cuentas, ingreso mensual estimado.

## Puesta en marcha (GitHub + Vercel + Neon)

### 1. Base de datos en Neon
1. Creá un proyecto en https://neon.tech.
2. Abrí **SQL Editor**, pegá todo el contenido de `schema.sql` y ejecutalo.
3. Copiá la **connection string** (Dashboard > Connect). Es tu `DATABASE_URL`.

### 2. Subir a GitHub
```bash
git init
git add .
git commit -m "Venta Libre App"
git branch -M main
git remote add origin https://github.com/TU-USUARIO/venta-libre-app.git
git push -u origin main
```

### 3. Publicar en Vercel
1. En https://vercel.com elegí **Add New > Project** e importá el repositorio.
2. Antes de desplegar, cargá estas **Environment Variables**:

| Variable | Valor |
|---|---|
| `DATABASE_URL` | la cadena de conexión de Neon |
| `JWT_SECRET` | una clave larga y secreta (mínimo 32 caracteres). Generala con `openssl rand -base64 32` |
| `ADMIN_EMAILS` | tu email (si son varios, separados por coma) |
| `NEXT_PUBLIC_SUPPORT_WHATSAPP` | tu WhatsApp con código de país, sin signos (ej: `595981123456`) |

3. Tocá **Deploy**.

### 4. Primer uso
1. Entrá a tu sitio, tocá **Crear mi catálogo** y registrate con el mismo email que pusiste en `ADMIN_EMAILS`.
2. Entrá a `/admin` (o al botón **Admin** de tu panel). Ahí ves a todos los clientes y cambiás su plan.

## Cómo manejás los planes
El cobro es manual: el cliente te escribe por WhatsApp (el botón “Quiero cambiar de plan” abre ese chat), te paga, y vos le cambiás el plan en `/admin`. Si bajás a un cliente a un plan con menos productos de los que ya tiene, conserva sus datos pero no puede agregar más, y su tienda pública muestra solo los primeros productos que entran en el límite.

## Para desarrollar en tu computadora
```bash
npm install
cp .env.example .env.local   # completá los valores
npm run dev
```

## Cosas a tener en cuenta
- Las fotos se guardan dentro de la base de datos (reducidas a 720 px). Alcanza para empezar; si tenés muchos clientes conviene pasarlas a Vercel Blob o Cloudinary.
- No hay recuperación de clave por email ni confirmación de email todavía.
- No hay límite de intentos de ingreso; antes de abrirlo a mucha gente conviene agregarlo.
- No está implementado: dominio propio por cliente, carga por Excel, estadísticas de visitas y cobro con tarjeta.
