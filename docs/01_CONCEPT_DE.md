# Konzept — Deutsch

## Leitidee

Die Seite ist keine normale Modellübersicht, sondern eine durchgehende, scroll-gesteuerte Kamerafahrt durch die E46-Baureihe. Das Fahrzeug begleitet den Nutzer dauerhaft und reagiert auf den Inhalt. Es ist prominent, aber nicht derart groß, dass Text, Navigation und Orientierung verschwinden.

Der visuelle Charakter verbindet zwei Zeiten:

- **Releasezeitraum 1998–2006:** technische Raster, frühe digitale Interfaces, dezente CRT-/Scanline-Anmutung, nüchterne Typografie und katalogartige Beschriftungen.
- **Gegenwart:** fotorealistisches Echtzeit-3D, physikalische Materialien, saubere Bewegungsinterpolation, hohe räumliche Tiefe und reduzierte UI.

## Komposition

### Desktop

- Text und Navigation liegen links.
- Das Fahrzeug bleibt in einem fixierten visuellen Bereich oben rechts.
- Zielgröße: ungefähr 46–54 Prozent der Viewportbreite und 48–62 Prozent der Viewporthöhe.
- Der visuelle Schwerpunkt des Autos liegt bei etwa `x = 72–78vw`, `y = 28–36vh`.
- Das Fahrzeug darf teilweise aus dem rechten Rand laufen, aber wichtige Merkmale dürfen nicht abgeschnitten werden.
- Inhalte scrollen unter beziehungsweise neben der fixierten Szene.

### Mobile

- Die 3D-Szene ist eine fixierte Ebene hinter dem Text.
- Das Fahrzeug ist größer als der Viewport, damit es nicht wie ein kleines Produktbild wirkt.
- Zielgröße: 125–160 Prozent der Viewportbreite.
- Fahrzeug-Deckkraft je nach Abschnitt ungefähr 0,45–0,72.
- Hinter jedem Textblock liegt nur lokal ein transparenter Verlauf; keine großen undurchsichtigen Karten.
- Das Auto bleibt sichtbar, wird aber niemals wichtiger als Lesbarkeit.

## Dramaturgie

1. **Ankunft:** E46 in neutralem Licht, oben rechts positioniert. Die Seite startet dunkel und sachlich.
2. **Baureihe:** Limousine, Touring, Coupé, Cabrio, Compact sowie M3/M3 Cabrio/CSL werden als zusammengehörige Familie gezeigt.
3. **Motorisierung:** Kamera fährt zur Motorhaube, diese öffnet sich flüssig und der Motorraum wird zum visuellen Fokus.
4. **Facelift:** Eine unveränderte Frontkamera zeigt den geometrischen Übergang von Vorfacelift zu Facelift.
5. **Performance:** M3, M3 Cabrio und CSL erhalten eine präzisere, schnellere und kontrastreichere Inszenierung.
6. **Farben:** Der Hintergrund durchläuft ein geordnetes Farbspektrum aus Uni-, Metallic- und Individualfarben.
7. **Abschluss:** Das Fahrzeug kehrt in eine ruhige Dreiviertelansicht zurück. Die Farbsequenz läuft wieder in Schwarz aus.

## Qualitätsmaßstab

Die Animation darf nie wie mehrere unabhängige Website-Sektionen wirken. Kamera, Fahrzeug, Licht, Hintergrundfarbe und Text müssen von einem gemeinsamen, normalisierten Scroll-Fortschritt gesteuert werden.
