# Alfa y Omega Noticias

Portal digital de noticias y acceso rápido publicado con **GitHub Pages**.

- **Sitio web en vivo:** https://wiki-app-tech.github.io/alfa-y-omega-noticias/

## Características

- Portada editorial con noticia destacada, ranking de **Lo más leído** y cinta de **Último momento**.
- Navegación por secciones (`Locales`, `Nacionales`, `Economía`, `Tecnología`, `Cultura`, `Deportes`) y buscador instantáneo.
- Tarjetas de **Acceso rápido** configurables (pueden apuntar a secciones internas o a enlaces externos como radio en vivo, YouTube, WhatsApp o redes sociales).
- Modal de lectura completa con enlace compartible (`#noticia/<id>`), modo claro/oscuro y lista local de noticias guardadas.

## Cómo publicar o editar noticias

Todo el contenido del portal se administra desde [`data/noticias.json`](data/noticias.json). Puedes editarlo directamente desde GitHub:

1. Abre `data/noticias.json` y haz clic en el ícono del lápiz (**Edit this file**).
2. Agrega un nuevo bloque al inicio de la lista `"noticias"`:

```json
{
  "id": "mi-nueva-noticia",
  "titulo": "Título de la noticia",
  "bajada": "Resumen breve que aparece en la portada.",
  "categoria": "Locales",
  "autor": "Redacción Alfa y Omega",
  "fecha": "2026-12-29",
  "lectura": "3 min",
  "destacada": true,
  "masLeida": true,
  "imagen": "",
  "temaVisual": "editorial-navy",
  "etiquetas": ["Actualidad"],
  "contenido": [
    "Primer párrafo de la noticia.",
    "Segundo párrafo de la noticia."
  ]
}
```

3. Guarda los cambios (**Commit changes**) y GitHub Pages actualizará el sitio automáticamente en pocos segundos.

## Agregar enlaces externos en Acceso Rápido

En la sección `"accesosRapidos"` de `data/noticias.json`, puedes agregar enlaces directos (por ejemplo, a una transmisión en vivo o red social) usando `"accion": "url"`:

```json
{
  "titulo": "Radio en Vivo",
  "descripcion": "Escuchá nuestra transmisión online.",
  "icono": "link",
  "accion": "url",
  "valor": "https://tu-enlace-aqui.com"
}
```
