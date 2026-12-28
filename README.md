# Úvula · montaje editable

Visualizador 3D para planificar la instalación *Úvula*: galería, taller contiguo, filtro de membranas, luces, cojines y proyección. Funciona en el navegador con A-Frame / three.js.

## Abrir en Windows
Necesita Python 3. Descarga el repositorio, descomprímelo y haz doble clic en `ABRIR_MONTAJE.bat`.

## Controles
- **Computador:** W A S D o flechas para caminar, Mayús para ir más rápido, arrastrar para mirar. En **Mover**, arrastra los objetos.
- **Teléfono:** palanca para caminar, un dedo para mirar.

## Video
El video de la obra **no está incluido**: lo realiza otro equipo. Sin él se proyecta una imagen de muestra. Para usarlo en tu equipo, copia el archivo como `sandbox/media/maqueta_4_1024x576.mp4`.

## Editar el código
`sandbox/montaje.html` se genera con `python sandbox/_fuente/construir_montaje.py`, a partir de `sandbox/index.html` y los módulos de `sandbox/_fuente/`.

## Límites
Luz, transparencia y telas son visuales, no medidas. La planta viene del plano; las alturas y ventanas del taller son supuestas.

## Créditos
Personas: Microsoft Rocketbox, licencia MIT (`LICENCIA_PERSONAS.txt`). A-Frame: licencia MIT.
