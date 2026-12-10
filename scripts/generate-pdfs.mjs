import fs from "node:fs";
import path from "node:path";
import PDFDocument from "pdfkit";

const docs = [
  ["docs/BRD.md", "docs/BRD.pdf", "Fintrack - Business Requirements Document"],
  ["docs/ERS.md", "docs/ERS.pdf", "Fintrack - Especificação de Requisitos"],
  ["docs/EVIDENCIAS_DO_PROJETO.md", "docs/EVIDENCIAS_DO_PROJETO.pdf", "Fintrack - Evidências do Projeto"]
];

for (const [source, target, title] of docs) {
  await new Promise((resolve, reject) => {
    const output = fs.createWriteStream(target);
    const pdf = new PDFDocument({ margin: 50 });
    pdf.pipe(output);
    pdf.fontSize(18).text(title, { align: "center" });
    pdf.moveDown();
    const content = fs.readFileSync(source, "utf8");
    for (const line of content.split("\n")) {
      if (!line.trim()) { pdf.moveDown(0.35); continue; }
      if (line.startsWith("# ")) pdf.fontSize(16).text(line.slice(2));
      else if (line.startsWith("## ")) pdf.fontSize(13).text(line.slice(3));
      else if (line.startsWith("### ")) pdf.fontSize(11).text(line.slice(4));
      else if (line.startsWith("- ")) pdf.fontSize(9).text(`• ${line.slice(2)}`, { indent: 12 });
      else pdf.fontSize(9).text(line.replace(/[*`]/g, ""));
    }
    pdf.end();
    output.on("finish", resolve);
    output.on("error", reject);
  });
  console.log(`generated ${path.resolve(target)}`);
}
