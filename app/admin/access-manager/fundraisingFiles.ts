export function download(name: string, content: string) {
  const link = document.createElement("a");
  link.href = URL.createObjectURL(
    new Blob([content], { type: "text/plain;charset=utf-8" }),
  );
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 10000);
}
export async function extract(file: File) {
  if (file.size > 12_000_000) throw Error("size");
  let text = "";
  if (/\.pdf$/i.test(file.name)) {
    const pdf = await import("pdfjs-dist/legacy/build/pdf.mjs");
    const worker = new Worker(
      new URL("pdfjs-dist/legacy/build/pdf.worker.min.mjs", import.meta.url),
      { type: "module" },
    );
    pdf.GlobalWorkerOptions.workerPort = worker;
    const task = pdf.getDocument({
      data: new Uint8Array(await file.arrayBuffer()),
      useWorkerFetch: false,
    });
    try {
      const doc = await task.promise;
      if (doc.numPages > 60) throw Error("pages");
      for (let i = 1; i <= doc.numPages; i++) {
        const page = await doc.getPage(i);
        const parts = await page.getTextContent();
        text +=
          parts.items.map((x) => ("str" in x ? x.str : "")).join(" ") + "\n";
      }
    } finally {
      await task.destroy();
      worker.terminate();
      pdf.GlobalWorkerOptions.workerPort = null;
    }
  } else if (/\.pptx$/i.test(file.name)) {
    const { unzipSync, strFromU8 } = await import("fflate");
    let size = 0;
    const slides = unzipSync(new Uint8Array(await file.arrayBuffer()), {
      filter: (e) => {
        if (!/^ppt\/slides\/slide\d+\.xml$/.test(e.name)) return false;
        size += e.originalSize;
        if (size > 8_000_000) throw Error("size");
        return true;
      },
    });
    for (const name of Object.keys(slides).sort((a, b) =>
      a.localeCompare(b, "en", { numeric: true }),
    )) {
      const xml = new DOMParser().parseFromString(
        strFromU8(slides[name]),
        "application/xml",
      );
      text +=
        Array.from(xml.getElementsByTagNameNS("*", "t"))
          .map((t) => t.textContent)
          .join(" ") + "\n";
    }
  } else if (/\.(txt|md)$/i.test(file.name)) text = await file.text();
  if (!text.trim() || text.length > 50000) throw Error("text");
  return text.trim();
}
export type Slide = {
  title: string;
  point: string;
  proof: string;
  notes: string;
};
export async function deck(slides: Slide[], fa: boolean, board: boolean) {
  const Pptx = (await import("pptxgenjs")).default;
  const ppt = new Pptx();
  ppt.layout = "LAYOUT_WIDE";
  ppt.author = "Linkoteq";
  const label = board ? "BOARD" : "FUNDRAISING";
  slides.forEach((s, i) => {
    const page = ppt.addSlide();
    page.background = { color: i === 0 ? "102F3F" : "F4F8F7" };
    const ink = i === 0 ? "FFFFFF" : "103344";
    const add = (
      str: string,
      y: number,
      h: number,
      size: number,
      bold = false,
      color = ink,
    ) => {
      page.addText(str, {
        x: 0.86,
        y,
        w: 11.55,
        h,
        fontFace: "Arial",
        fontSize: size,
        bold,
        color,
        align: fa ? "right" : "left",
        rtlMode: fa,
        fit: "shrink",
        valign: "middle",
        margin: 0,
      });
    };
    add(
      "LINKOTEQ     /     " +
        label +
        "     /     " +
        (i + 1) +
        "    •    CONFIDENTIAL",
      0.45,
      0.4,
      13,
      true,
      i === 0 ? "6FE5CC" : "096456",
    );
    add(s.title, 1.23, 1.1, 30, true);
    add(s.point || "—", 2.57, 2.1, 24);
    add(s.proof || "—", 5.04, 1.7, 17, false, i === 0 ? "B9E6E1" : "245E65");
    page.addNotes(s.notes || " ");
  });
  await ppt.writeFile({ fileName: "Linkoteq-" + label + ".pptx" });
}
