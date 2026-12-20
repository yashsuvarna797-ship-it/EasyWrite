# EasyWrite Assignment Studio

A React and Vite editor for handwritten-style assignment sheets.

## Run locally

From the frontend directory, run

```bash
npm install
npm run dev
```

Use `npm run build` for a production build, `npm run lint` for linting, and
`npm test` for the layout and upload-validation tests.

## Using the editor

- Add or delete editable pages with the controls above the content field.
- Long content flows onto additional preview sheets. These are continuations
  of the same editable page and do not change the next page's content.
- Pages default to A4 portrait (210 × 297 mm). PNG downloads are 2480 × 3508
  pixels with 300 DPI print metadata.
- Choose **Custom Paper** to upload a JPG, PNG, or WebP up to 3 MB. **Fit**
  displays the complete image with white space when the aspect ratios differ.
- Select **A4 Crop** to fill the page. Drag the outlined page preview to
  reposition the image and scroll over it to zoom. The zoom buttons also work
  on touch devices. Reset returns to Fit without modifying the source image.
- Adjust text position, spacing, and font size to align writing with the image.
  The settings and paper background apply to every page.
- Browse the preview sheets and download the selected sheet as a PNG.

The draft and uploaded paper are saved in browser local storage when space is
available. If storage is full, the editor displays a warning and the current
session remains usable.

## Where to find things

- `src/App.jsx` manages the draft and selected page.
- `src/components/SheetEditor.jsx` contains the editor controls.
- `src/components/PaperSettings.jsx` handles paper selection and positioning.
- `src/components/PaperSheet.jsx` draws the paper and writing as an SVG.
- `src/components/SheetPreview.jsx` shows the selected sheet and download control.
- `src/studio.js` contains defaults, draft migration, and sheet layout.
- `src/handwriting.js` contains the drawn letterforms and text wrapping.
- `src/exportPaper.js` exports the same SVG used in the preview.
- `src/paperUpload.js` validates and reads uploaded images.
- `src/pageSizes.js` defines page dimensions and print resolution.
- `src/paperCrop.js` calculates Fit, Crop, pan, and zoom geometry.
- `src/components/PaperCropEditor.jsx` handles direct image interaction.
- `src/pngPrintResolution.js` adds PNG print-resolution metadata.
- `src/App.css` contains the interface styles and responsive rules.
