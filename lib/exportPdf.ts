export async function downloadPdf(elementId: string, filename: string): Promise<void> {
  // Dynamically import to avoid SSR issues (these libs need window/document)
  const [{ default: html2canvas }, { default: jsPDF }] = await Promise.all([
    import('html2canvas'),
    import('jspdf'),
  ]);

  const element = document.getElementById(elementId);
  if (!element) {
    throw new Error(`Element #${elementId} not found`);
  }

  const canvas = await html2canvas(element, {
    scale: 2,
    backgroundColor: '#ffffff',
    useCORS: true,
    logging: false,
  });

  const imgData = canvas.toDataURL('image/png');
  const pdf = new jsPDF('p', 'mm', 'a4');
  const pdfWidth = pdf.internal.pageSize.getWidth();
  const pdfHeight = (canvas.height * pdfWidth) / canvas.width;

  // If content is taller than one page, add extra pages
  const pageHeight = pdf.internal.pageSize.getHeight();
  if (pdfHeight <= pageHeight) {
    pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
  } else {
    let y = 0;
    let remaining = pdfHeight;
    while (remaining > 0) {
      pdf.addImage(imgData, 'PNG', 0, -y, pdfWidth, pdfHeight);
      remaining -= pageHeight;
      y += pageHeight;
      if (remaining > 0) pdf.addPage();
    }
  }

  pdf.save(`${filename}.pdf`);
}
