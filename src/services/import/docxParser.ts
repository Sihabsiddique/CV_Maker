/**
 * docxParser.ts
 * 
 * Provides client-side, structure-aware text extraction from DOCX documents using Mammoth.
 */

import * as mammoth from 'mammoth';

export async function extractTextFromDOCX(file: File): Promise<string> {
  try {
    const arrayBuffer = await file.arrayBuffer();
    
    // Use convertToHtml to preserve paragraph, heading, and list structure
    const htmlResult = await mammoth.convertToHtml({ arrayBuffer });
    const html = htmlResult.value || '';
    
    if (!html.trim()) {
      // Fallback to raw text extraction
      const rawResult = await mammoth.extractRawText({ arrayBuffer });
      return rawResult.value || '';
    }
    
    // Convert HTML to structured plain text preserving line breaks
    let text = html;
    
    // Insert double newlines for block elements to preserve section boundaries
    text = text.replace(/<\/h[1-6]>/gi, '\n\n');
    text = text.replace(/<h[1-6][^>]*>/gi, '');
    text = text.replace(/<\/p>/gi, '\n');
    text = text.replace(/<p[^>]*>/gi, '');
    text = text.replace(/<br\s*\/?>/gi, '\n');
    text = text.replace(/<li[^>]*>/gi, '• ');
    text = text.replace(/<\/li>/gi, '\n');
    text = text.replace(/<\/ul>|<\/ol>/gi, '\n');
    text = text.replace(/<ul[^>]*>|<ol[^>]*>/gi, '');
    text = text.replace(/<\/tr>/gi, '\n');
    text = text.replace(/<td[^>]*>/gi, ' | ');
    text = text.replace(/<[^>]+>/g, '');
    
    // Decode HTML entities
    text = text.replace(/&amp;/g, '&');
    text = text.replace(/&lt;/g, '<');
    text = text.replace(/&gt;/g, '>');
    text = text.replace(/&quot;/g, '"');
    text = text.replace(/&#39;/g, "'");
    text = text.replace(/&nbsp;/g, ' ');
    
    // Normalize excessive whitespace while preserving line structure
    text = text.replace(/[ \t]+/g, ' ');
    text = text.replace(/\n{3,}/g, '\n\n');
    
    console.log('[DOCX Extractor] Structure-aware extraction complete. Lines:', text.split('\n').filter(Boolean).length);
    return text.trim();
  } catch (error) {
    console.error("DOCX extraction failed:", error);
    throw new Error("DOCX parsing failed. Ensure the file is a valid Word document.");
  }
}
