# Canto Contínuo for Affinity

[Português (Brasil)](README.md) · English · [Beta 0.2.2](https://github.com/edgar8luz/canto-continuo-affinity/releases/tag/v0.2.2)

Follow the top edge of each blue icon from the center to the right. On which one can you tell exactly where the curve begins?

![A pen nib on its construction grid, followed by the same icon with circular corners and with 60% corner smoothing.](Comparison.svg)

The nib, the color and the radius are identical. Only the way the straight edge meets the curve has changed.

**Canto Contínuo** is an Affinity script for fine-tuning the corners of a vector shape. Adjust radius and smoothing independently, either across the whole shape or at selected nodes.

[Download 0.2.2 with the interactive demo](https://github.com/edgar8luz/canto-continuo-affinity/releases/download/v0.2.2/Canto-Continuo-0.2.2.zip) · [Install in Affinity](#install-in-affinity)

## Where the curve begins

Watch the blue dot move along the edge. Smoothing changes from **0% to 60%** while the icon stays **100 × 100 px** and the radius stays **26 px**. The light-blue dimension measures the distance from the start of the curve to the original square corner.

<picture>
  <source media="(prefers-reduced-motion: reduce)" srcset="Detail.svg">
  <img src="Smoothing.gif" alt="The icon and its enlarged corner change together. At a fixed radius of 26 px, the curve starts 26 px from the corner at 0% smoothing and 39.1 px away at 60%.">
</picture>

<details>
<summary>Compare both corners without motion</summary>

![At 0% smoothing, the curve begins 26 px from the corner. At 60%, it begins 39.1 px away. blue lines show how curvature changes along each outline.](Detail.svg)

</details>

The small light-blue lines show curvature. The longer the line, the faster the outline changes direction at that point.

With a **circular corner**, the straight edge meets the arc **26 px** from the original corner. The two share a tangent, but curvature changes abruptly.

With a **continuous corner** at 60% smoothing, the edge starts to bend earlier, **39.1 px** from the original corner. Curvature builds gradually, then eases back to zero as the outline meets the next straight edge.

## A reference from Apple

On an iPhone, compare the corner of an app icon with the corners of a notification and the screen itself. That family resemblance is deliberate. [Apple’s app icon guidelines](https://developer.apple.com/design/human-interface-guidelines/app-icons/) explain how iOS, iPadOS and macOS mask square artwork to match the curves of the interface and device.

[SwiftUI distinguishes circular and continuous corners](https://developer.apple.com/documentation/swiftui/roundedcornerstyle). That distinction inspired this study. Canto Contínuo uses its own geometry and construction grid. Apple’s [design resources](https://developer.apple.com/design/) and [color guidelines](https://developer.apple.com/design/human-interface-guidelines/color/) inform the presentation’s hierarchy, contrast and consistency, not a reproduction of an Apple mask. We chose 60% for this example. When shipping an app icon for those platforms, keep the artwork square and let the system apply its mask.

## Back to interface scale

![Two versions of the pen icon beside a New sketch button. The pair on the left uses circular corners. The pair on the right uses 60% smoothing.](In-use.svg)

Look at the pairings now. In which version do the icon and button feel more at home together?

A circular corner on a button might echo the geometry of the mark beside it. In a wordmark, you might soften the inside of a joint and keep the sharp terminals that give a letter its character. Judge the result at the size people will actually see.

Sometimes the best sign that the adjustment worked is that you’re looking at the pen again.

## Try it without installing

1. [Download the ZIP](https://github.com/edgar8luz/canto-continuo-affinity/releases/download/v0.2.2/Canto-Continuo-0.2.2.zip), unzip it and open `Start-here.html` in a browser. The demo works offline.
2. Select **Icon**, keep the radius at **26 px** and click **Animate**. Pause at any point or drag the smoothing slider. **Show original** reveals the square base.
3. Choose **Letter E** and **By node**. Click the dots to include or exclude corners. **Reset** restores the initial settings for the current example.
4. **Save SVG** exports the visible artwork without editing guides. You can open it directly in Affinity.

## Install in Affinity

**Beta 0.2.2** uses the same geometry as 0.2.0. The previous build’s preview was checked in Affinity 3.3.4 on macOS using the whole E and two selected nodes. The author checked the new English interface in Affinity before publication. The original Portuguese edition remains available.

1. On a Mac, open **Affinity → Settings → Scripting** and enable scripting. This script needs no network, file system, AI or dynamic code generation permissions.
2. In `Start-here.html`, click **Copy code**, or copy the full contents of [Canto-Continuo-EN.js](Canto-Continuo-EN.js).
3. Open **Window → Scripting → Script Editor**. Create a script, paste the code and leave **Run as module** off (CommonJS).
4. Choose **Save As** and name it **Canto Contínuo**. Run it from **Window → Scripting → Scripts Library**.

The library’s import command expects an `.afscript` file. Use the editor for this `.js` source file.

This edition uses an English dialog. For Portuguese, use [Canto-Continuo.js](Canto-Continuo.js). To repeat the icon study, select **Icon → Show original → Save SVG** in the demo. Open the SVG in Affinity, select just the blue background and run the script. On a **100 × 100 px** base, compare **0%** and **60%** at **26 px**.

### An exercise in optical adjustment

Open [Treino.svg](Treino.svg) in Affinity. Look at the white space between the top and middle arms of the E.

1. Select the whole E with the **Move Tool**. Run the script at **60%** smoothing. The Mac test used a radius of **14 pt**. Check the document units before entering a value. Look for **12 corners in 1 shape**.
2. Cancel the preview. With the **Node Tool**, select just the two inside corners at the left end of that white space. Run the script again. Check for **Selected nodes only** and **2 corners in 1 shape**.
3. Keep the radius fixed and switch between **0%** and **60%** smoothing. Watch the space between the arms change while the angled tips stay sharp.

On confirmation, the script tries to create an editable copy and hide the original in **Layers**. To change the settings later, start from the original again. The controls are not linked to the resulting curves.

<details>
<summary>More exercises and beta limitations</summary>

- On the **rectangle**, increase the radius until the sides run out of room. Check the applied radius. To edit individual nodes, convert a copy to curves.
- On the **leaf**, enable **Include curved joins**. The radius serves as a local reference at those joins.

Use simple vector paths or rectangles without existing corner radii. Convert a copy of any text to curves. Masks, effects, linked symbols and multiple fills are outside the scope of this beta. Overlap checks are approximate. Inspect tight curves and closely spaced outlines, reducing the radius if necessary.

Before using the script in a project, check the position and fill of the copy and try **⌘ Z** in the practice file.

[Scripting settings](https://www.affinity.studio/help/desktop-settings-scripting/) · [Script Editor](https://www.affinity.studio/help/panels-script-editor-panel/) · [Scripts Library](https://www.affinity.studio/help/panels-scripts-library-panel/)

</details>

<details>
<summary>Tests and contributions</summary>

Download the [0.2.2 source archive](https://github.com/edgar8luz/canto-continuo-affinity/archive/refs/tags/v0.2.2.zip) and run `node --test cantos.test.js` from the project folder using Node.js 22 or later. Tests use only built-in Node modules. They check geometry, node selection, the illustrations, animation and the code embedded in both guides. The SVG export and the Affinity dialog are simulated.

To report a problem, [open an issue](https://github.com/edgar8luz/canto-continuo-affinity/issues) with the Affinity and macOS versions, shape, settings and result. Please use `Treino.svg` or a simple drawing free of client material.

</details>

An independent project by [edgar8luz](https://github.com/edgar8luz). Released under the [MIT license](LICENSE).
