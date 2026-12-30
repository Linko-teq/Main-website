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

function xml(s: string) {
  return s
    .replace(/[\x00-\x08\x0b\x0c\x0e-\x1f]/g, "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}
export async function buildDeck(slides: Slide[], fa: boolean, board: boolean) {
  if (slides.length !== (board ? 6 : 10)) throw Error("layout");
  const [tpl, { zipSync, strToU8 }] = await Promise.all([
    import("./slideTemplate.ts"),
    import("fflate"),
  ]);
  const files: Record<string, Uint8Array> = {};
  for (const [path, part] of Object.entries({
    ...tpl.shared,
    ...(board ? tpl.board : tpl.pitch),
  }))
    files[path] = strToU8(part);
  const label = board ? "BOARD" : "FUNDRAISING";
  slides.forEach((s, i) => {
    const n = i + 1;
    const replace = (part: string, text: string[]) => {
      let k = 0;
      return part.replace(
        /<a:t>[\s\S]*?<\/a:t>/g,
        () => "<a:t>" + xml(text[k++] || " ") + "</a:t>",
      );
    };
    const content = (i ? tpl.body : tpl.first)
      .replace(/name="Slide \d+"/, 'name="Slide ' + n + '"')
      .replace(/algn="l"/g, fa ? 'algn="r" rtl="1"' : 'algn="l"');
    files["ppt/slides/slide" + n + ".xml"] = strToU8(
      replace(content, [
        "LINKOTEQ     /     " +
          label +
          "     /     " +
          n +
          "    •    CONFIDENTIAL",
        s.title,
        s.point || "—",
        s.proof || "—",
      ]),
    );
    files["ppt/notesSlides/notesSlide" + n + ".xml"] = strToU8(
      replace(tpl.notes, [s.notes, String(n)]),
    );
    files["ppt/notesSlides/_rels/notesSlide" + n + ".xml.rels"] = strToU8(
      tpl.noteRels.replace("slide1.xml", "slide" + n + ".xml"),
    );
    files["ppt/slides/_rels/slide" + n + ".xml.rels"] = strToU8(
      tpl.slideRels.replace("notesSlide1.xml", "notesSlide" + n + ".xml"),
    );
  });
  return zipSync(files);
}
export async function deck(slides: Slide[], fa: boolean, board: boolean) {
  const bytes = await buildDeck(slides, fa, board);
  const a = document.createElement("a");
  a.download = "Linkoteq-" + (board ? "Board" : "Fundraising") + ".pptx";
  a.href = URL.createObjectURL(
    new Blob([new Uint8Array(bytes)], {
      type: "application/vnd.openxmlformats-officedocument.presentationml.presentation",
    }),
  );
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 10000);
}
