# Plan · Fundación

**Rama** docs/preproduccion · **Spec** [fundación](spec.md)

## Resumen

Configurar Git y Specify en el directorio del proyecto, preservar el traspaso en el directorio padre y habilitar pruebas de documentación sin credenciales. Revisar el remoto antes de publicar.

## Contexto técnico y constitución

Git local, PowerShell, Node 22 y Specify 1.2.3. El diseño de ramas y la política de assets se verifican con Git y revisión del árbol. El trabajo queda dentro del espacio independiente y excluye material de transferencia y claves.

## Fases

1. Crear Git con main y development. Inicializar Spec Kit y completar la constitución.
2. Preparar README, licencia propia, registro de assets, documentación y memorias. Añadir pruebas de coherencia y CI.
3. Confirmar una sesión de GaryPoui, consultar existencia y visibilidad. Crear el repositorio solo si no existe, establecer origin y verificar referencias remotas tras publicar.