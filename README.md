# FrontMangoVision — Frontend del Sistema MangoVision

Aplicación web React (UI) del sistema de reconocimiento de enfermedades del Mango Kent.

- **Backend (API + modelo IA):** https://github.com/DannielMorillas/BackMangoVision
- **Cliente:** ARA Export S.A.C. — Casma / Trujillo, Perú
- **Universidad:** Universidad Privada Antenor Orrego — Facultad de Ingeniería

---

## Stack técnico

| Capa | Tecnología | Versión |
|---|---|---|
| UI | React + TypeScript | React 19 |
| Bundler / dev server | Vite | 6.x |
| Estilos | Tailwind CSS | 4.x |
| Routing | React Router | 7.x |
| Iconos | lucide-react | latest |
| Tests | Vitest + @testing-library/react | 2.x |

## Cómo levantar el frontend

```powershell
# Si npm devuelve UNABLE_TO_VERIFY_LEAF_SIGNATURE (antivirus inspeccionando TLS):
$env:NODE_OPTIONS = "--use-system-ca"

cd frontend
npm install

# Dev server (proxy /api -> http://localhost:8000)
npm run dev
# Abrir http://localhost:5173

# Tests
npm test
```

> El backend debe estar corriendo en `localhost:8000` (ver [BackMangoVision](https://github.com/DannielMorillas/BackMangoVision) para instrucciones).

## Estructura

```
frontend/
├── src/
│   ├── pages/          LandingPage, LoginPage, DashboardPage, AdminUsersPage, Forgot/Reset
│   ├── components/     Navbar, Footer, DiseaseCard, ProtectedRoute
│   ├── hooks/          AuthContext (estado de sesión + JWT)
│   ├── services/       api.ts, auth.ts, admin.ts, diseases.ts
│   ├── types/          disease.ts, user.ts
│   └── test/           setup.ts, render.tsx (helper con AuthProvider + MemoryRouter)
├── public/
├── index.html
├── vite.config.ts
└── vitest.config.ts
```

## Estado actual (Sprint 1 cerrado)

| Test suite | Cantidad | Estado |
|---|---|---|
| LandingPage (HU-001, HU-002, HU-003) | 6 | ✅ |
| LoginPage (HU-004, HU-005, HU-006 link) | 4 | ✅ |
| ProtectedRoute (HU-005, HU-007) | 5 | ✅ |
| DiseaseCard | 3 | ✅ |
| **Total** | **18** | **✅** |

## Equipo

| Miembro | Rol Scrum |
|---|---|
| Walter Cueva Chávez | Portfolio Manager / Asesor |
| Patrick Isla | Product Owner / Investigador Principal / Dev |
| Daniel Fabian Morillas Chamache | Project Manager |
| Johan Jhosep Juares Olano | Scrum Master |
