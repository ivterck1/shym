# Mantenimiento de recursos del sitio

No se necesita Node ni Python en el servidor de producción: sube los archivos CSS y las miniaturas ya generados.

## Si modificas clases Tailwind de HTML o JS

```bash
npm ci
npm run build:css
```

Versiona los CSS generados en `css/tailwind-*.min.css`. Actualiza su parámetro `?v=` en los HTML cuando cambie el CSS. Las clases Tailwind nuevas deben aparecer completas (no construirse dinámicamente), o añadirse a la configuración de la página correspondiente.

## Si agregas, reemplazas o quitas una foto del casting

```bash
python -m pip install Pillow
npm run build:thumbs
```

Versiona también los archivos modificados en `img/thumbs/`. Quita los IDs correspondientes de la lista del catálogo en `js/site.js` cuando retires un perfil. Las miniaturas son recursos derivados de los originales: recompílalas cuando cambien para evitar mostrar fotos antiguas. Al ampliar una foto el sitio sigue usando la imagen original.
