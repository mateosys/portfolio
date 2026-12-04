// optimize-displace-maps.jsx
// Shrinks Combuster's starter displacement maps for packaging.
//
// Run in Photoshop: File > Scripts > Browse... and pick this file.
// It asks for the folder that holds the .psd maps and writes the results
// to a sibling folder named "<folder>-optimized". The originals are never touched.
//
// For each .psd it:
//   1. flattens all layers
//   2. removes every channel except Gray (alpha channels, saved selections, spot)
//   3. makes sure it is 8-bit Grayscale
//   4. scales it down so the long side is at most MAX_SIZE px (never scales up)
//   5. saves a PSD with "Maximize Compatibility" off

#target photoshop

var MAX_SIZE = 2048; // long side in pixels; raise to 3000 if the maps look too soft

(function () {
  var inFolder = Folder.selectDialog("Choose the folder with the displacement map PSDs");
  if (!inFolder) return;

  var outFolder = new Folder(inFolder.parent.fsName + "/" + inFolder.name + "-optimized");
  if (!outFolder.exists) outFolder.create();

  var files = inFolder.getFiles(function (f) {
    return f instanceof File && /\.psd$/i.test(f.name);
  });
  if (files.length === 0) {
    alert("No .psd files found in\n" + inFolder.fsName);
    return;
  }

  // Remember settings so we can put them back afterwards
  var oldUnits = app.preferences.rulerUnits;
  var oldDialogs = app.displayDialogs;
  var oldMaxCompat = app.preferences.maximizeCompatibility;

  app.preferences.rulerUnits = Units.PIXELS;
  app.displayDialogs = DialogModes.NO;
  app.preferences.maximizeCompatibility = QueryStateType.NEVER;

  var report = [];
  var totalBefore = 0;
  var totalAfter = 0;

  try {
    for (var i = 0; i < files.length; i++) {
      var src = files[i];
      var doc = app.open(src);
      try {
        // 1. Flatten
        if (doc.layers.length > 1 || !doc.activeLayer.isBackgroundLayer) {
          doc.flatten();
        }

        // 3. 8-bit grayscale (before channel cleanup so mode changes can't add channels)
        if (doc.mode !== DocumentMode.GRAYSCALE) {
          doc.changeMode(ChangeMode.GRAYSCALE);
        }
        if (doc.bitsPerChannel !== BitsPerChannelType.EIGHT) {
          doc.bitsPerChannel = BitsPerChannelType.EIGHT;
        }

        // 2. Drop extra channels (walk backwards: the collection shrinks as we remove)
        for (var c = doc.channels.length - 1; c >= 0; c--) {
          if (doc.channels[c].kind !== ChannelType.COMPONENT) {
            doc.channels[c].remove();
          }
        }

        // 4. Downscale if needed
        var w = doc.width.as("px");
        var h = doc.height.as("px");
        var longSide = Math.max(w, h);
        if (longSide > MAX_SIZE) {
          var scale = MAX_SIZE / longSide;
          doc.resizeImage(
            UnitValue(Math.round(w * scale), "px"),
            UnitValue(Math.round(h * scale), "px"),
            doc.resolution,
            ResampleMethod.BICUBICSHARPER
          );
        }

        // 5. Save
        var opts = new PhotoshopSaveOptions();
        opts.layers = false;
        opts.alphaChannels = false;
        opts.spotColors = false;
        opts.annotations = false;
        opts.embedColorProfile = false; // Displace ignores the profile

        var dest = new File(outFolder.fsName + "/" + src.name);
        doc.saveAs(dest, opts, true, Extension.LOWERCASE);

        var before = src.length;
        var after = new File(dest.fsName).length;
        totalBefore += before;
        totalAfter += after;
        report.push(
          src.name + ":  " + mb(before) + " -> " + mb(after) +
          "  (" + Math.round(doc.width.as("px")) + "x" + Math.round(doc.height.as("px")) + ")"
        );
      } catch (e) {
        report.push(src.name + ":  FAILED - " + e.message);
      } finally {
        doc.close(SaveOptions.DONOTSAVECHANGES);
      }
    }
  } finally {
    app.preferences.rulerUnits = oldUnits;
    app.displayDialogs = oldDialogs;
    app.preferences.maximizeCompatibility = oldMaxCompat;
  }

  alert(
    "Done. Saved to:\n" + outFolder.fsName + "\n\n" +
    report.join("\n") + "\n\n" +
    "Total:  " + mb(totalBefore) + " -> " + mb(totalAfter)
  );

  function mb(bytes) {
    return (bytes / 1048576).toFixed(1) + " MB";
  }
})();
