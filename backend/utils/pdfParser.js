import { PDFParse } from "pdf-parse";

/**
 * Extract text from a PDF buffer.
 * @param {Buffer} buffer - PDF file buffer (from multer memoryStorage)
 * @returns {Promise<{text: string, numPages: number}>}
 */
export const extractTextFromPDF = async (buffer) => {
  try {
    const parser = new PDFParse(new Uint8Array(buffer));
    const data = await parser.getText();

    return {
      text: data.text,
      numPages: data.numpages,
      info: data.info,
    };
  } catch (error) {
    console.error("PDF parsing error:", error);
    throw new Error("Failed to extract text from PDF");
  }
};
