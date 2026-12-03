# Registro de herramientas y skills

Verificación del 03/12/2026 en Windows.

| Herramienta | Versión o ubicación | Estado |
| --- | --- | --- |
| Git | 2.52.0.windows.1 | Ejecutado |
| GitHub CLI | 2.93.0 | GaryPoui verificado. La terminal recuperó acceso y creó el repositorio público independiente |
| Node.js | 22.17.1 | Ejecutado. Supera el mínimo general documentado de Vite para la rama 22 |
| npm / pnpm | 11.12.1 / 11.5.2 | Ejecutados |
| Codex CLI | 0.173.0 | Ejecutado con advertencia de escritura en el directorio global |
| Python | 3.11.9 según Specify | Disponible para Specify. `python` en PATH es un alias de WindowsApps |
| uv / Specify | uv ausente del PATH. Specify 1.2.3 en `%USERPROFILE%/.local/bin/specify.exe` | Specify inicializó el proyecto sin red. La consulta de v1.4.7 por Git remoto falló |
| Chrome / Edge | Ejecutables presentes en Program Files | Detectados |
| Firebase CLI / Vercel CLI / Aseprite / ImageMagick | Ausentes de PATH | Por verificar en sus fases |
| TypeScript | 5.9.3 | Instalado desde la caché con lockfile y comprobación estricta |
| React / Vite / Vitest / Playwright | 19.3.1 / 8.4.1 / 5.1.2 / 1.65.2 | Instalados con lockfile. Build y pruebas verificadas en Node 22.17.1 y Chromium |
| Phaser | 4.2.1 | Instalado y verificado en Chromium con el adaptador de Canvas |

| Skill o paquete | Fuente y versión | Licencia | Ruta y estado | Uso |
| --- | --- | --- | --- | --- |
| Flujos de Specify | [GitHub Spec Kit 1.2.3](https://github.com/github/spec-kit/tree/v1.2.3) | MIT | `.agents/skills/speckit-*`. Diez skills generadas y verificadas | Constitution, Specify, Clarify, Plan, Checklist, Tasks, Analyze, Implement y utilidades |
| skill-installer | Distribución de Codex | Licencia de la instalación local | `~/.codex/skills/.system/skill-installer/SKILL.md`. Disponible y leída | Revisión de procedencia e instalación |
| Game Setup and Config | [Phaser v4.2.1](https://github.com/phaserjs/phaser/tree/v4.2.1/skills/game-setup-and-config) · `41be1e4` | MIT | Instalación verificada en `~/.codex/skills/phaser4-game-setup/SKILL.md` con copia de LICENSE.md. Descubrimiento en una sesión nueva | Inicialización, renderizador, escalado y ciclo de escena |
| Phaser 2D Game | [OpenAI Game Studio](https://github.com/openai/plugins/blob/main/plugins/game-studio/skills/phaser-2d-game/SKILL.md) · main consultado | Por verificar para redistribución del paquete | SKILL.md consultado. Dependencias internas en el mismo plugin. Instalación pendiente | Escenas delgadas, límites del motor y HUD |
| Game UI Frontend / Sprite Pipeline | [OpenAI Game Studio](https://github.com/openai/plugins/tree/main/plugins/game-studio/skills) · main consultado | Por verificar | Candidatas. Revisar referencias y commit antes de instalar | UI táctil, atlas, animaciones |
| Game Creation Agents | [Tencent](https://github.com/Tencent/Game-Creation-Agents) · catálogo consultado | Licencia del repositorio por verificar para cualquier componente extraído | Evaluado como pipeline externo. Sin instalación | Método de QA de juegos web como referencia |
| MengTo Skills | [Repositorio](https://github.com/MengTo/Skills) · catálogo consultado | Por verificar por skill | Evaluado. Sin instalación | Complemento de UI si ofrece cobertura específica |
| Awesome Gamedev Agent Skills | [Repositorio](https://github.com/gamedev-skills/awesome-gamedev-agent-skills) · catálogo consultado | Por verificar por skill | Evaluado. Sin instalación | Identificar recetas concretas para Phaser y pruebas |
| Firebase Auth, Firestore y auditoría de reglas | Plugin Firebase local 1.2.0 | Distribución del plugin instalado | Disponibles en el catálogo del entorno. Aplicación prevista para fase 5 | Auth, persistencia remota y validación de reglas |

La instalación de Phaser Game Setup usó el helper documentado y un commit fijo. La carpeta elegida contiene el SKILL.md, sin instalador propio. Las referencias a otras skills pueden consultarse en el repositorio upstream. GitHub devolvió 404 al consultar una licencia raíz para OpenAI Game Studio, que sigue como referencia.
