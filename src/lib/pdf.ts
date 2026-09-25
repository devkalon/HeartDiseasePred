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
      // Allow capturing even if there are filters/glassmorphism
      allowTaint: true,
    });

    const imgData = canvas.toDataURL('image/png');
    
    // A4 dimensions in mm
    const pdf = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4',
    });

    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = pdf.internal.pageSize.getHeight();
    
    // Calculate aspect ratio
    const imgWidth = canvas.width;
    const imgHeight = canvas.height;
    const ratio = Math.min(pdfWidth / imgWidth, pdfHeight / imgHeight);
    
    const finalWidth = imgWidth * ratio;
    const finalHeight = imgHeight * ratio;
    
    // Center the image if it doesn't take up the full height
    const marginX = (pdfWidth - finalWidth) / 2;
    const marginY = 10; // Top margin

    pdf.addImage(imgData, 'PNG', marginX, marginY, finalWidth, finalHeight);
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
