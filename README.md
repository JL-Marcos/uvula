# Úvula · montaje editable

Visualizador 3D para planificar la instalación *Úvula*: galería, taller contiguo, filtro de membranas, luces, cojines y proyección. Funciona en el navegador con A-Frame / three.js.

## Abrir en Windows
Necesita Python 3. Descarga el repositorio, descomprímelo y haz doble clic en `ABRIR_MONTAJE.bat`.

## Controles
- **Computador:** W A S D o flechas para caminar, Mayús para ir más rápido, arrastrar para mirar. En **Mover**, arrastra los objetos.
- **Teléfono:** palanca para caminar, un dedo para mirar.

## Video
El video que se proyecta en el montaje es una **maqueta de montaje** de la obra de **Emilia Duclos**, incluido en este repositorio con su autorización (`sandbox/media/maqueta_4_web.mp4`). Es material de la artista: no es parte de la licencia MIT del código y no se puede reutilizar sin su permiso. Si necesitas una versión de mayor resolución, copia el archivo como `sandbox/media/maqueta_4_1024x576.mp4`.

## Editar el código
La versión con que abre está en `sandbox/_fuente/version_base.json`: es una exportación del montaje.

`sandbox/montaje.html` se genera con `python sandbox/_fuente/construir_montaje.py`, a partir de `sandbox/index.html` y los módulos de `sandbox/_fuente/`.

## Audio
Botón **Audio**: 2 FBT X-PRO 112A, 1 X-SUB 115SA, cableado con largos, cobertura y eco estimado de la sala (fórmula de Eyring con absorciones de tabla; no es una medición). En el panel se puede poner un velo de tela a las cajas y al sub.

## Límites
Luz, transparencia y telas son visuales, no medidas. La planta viene del plano; las alturas y ventanas del taller son supuestas.

## Créditos
Personas: Microsoft Rocketbox, licencia MIT (`LICENCIA_PERSONAS.txt`). A-Frame: licencia MIT. Video: Emilia Duclos (maqueta de montaje, con su autorización).
