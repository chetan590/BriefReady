import { jsPDF } from "jspdf";

// Page measurements in mm (A4 is 210 x 297).
const LEFT = 18;
const WIDTH = 174;
const TOP = 20; // where text starts on a new page
const BOTTOM = 276; // lowest point text may reach

const TEAL = "#16697a"; // top ribbon only
const WHITE = "#ffffff"; // ribbon text only
const BLACK = "#000000";
const GOLD = "#c99700"; // "To be confirmed" only
const OPEN = "To be confirmed";

type Row = { label: string; value: string };
type Section = { name: string; rows: Row[] };

// Reads the brief text: "# " is the title, "## " a section and "- Label: value" a row.
// Working from the text means your edits on the Brief tab appear in the PDF.
function readBrief(text: string) {
  let title = "Website brief";
  const sections: Section[] = [];
  // The built-in PDF fonts have no rupee sign.
  for (const line of text.replace(/₹\s*/g, "Rs. ").split("\n")) {
    if (!line.trim()) continue;
    if (line.startsWith("# ")) title = line.slice(2);
    else if (line.startsWith("## ")) sections.push({ name: line.slice(3), rows: [] });
    else {
      if (!sections.length) sections.push({ name: "Overview", rows: [] });
      const content = line.replace(/^- /, "");
      const colon = line.startsWith("- ") ? content.indexOf(": ") : -1;
      sections[sections.length - 1].rows.push(
        colon < 0 ? { label: "", value: content } : { label: content.slice(0, colon), value: content.slice(colon + 2) }
      );
    }
  }
  return { title, sections };
}

function makePdf(text: string) {
  const { title, sections } = readBrief(text);
  const pdf = new jsPDF();
  let y = 0;

  function style(size: number, colour: string, bold = false) {
    pdf.setFont("helvetica", bold ? "bold" : "normal");
    pdf.setFontSize(size);
    pdf.setTextColor(colour);
  }

  // Starts a new page if the next block does not fit.
  function ensure(height: number) {
    if (y + height <= BOTTOM) return;
    pdf.addPage();
    y = TOP;
  }

  // Header band with the project title and date.
  style(22, WHITE, true);
  const titleLines: string[] = pdf.splitTextToSize(title, WIDTH);
  const band = 35 + titleLines.length * 9;
  pdf.setFillColor(TEAL);
  pdf.rect(0, 0, 210, band, "F");
  pdf.text(titleLines, LEFT, 27);
  style(10, WHITE);
  pdf.text("Project brief", LEFT, 15);
  const date = new Date().toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" });
  pdf.text(date, LEFT, band - 9);
  y = band + 12;

  // Writes wrapped text, moving to a new page when needed.
  function write(content: string, size: number, colour: string, bold = false) {
    style(size, colour, bold);
    const lineHeight = size * 0.5;
    for (const row of pdf.splitTextToSize(content, WIDTH) as string[]) {
      ensure(lineHeight);
      style(size, colour, bold); // a new page can reset the style
      pdf.text(row, LEFT, y);
      y += lineHeight;
    }
  }

  sections.forEach((section, index) => {
    ensure(26); // keeps a main heading together with its first answer
    if (index > 0) y += 6; // one blank line before each main heading
    write(section.name, 18, BLACK, true); // main heading

    for (const row of section.rows) {
      ensure(11); // keeps a subheading together with its answer
      if (row.label) write(row.label, 11, BLACK, true); // subheading
      write(row.value, 10, row.value === OPEN ? GOLD : BLACK); // client's response
      y += 1.5;
    }
  });

  // Footer on every page.
  const pages = pdf.getNumberOfPages();
  for (let page = 1; page <= pages; page++) {
    pdf.setPage(page);
    style(8, BLACK);
    pdf.text("Prepared with BriefReady", LEFT, 288);
    pdf.text(`Page ${page} of ${pages}`, LEFT + WIDTH, 288, { align: "right" });
  }
  return { pdf, title };
}

export async function exportPdf(text: string) {
  const { pdf, title } = makePdf(text);
  const name = `${title.replace(/[\\/:*?"<>|]/g, "")}.pdf`;
  const picker = (window as any).showSaveFilePicker;

  // Some browsers (Brave, Firefox, Safari) have no save picker, so download instead.
  if (!picker) {
    pdf.save(name);
    return;
  }
  try {
    const file = await picker({ suggestedName: name, types: [{ description: "PDF file", accept: { "application/pdf": [".pdf"] } }] });
    const writer = await file.createWritable();
    await writer.write(pdf.output("blob"));
    await writer.close();
  } catch (error) {
    // Closing the Save As window is not a failure.
    if ((error as Error).name !== "AbortError") pdf.save(name);
  }
}
