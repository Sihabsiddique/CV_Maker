/**
 * pdfParser.ts
 * 
 * Provides client-side extraction of text from PDF documents using dynamic imports.
 */

export async function extractTextFromPDF(file: File): Promise<string> {
  try {
    const pdfToText = (await import('react-pdftotext')).default;
    const rawText = await pdfToText(file);
    return rawText;
  } catch (error) {
    console.error("PDF extraction failed:", error);
    throw new Error("PDF parsing failed. The file may be scanned, protected, or corrupted.");
  }
}
