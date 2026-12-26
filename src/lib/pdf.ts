export async function generatePDF(elementId: string, filename: string = 'document.pdf') {
  if (typeof window === 'undefined') return false;
  
  const element = document.getElementById(elementId);
  if (!element) {
    console.error(`Element with id ${elementId} not found.`);
    return false;
  }

  // Save original styles that might affect rendering
  const originalStyle = {
    height: element.style.height,
    overflow: element.style.overflow,
  };

  try {
    // Dynamic import to avoid SSR issues with html2canvas and jspdf
    const html2canvas = (await import('html2canvas')).default;
    const { jsPDF } = await import('jspdf');

    // Modify element temporarily to ensure full capture
    element.style.height = 'auto';
    element.style.overflow = 'visible';

    const canvas = await html2canvas(element, {
      scale: 2, // Higher resolution
      useCORS: true,
      logging: false,
      backgroundColor: '#ffffff',
      allowTaint: true,
      onclone: (clonedDoc, clonedElement) => {
        // html2canvas does not support modern CSS color functions like oklab/oklch from Tailwind v4.
        // Normalize colors in the cloned DOM tree to standard rgb/rgba
        const elements = [clonedElement, ...Array.from(clonedElement.querySelectorAll('*'))];
        elements.forEach((node) => {
          const el = node as HTMLElement;
          if (!el || !el.style) return;
          try {
            const computed = window.getComputedStyle(el);
            const hasUnsupportedColor = (val?: string) =>
              !!val && (val.includes('oklab') || val.includes('oklch') || val.includes('lab('));

            if (hasUnsupportedColor(computed.color)) {
              el.style.color = '#1e293b';
            }
            if (hasUnsupportedColor(computed.backgroundColor)) {
              el.style.backgroundColor = '#ffffff';
            }
            if (hasUnsupportedColor(computed.borderColor)) {
              el.style.borderColor = '#e2e8f0';
            }
            if (hasUnsupportedColor(computed.outlineColor)) {
              el.style.outlineColor = '#e2e8f0';
            }
          } catch {
            // Ignore style read errors
          }
        });
      },
    });

    const imgData = canvas.toDataURL('image/png');
    
    // A4 dimensions in mm
    const pdf = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4',
    });

    const pageWidth = pdf.internal.pageSize.getWidth();
    const pageHeight = pdf.internal.pageSize.getHeight();
    const marginX = 10;
    const marginY = 10;
    const printableWidth = pageWidth - (marginX * 2);
    const printableHeight = (canvas.height * printableWidth) / canvas.width;
    const pageAvailableHeight = pageHeight - (marginY * 2);

    let heightLeft = printableHeight;
    let position = marginY;

    // First page
    pdf.addImage(imgData, 'PNG', marginX, position, printableWidth, printableHeight);
    heightLeft -= pageAvailableHeight;

    // Subsequent pages if report exceeds 1 A4 page
    while (heightLeft > 2) {
      position -= pageAvailableHeight;
      pdf.addPage();
      pdf.addImage(imgData, 'PNG', marginX, position, printableWidth, printableHeight);
      heightLeft -= pageAvailableHeight;
    }

    pdf.save(filename);
    return true;
  } catch (error) {
    console.error('Error generating PDF:', error);
    // Fallback to native print dialogue if html2canvas/jspdf fails
    window.print();
    return false;
  } finally {
    // Restore original styles
    element.style.height = originalStyle.height;
    element.style.overflow = originalStyle.overflow;
  }
}

