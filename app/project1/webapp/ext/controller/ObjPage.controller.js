// sap.ui.define([
//     'sap/ui/core/mvc/ControllerExtension',
//     'sap/ui/model/Filter',
//     'sap/ui/model/FilterOperator'
// ], function (ControllerExtension, Filter, FilterOperator) {
//     'use strict';

//     return ControllerExtension.extend('project1.ext.controller.ObjPage', {
//         override: {
//             onInit: function () {
//                 var oModel = this.base.getExtensionAPI().getModel();
//                 console.log("Model loaded:", oModel);
//             },   
//         }
//     });
// });


sap.ui.define([
    'sap/ui/core/mvc/ControllerExtension',
    'sap/ui/model/Filter',
    'sap/ui/model/FilterOperator',
    'sap/m/Button',
    'sap/m/MessageToast'
], function (ControllerExtension, Filter, FilterOperator, Button, MessageToast) {
    'use strict';

    const HTML2CANVAS_URL = 'https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js';
    const JSPDF_URL       = 'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js';

    function loadScript(url) {
        return new Promise((resolve, reject) => {
            if (document.querySelector(`script[src="${url}"]`)) { resolve(); return; }
            const script    = document.createElement('script');
            script.src      = url;
            script.onload   = resolve;
            script.onerror  = reject;
            document.head.appendChild(script);
        });
    }

    // ── Scroll through every section so SAP renders them all ──
    async function scrollAndRevealAllSections(oObjectPage) {
        const sections = oObjectPage.getSections();

        for (const section of sections) {
            oObjectPage.scrollToSection(section.getId());
            await new Promise(r => setTimeout(r, 400)); // wait for render
        }

        // Scroll back to top
        oObjectPage.scrollToSection(sections[0].getId());
        await new Promise(r => setTimeout(r, 400));
    }

    // ── Find the real scrollable content container ─────────────
    function getObjectPageContentDom(oObjectPage) {
        const domRef = oObjectPage.getDomRef();
        if (!domRef) return null;

        // SAP renders page content inside this wrapper
        return (
            domRef.querySelector('.sapUxAPObjectPageWrapper')    // most versions
            ?? domRef.querySelector('.sapUxAPObjectPageContent') // older versions
            ?? domRef                                            // fallback
        );
    }

    // ── Temporarily remove overflow/height limits for capture ──
    function prepareForCapture(el) {
        const original = {
            overflow:    el.style.overflow,
            height:      el.style.height,
            maxHeight:   el.style.maxHeight,
        };
        el.style.overflow  = 'visible';
        el.style.height    = 'auto';
        el.style.maxHeight = 'none';
        return original; // return so we can restore later
    }

    function restoreAfterCapture(el, original) {
        el.style.overflow  = original.overflow;
        el.style.height    = original.height;
        el.style.maxHeight = original.maxHeight;
    }

    // ── Hide elements you don't want in the PDF ────────────────
    function hideElements(selectors) {
        const hidden = [];
        selectors.forEach(sel => {
            document.querySelectorAll(sel).forEach(el => {
                if (el.style.display !== 'none') {
                    el.style.display = 'none';
                    hidden.push(el);
                }
            });
        });
        return hidden; // return so we can show them again
    }

    function showElements(els) {
        els.forEach(el => (el.style.display = ''));
    }

    // ────────────────────────────────────────────────────────────
    //  MAIN FUNCTION
    // ────────────────────────────────────────────────────────────
    async function generateScreenshotPDF(oView) {

        // 1️⃣  Load libraries
        await Promise.all([loadScript(HTML2CANVAS_URL), loadScript(JSPDF_URL)]);

        const { jsPDF } = window.jspdf;

        // 2️⃣  Get Object Page control
        const oObjectPage = oView.getContent()[0];
        if (!oObjectPage) throw new Error('Object Page not found');

        // 3️⃣  Scroll through ALL sections → forces SAP to render them
        await scrollAndRevealAllSections(oObjectPage);

        // 4️⃣  Get the content DOM (the full scrollable area)
        const contentDom = getObjectPageContentDom(oObjectPage);
        if (!contentDom) throw new Error('Content DOM not found');

        // 5️⃣  Hide things we don't want in the PDF
        const hiddenEls = hideElements([
            '.sapUxAPObjectPageHeaderNavigation', // breadcrumb
            '.sapUxAPAnchorBar',                  // tab strip (General Info | Chapters)
            '[data-pdfButton="true"]',            // our PDF button
            '.sapMBtn[data-pdf-button]',
        ]);

        // 6️⃣  Remove scroll/height restrictions temporarily
        const originalStyles = prepareForCapture(contentDom);

        // Small pause for styles to apply
        await new Promise(r => setTimeout(r, 300));

        let canvas;
        try {
            // 7️⃣  Capture with html2canvas
            canvas = await html2canvas(contentDom, {
                scale:           2,         // retina quality
                useCORS:         true,      // allow cross-origin images
                allowTaint:      false,
                logging:         false,
                backgroundColor: '#ffffff',
                scrollX:         0,
                scrollY:         -window.scrollY,  // account for page scroll
                windowWidth:     contentDom.scrollWidth,
                windowHeight:    contentDom.scrollHeight,
                width:           contentDom.scrollWidth,
                height:          contentDom.scrollHeight,
            });

        } finally {
            // 8️⃣  Always restore — even if capture fails
            restoreAfterCapture(contentDom, originalStyles);
            showElements(hiddenEls);
        }

        // 9️⃣  Build PDF from canvas
        const imgData     = canvas.toDataURL('image/jpeg', 0.98);
        const imgWidth    = canvas.width;
        const imgHeight   = canvas.height;

        // A4 landscape dimensions in px at 96dpi
        const PDF_W_MM    = 297;   // A4 landscape width  in mm
        const PDF_H_MM    = 210;   // A4 landscape height in mm
        const MARGIN_MM   = 10;

        const usableW     = PDF_W_MM - MARGIN_MM * 2;
        const usableH     = PDF_H_MM - MARGIN_MM * 2;

        // Scale image to fit page width
        const ratio       = usableW / (imgWidth / 3.7795); // px → mm
        const scaledW_mm  = usableW;
        const scaledH_mm  = (imgHeight / 3.7795) * ratio;

        const doc = new jsPDF({
            orientation: 'landscape',
            unit:        'mm',
            format:      'a4'
        });

        // If content is taller than one page → split across pages
        let yOffset = 0; // in px
        const pageH_px = (usableH / ratio) * 3.7795; // how many px fit per page

        let pageIndex = 0;
        while (yOffset < imgHeight) {
            if (pageIndex > 0) doc.addPage();

            // Create a temporary canvas for this page slice
            const pageCanvas      = document.createElement('canvas');
            pageCanvas.width      = imgWidth;
            pageCanvas.height     = Math.min(pageH_px, imgHeight - yOffset);

            const ctx = pageCanvas.getContext('2d');
            ctx.drawImage(
                canvas,
                0, yOffset,                   // source x, y
                imgWidth, pageCanvas.height,   // source width, height
                0, 0,                          // dest x, y
                imgWidth, pageCanvas.height    // dest width, height
            );

            const pageImgData = pageCanvas.toDataURL('image/jpeg', 0.98);
            const sliceH_mm   = (pageCanvas.height / 3.7795) * ratio;

            doc.addImage(
                pageImgData, 'JPEG',
                MARGIN_MM, MARGIN_MM,          // x, y position
                scaledW_mm, sliceH_mm          // width, height
            );

            yOffset    += pageH_px;
            pageIndex  += 1;
        }

        // 🔟  Get title for filename
        const titleText = oObjectPage
            .getHeaderTitle()
            ?.getContent()?.[0]
            ?.getText?.()
            ?? 'Document';

        doc.save(`${titleText}.pdf`);
    }

    // ────────────────────────────────────────────────────────────
    return ControllerExtension.extend('project1.ext.controller.ObjPage', {
        override: {

            onInit: function () {
                var oModel = this.base.getExtensionAPI().getModel();
                console.log("Model loaded:", oModel);
            },

            routing: {
                onAfterBinding: function () {
                    this._addSaveAsPdfButton();
                }
            }
        },

        _addSaveAsPdfButton: function () {
            const oView        = this.base.getView();
            const oContent     = oView.getContent()[0];
            if (!oContent) return;

            const oHeaderTitle = oContent.getHeaderTitle?.();
            if (!oHeaderTitle) return;

            // Prevent duplicate buttons
            const alreadyAdded = (oHeaderTitle.getActions?.() ?? [])
                                    .some(a => a.data('pdfButton'));
            if (alreadyAdded) return;

            const oButton = new Button({
                text: 'Save as PDF',
                icon: 'sap-icon://pdf-attachment',
                type: 'Emphasized',
                press: async () => {
                    const oBusy = new sap.m.BusyDialog({
                        text: 'Capturing page, please wait...'
                    });
                    try {
                        oBusy.open();
                        await generateScreenshotPDF(oView);
                        MessageToast.show('PDF saved!');
                    } catch (err) {
                        console.error('PDF Error:', err);
                        MessageToast.show('Failed: ' + err.message);
                    } finally {
                        oBusy.close();
                    }
                }
            }).data('pdfButton', true);

            oHeaderTitle.addAction(oButton);
        }
    });
});