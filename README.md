# Explorador botánico

Enciclopedia de 450 plantas que crecen en la Argentina, nativas y de todo el mundo, y álbum para registrar las que uno encuentra, con sus propias fotos. Funciona en el celular, sin internet después de la primera carga, y las fotos nunca salen del teléfono.

El reconocimiento puede equivocarse: no sirve para decidir si una planta es comestible o segura.

## Créditos
- Encoder: [MobileNetV4-Hybrid-M de Pl@ntNet](https://huggingface.co/PlantNet/mobilenetv4-hybrid-m-plantclef2024), Apache 2.0 (`LICENSE-encoder.txt`). Modificado: sin su última capa, pesos en media precisión y una capa final nueva.
- Motor: ONNX Runtime Web (MIT). Tipografías: National Park, Alegreya, Alegreya Sans y Playwrite Argentina (OFL).
- Capa final entrenada con fotos Creative Commons de la comunidad de iNaturalist.
- Foto de cada planta en la enciclopedia: comunidad de iNaturalist, con licencias Creative Commons. Autor, enlace y licencia de cada una en `FOTOS.md`.
