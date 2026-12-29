# App de armario digital y creación de outfits con inteligencia artificial

La aplicación encaja en el concepto de **Digital Wardrobe (armario digital) + AI Outfit Planner (planificador de conjuntos con inteligencia artificial)**.

La idea sería que el usuario digitalice su armario físico utilizando la cámara del móvil, creando un escaparate personal de todas sus prendas de vestir. A partir de ahí, podría construir conjuntos manualmente o dejar que la inteligencia artificial genere combinaciones utilizando las prendas que realmente posee.

Es un proyecto especialmente interesante para desarrollar con **React Native y Expo**, porque combina gestión de imágenes, cámara, interfaces interactivas, inteligencia artificial y almacenamiento en la nube.

> Las imágenes son referencias visuales equivalentes a las de la investigación original; están enlazadas a recursos externos y pueden variar o dejar de estar disponibles. No constituyen diseños definitivos de la app.

## 1. Concepto visual de la aplicación

### Armario digital

![Armario digital — catálogo de prendas](https://whering.co.uk/_next/static/media/popup-wardrobe.f1e9faf9.webp) [Fuente](https://whering.co.uk/outfit-maker-apps)

Catálogo personal de prendas organizadas por categorías.

### Constructor de outfits

![Constructor de outfits — canvas de Whering](https://www.puttogether.world/screenshots/competitors/whering-daily-outfit-app-screen.png) [Fuente](https://www.puttogether.world/guides/digital-closet/whering-vs-puttogether-2026)

Composición visual de diferentes prendas.

### Escáner de prendas

![Escáner de prendas — eliminación de fondo](https://a.storyblok.com/f/191576/1440x788/7e4920df23/openwardrobe-4.webp) [Fuente](https://www.photoroom.com/customer-stories/openwardrobe)

Transformación de fotografías en imágenes de catálogo.

### Estilista con IA

![Estilista con IA — Acloset](https://www.slidez.social/_next/image?q=75&url=%2Fblog-acloset.jpg&w=1920) [Fuente](https://www.slidez.social/blog/best-outfit-planner-apps-2026)

Recomendaciones personalizadas de conjuntos.

## 2. Funcionalidades principales

### 2.1. Escáner inteligente de prendas

Esta sería una de las funcionalidades más importantes. El usuario no debería tener que rellenar manualmente un formulario cada vez que quiera añadir una prenda.

| Fotografía original (referencia) | Resultado de catálogo (referencia) |
| --- | --- |
| ![Polo blanco fotografiado sobre madera](https://media.karousell.com/media/photos/products/2026/1/9/lacoste_by_peter_saville_white_1767968753_efef2bd0.jpg) [Fuente](https://www.carousell.ph/p/lacoste-x-peter-saville-white-polo-shirt-1414584488/) | ![Polo blanco aislado para catálogo](https://www.jcrew.com/s7-img-facade/CF936_WT0002?crop=0%2C0%2C1360%2C0&hei=1700) [Fuente](https://factory.jcrew.com/p/mens/categories/clothing/polos/pique-polos/flex-piqueacute-polo-shirt/CF936) |

*Estos dos ejemplos son prendas distintas y sirven para ilustrar el concepto, no representan un procesamiento real de la misma fotografía. En el ejemplo de Photoroom de la sección 1 se muestra una comparación real de antes y después.*

**Prenda detectada automáticamente**

| Atributo | Valor |
| --- | --- |
| Nombre | Polo blanco |
| Categoría | Parte superior |
| Subcategoría | Polos |
| Color | Blanco |
| Estilo | Smart casual |
| Temporada | Primavera / Verano |
| Patrón | Liso |

**✓ Guardar en mi armario**

*Ejemplo conceptual de la interfaz.*

El flujo de procesamiento sería el siguiente:

```mermaid
flowchart TD
    A["Capturar fotografía<br/>Cámara o galería del móvil"]
    B["Visión artificial<br/>Identificar y clasificar la prenda"]
    C["Procesamiento IA<br/>Eliminar fondo y mejorar imagen"]
    D["Confirmación del usuario<br/>Revisar imagen y atributos detectados"]
    E["Guardar prenda<br/>Base de datos y almacenamiento de imágenes"]
    A --> B
    A --> C
    B --> D
    C --> D
    D --> E
```

Un detalle importante: no utilizaría inicialmente IA generativa para recrear completamente la prenda. Podría modificar su color, textura, logotipo o forma. Utilizaría segmentación de imágenes para conservar la prenda real y obtener un PNG transparente.

### 2.2. Armario digital

El armario sería el escaparate principal de la aplicación.

**Mi armario** — 128 prendas · Ejemplo de interfaz

**Filtros:** Todas · Superior · Inferior · Calzado

| | | |
| --- | --- | --- |
| ![Camiseta blanca](https://goodink.com/cdn/shop/files/5001_STAPLE_TEE_WHITE__92677.jpg?v=1736536948&width=1946) **Camiseta blanca** | ![Jersey beige](https://workman.jp/img/goods/15/47606_c5.jpg) [Fuente](https://workman.jp/shop/g/g2300047606226/) **Jersey beige** | ![Vaqueros](https://www.mcs.com/cdn/shop/files/MCS-Jeans-Uomo-12MDM200-03202-739_1_e2f60723-463f-4fae-bd34-ca976d59aca3.jpg?v=1742380975) [Fuente](https://www.carbiderelatedtech.com/?a=96766439031520) **Vaqueros** |
| ![Chinos negros](https://www.jcrew.com/s7-img-facade/CO401_BK0001) [Fuente](https://factory.jcrew.com/p/mens/categories/clothing/pants-and-khakis/athletic-slim/athletic-slim-fit-original-chino-pant/CO401?srsltid=AfmBOoqF4ECI15OcUtEbbgx_E6SwD200wQvz-HBJMvRqlD5UZayr18uD) **Chinos negros** | ![Chaqueta verde](https://images.rawpixel.com/image_social_square/cHJpdmF0ZS9sci9pbWFnZXMvd2Vic2l0ZS8yMDI1LTA5L3NyLWltYWdlLTA0MDcyNS1wYTE4LXMtNTY1LmpwZw.jpg) [Fuente](https://www.rawpixel.com/image/21923405/olive-green-bomber-jacket-fashion) **Chaqueta verde** | ![Zapatillas blancas](https://uniformstandard.com/cdn/shop/files/Series1_Mens_TripleWhite_2.jpg?v=1754344208&width=2000) [Fuente](https://uniformstandard.com/collections/series-1) **Zapatillas blancas** |
| ![Reloj](https://www.matteblackonline.com/cdn/shop/products/product-image-967117460_grande.jpg?v=1571708586) [Fuente](https://www.matteblackonline.com/) **Reloj** | ![Gafas](https://images.squarespace-cdn.com/content/v1/5e891a71e0a806643dde9a8b/1587673901897-WKW5D6Q0PLQBCXUUIR60/Keeryn%2BBlack%2BFront.png) [Fuente](https://thisisheritage.co/) **Gafas** | ![Cinturón](https://cdn.shopify.com/s/files/1/0730/0929/9798/files/Anderson_sBrownSaddleLeather30mmBeltFeature.png?v=1699446704) [Fuente](https://baltzar.com/en-us/products/brown-saddle-leather-30mm-belt) **Cinturón** |

Las categorías deberían ser jerárquicas:

| Categoría | Subcategorías |
|---|---|
| Parte superior | Camisetas, camisas, polos, jerseys |
| Parte inferior | Vaqueros, pantalones, shorts, faldas |
| Abrigos | Chaquetas, blazers, abrigos |
| Prendas completas | Vestidos, monos |
| Calzado | Zapatillas, botas, zapatos, sandalias |
| Accesorios | Relojes, cinturones, gafas, bolsos |
| Ropa deportiva | Camisetas técnicas, mallas, chándales |

Además, permitiría filtrar por colores, marcas, temporadas, estilos, favoritos y frecuencia de uso.

### 2.3. Constructor de outfits

Esta sería la segunda gran funcionalidad de la aplicación.

El usuario dispondría de un lienzo interactivo (canvas) en el que podría arrastrar prendas de su armario y construir composiciones libremente, similar a un editor de diseño.

| Smart casual | Streetwear |
| --- | --- |
| ![Outfit smart casual](https://static.ticimax.cloud/cdn-cgi/image/width%3D-%2Cquality%3D99/30422/uploads/urunresimleri/buyuk/beyaz-gomlek-bej-pantolon-ayakkabi-kom-ed9-39.jpg) [Fuente](https://www.klaskombin.com/beyaz-gomlek-bej-pantolon-ayakkabi-kombin1) | ![Outfit streetwear](https://media.gq.com/photos/5679869cbc00c1ec1f13fcf2/master/w_1600%2Cc_limit/Spiegel_uniform.jpg) [Fuente](https://www.gq.com/story/evan-spiegel-airport-style) |

| Formal | Verano |
| --- | --- |
| ![Outfit formal](https://www.gogentleman.com/wp-content/uploads/2025/11/building-your-capsule-wardrobe-the-gentlemans-essentials.jpg) [Fuente](https://www.gogentleman.com/guide/building-your-capsule-wardrobe-the-gentlemans-essentials/) | ![Outfit de verano](https://images.squarespace-cdn.com/content/v1/57baef93cd0f68daca6084ae/0b7971d5-0ce4-4e62-8d5f-13063f24157e/mens%2Bcapsule%2Bwardrobe%2Bsummer.jpg) [Fuente](https://www.pivotimage.com/blog/capsule-wardrobe-guide-for-men) |

El editor debería permitir:

- Drag and drop de prendas.
- Rotación y escalado.
- Posicionamiento libre.
- Gestión de capas (z-index).
- Sustitución rápida de una prenda.
- Deshacer y rehacer cambios.
- Guardar y duplicar outfits.
- Exportar el conjunto como imagen.
- Compartir en redes sociales.
- Solicitar mejoras del conjunto a la IA.

Técnicamente, no necesitas generar una nueva imagen con IA cada vez que se crea un outfit. Puedes renderizar las imágenes transparentes de las prendas dentro del canvas y guardar sus coordenadas, rotaciones y dimensiones en la base de datos.

Esto reduce considerablemente los costes.

## 3. Integración de inteligencia artificial

Dividiría la inteligencia artificial en cinco servicios independientes, en lugar de depender de un único modelo para todo.

| Servicio IA | Responsabilidad | Tecnología recomendada |
|---|---|---|
| AI Vision | Reconocimiento de prendas | [OpenAI](https://platform.openai.com/docs/) o [Gemini](https://ai.google.dev/) |
| AI Background Removal | Eliminación del fondo | [Photoroom](https://www.photoroom.com/api) |
| AI Image Enhancement | Mejora visual de prendas | [Photoroom](https://www.photoroom.com/api) o [GPT Image](https://platform.openai.com/docs/guides/image-generation) |
| AI Stylist | Generación de outfits | [OpenAI](https://platform.openai.com/docs/) o [Gemini](https://ai.google.dev/) |
| AI Virtual Try-On | Probador virtual | [FASHN AI](https://fashn.ai/) |

### 3.1. Reconocimiento y clasificación de prendas

Utilizaría la API de OpenAI con capacidades de visión y Structured Outputs para obtener un JSON con una estructura predefinida. Esto permite integrar directamente el resultado con TypeScript y Zod.

Por ejemplo, al fotografiar una camisa, la IA devolvería:

```json
{
  "name": "Camisa Oxford azul",
  "category": "tops",
  "subcategory": "shirts",
  "colors": [
    {
      "name": "Light Blue",
      "hex": "#ADD8E6"
    }
  ],
  "pattern": "solid",
  "material": "cotton",
  "styles": [
    "casual",
    "smart-casual"
  ],
  "seasons": [
    "spring",
    "summer",
    "autumn"
  ],
  "occasions": [
    "work",
    "daily",
    "dinner"
  ],
  "fit": "regular",
  "formality": 6
}
```

Los atributos que no puedan determinarse visualmente, como el material exacto o la marca, deberían quedar pendientes de confirmación por el usuario.

Documentación: [OpenAI Vision](https://platform.openai.com/docs/guides/images-vision) y [Structured Outputs](https://platform.openai.com/docs/guides/structured-outputs).

### 3.2. Generación de imágenes de catálogo

Existen varias alternativas para conseguir que las prendas tengan una apariencia profesional.

#### Photoroom API

![Ejemplo de procesamiento con Photoroom](https://a.storyblok.com/f/191576/1599x900/a65c498304/emmaus_before_after_m_.webp) [Fuente](https://www.photoroom.com/customer-stories/label-emmaus)

[Photoroom API](https://www.photoroom.com/api)

Mi primera elección. Elimina fondos, recorta, redimensiona, mejora la iluminación y permite crear imágenes de catálogo.

**Desde $0,02 por imagen**, según la referencia de precios de la investigación original.

Dispone de entorno sandbox para pruebas.

#### Remove.bg API

![Ejemplo ilustrativo de eliminación de fondo](https://pub-6bb387ba58a84f2bbf46a12fbddd6484.r2.dev/reddit%20t%20shirt%20design%20remove%20background_features.webp) [Fuente](https://www.removedo.com/blog/reddit-t-shirt-design-remove-background)

[Remove.bg API](https://www.remove.bg/api)

Alternativa especializada en eliminar fondos con una integración sencilla mediante REST.

#### FASHN AI

![Ejemplo de fotografía de moda de FASHN](https://fashn.ai/_next/image?q=98&url=https%3A%2F%2Fstatic.fashn.ai%2Fwebsite%2Fposts%2Fresults-w0m097.png&w=1920) [Fuente](https://fashn.ai/blog/instant-upgrade-to-your-print-on-demand-shop-create-unique-on-model-photos)

[FASHN AI](https://fashn.ai/)

Especializada en moda. Permite generar imágenes de catálogo, modelos y probadores virtuales.

#### OpenAI GPT Image

![Referencia de fotografía de catálogo con IA (GhostFit, no una demostración verificada de GPT Image)](https://ghostfit.co/assets/feature-3d-KV0Br4Ss.jpg) [Fuente](https://ghostfit.co/)

[OpenAI GPT Image](https://platform.openai.com/docs/guides/image-generation)

Para ediciones más complejas, como mejorar la presentación de una prenda o generar fotografías creativas.

Photoroom ofrece eliminación de fondo por $0,02 y procesamiento avanzado por $0,10 por llamada, según la operación y el plan, de acuerdo con la investigación original. Consulta los [precios de Photoroom API](https://www.photoroom.com/api/pricing) antes de presupuestar la aplicación, ya que las tarifas pueden cambiar.

También existe la posibilidad de alojar modelos propios de segmentación de imágenes.

## Enlaces de referencia

- [React Native](https://reactnative.dev/)
- [Expo](https://docs.expo.dev/)
- [Expo Camera](https://docs.expo.dev/versions/latest/sdk/camera/)
- [Expo Image Picker](https://docs.expo.dev/versions/latest/sdk/imagepicker/)
- [React Native Skia](https://shopify.github.io/react-native-skia/)
- [React Native Gesture Handler](https://docs.swmansion.com/react-native-gesture-handler/)
- [OpenAI — visión](https://platform.openai.com/docs/guides/images-vision)
- [OpenAI — Structured Outputs](https://platform.openai.com/docs/guides/structured-outputs)
- [OpenAI — generación de imágenes](https://platform.openai.com/docs/guides/image-generation)
- [Gemini — comprensión de imágenes](https://ai.google.dev/gemini-api/docs/image-understanding)
- [Gemini — salida estructurada](https://ai.google.dev/gemini-api/docs/structured-output)
- [Photoroom API](https://www.photoroom.com/api)
- [Remove.bg API](https://www.remove.bg/api)
- [FASHN AI](https://fashn.ai/)
- [Whering](https://whering.co.uk/)
- [Acloset](https://www.acloset.app/)
- [Indyx](https://www.myindyx.com/)

