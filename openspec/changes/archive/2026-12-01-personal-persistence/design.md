## Context
Repositorio público, petición de acceso directo sin login.
## Goals / Non-Goals
Dashboard inmediato y registros aislados por navegador. No cuentas ni sincronización entre dispositivos.
## Decisions
Cookie aleatoria de 256 bits, HttpOnly, SameSite Lax y Secure en HTTPS. Solo hash como providerSubject; identidad Prisma propia, conservando relaciones y consultas por propietario. Proxy inicializa cookie antes de entrar; mutaciones sin cookie válida se rechazan.
## Risks / Trade-offs
Eliminar la cookie o cambiar navegador inicia otro historial. URL pública permite estudiar a otros visitantes, pero no acceder a registros ajenos. No se eliminan registros anteriores.
