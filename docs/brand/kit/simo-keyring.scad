// Simo as a keyring: her flat shape, 3 mm thick, with a ring at the top.
// Open in OpenSCAD with simo-silhouette.svg beside this file, render (F6) and export STL.
// Nobody has printed this yet. If you do, tell us how it went (docs/BRAND.md).
thickness = 3;   // mm
size = 50;       // height of the figure in mm
scale([size / 80, size / 80, 1]) linear_extrude(height = thickness) import("simo-silhouette.svg", center = true);
translate([0, size / 2 - 2, 0]) difference() {
  cylinder(h = thickness, r = 4.5, $fn = 48);
  translate([0, 0, -1]) cylinder(h = thickness + 2, r = 2.2, $fn = 48);
}
