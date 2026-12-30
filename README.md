# Mi libro de plantas

Una enciclopedia de 147 plantas de Buenos Aires para completar con fotos propias. Funciona en el celular, sin internet después de la primera carga, y las fotos nunca salen del teléfono.

El reconocimiento puede equivocarse: no sirve para decidir si una planta es comestible o segura.

## Créditos
- Encoder: [MobileNetV4-Hybrid-M de Pl@ntNet](https://huggingface.co/PlantNet/mobilenetv4-hybrid-m-plantclef2024), Apache 2.0 (`LICENSE-encoder.txt`). Modificado: sin su última capa, pesos en media precisión y una capa final nueva.
- Motor: ONNX Runtime Web (MIT). Tipografías: Grandstander, Andika y Playwrite Argentina (OFL).
- Fotos de ejemplo: iNaturalist, licencias Creative Commons, muchas de uso no comercial. La autoría de cada una está en la app: Índice → Para los grandes.
