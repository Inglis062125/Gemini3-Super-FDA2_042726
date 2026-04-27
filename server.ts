import express from "express";
import "dotenv/config";
import { createServer as createViteServer } from "vite";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";
import { createRequire } from "module";
import multer from "multer";
import { PdfReader } from "pdfreader";
import { PDFDocument } from "pdf-lib";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const upload = multer({ storage: multer.memoryStorage() });

// Helper for Range Parsing (1-based input, 0-based output)
function parseRange(rangeStr: string, maxPages: number): number[] {
  const pages: number[] = [];
  const parts = rangeStr.split(',');
  for (let part of parts) {
    part = part.trim();
    if (!part) continue;
    if (part.includes('-')) {
      const nums = part.split('-').map(Number);
      if (nums.length === 2 && !nums.some(isNaN)) {
        for (let p = nums[0]; p <= nums[1]; p++) {
          if (p >= 1 && p <= maxPages) pages.push(p - 1);
        }
      }
    } else {
      const p = Number(part);
      if (!isNaN(p) && p >= 1 && p <= maxPages) pages.push(p - 1);
    }
  }
  return [...new Set(pages)].sort((a, b) => a - b);
}

// Global PDF Ingestion logic using pdfreader
async function ingestPdf(buffer: Buffer): Promise<{ text: string, numpages: number }> {
  return new Promise((resolve, reject) => {
    let textContent = "";
    let pageCount = 0;
    
    new PdfReader().parseBuffer(buffer, (err: any, item: any) => {
      if (err) {
        reject(err);
      } else if (!item) {
        resolve({ text: textContent.trim(), numpages: pageCount });
      } else if (item.page) {
        pageCount = item.page;
      } else if (item.text) {
        textContent += item.text + " ";
      }
    });
  });
}

// In-process PDF Trimming using pdf-lib
async function trimPdfWithPdfLib(buffer: Buffer, rangeStr: string): Promise<Buffer> {
  const sourcePdf = await PDFDocument.load(buffer);
  const totalPages = sourcePdf.getPageCount();
  const selectedIndices = parseRange(rangeStr, totalPages);
  
  if (selectedIndices.length === 0) {
    throw new Error("No valid pages selected in range");
  }

  const newPdf = await PDFDocument.create();
  const copiedPages = await newPdf.copyPages(sourcePdf, selectedIndices);
  copiedPages.forEach((page) => newPdf.addPage(page));
  
  const pdfBytes = await newPdf.save();
  return Buffer.from(pdfBytes);
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '50mb' }));

  // PDF Ingestion (Advanced)
  app.post("/api/ingest-pdf", upload.single("file"), async (req, res) => {
    try {
      if (!req.file) return res.status(400).json({ error: "No file uploaded" });
      const data = await ingestPdf(req.file.buffer);
      res.json({ text: data.text, numpages: data.numpages });
    } catch (error) {
      console.error("PDF Ingestion Error:", error);
      res.status(500).json({ error: "Failed to ingest PDF" });
    }
  });

  // Native Node.js PDF Trimming + Immediate Ingestion
  app.post("/api/trim-pdf", upload.single("file"), async (req, res) => {
    try {
      if (!req.file) return res.status(400).json({ error: "No file uploaded" });
      const { range } = req.body;
      
      const trimmedBuffer = await trimPdfWithPdfLib(req.file.buffer, range);
      const ingestData = await ingestPdf(trimmedBuffer);
      
      const fileBase64 = trimmedBuffer.toString('base64');
      
      res.json({
        success: true,
        text: ingestData.text,
        numpages: ingestData.numpages,
        filename: `trimmed_${req.file.originalname}`,
        fileBase64: fileBase64
      });
    } catch (error: any) {
      console.error("Trim Error:", error);
      res.status(500).json({ error: error.message || "Failed to process PDF" });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
