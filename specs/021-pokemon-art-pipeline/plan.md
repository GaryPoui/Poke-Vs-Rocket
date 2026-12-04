# Plan de integración de sprites

- Crear un registro tipado con la URL que Vite genera para cada PNG o WebP seleccionado. Agregar el Lapras alternativo de SpectrumStars y documentar su licencia por archivo.
- Cargar las texturas en Phaser junto a los emblemas existentes, ajustar el tamaño proporcionalmente y actualizar la textura según el snapshot.
- Reutilizar los sprites en retratos de React y mostrar sus créditos cuando exista una entrada.
- Usar la hoja comunitaria de Lapras para verificar el fotograma, la escala, los créditos y el caso de error. Confirmar su inclusión en el precache con el build de Vite.
