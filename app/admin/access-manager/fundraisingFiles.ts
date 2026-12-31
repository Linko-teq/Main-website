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
function renderPitch(s: Slide, i: number, fa: boolean, picture: boolean) {
  const dark = i === 0 || i === 11,
    ink = dark ? "FFFFFF" : "102F42",
    accent = dark ? "64E8CD" : "007367",
    bg = dark ? "0B293C" : "F7FAFC";
  const unit = (x: number) => Math.round(x * 914400);
  const pos = (x: number, y: number, w: number, h: number) =>
    `<a:xfrm><a:off x="${unit(x)}" y="${unit(y)}"/><a:ext cx="${unit(w)}" cy="${unit(h)}"/></a:xfrm>`;
  let id = 1;
  function shape(
    x: number,
    y: number,
    w: number,
    h: number,
    v: string,
    size: number,
    color: string,
    bold = false,
    fill = "",
    rtl = fa,
  ) {
    const body = v
      .split("\n")
      .map(
        (line) =>
          `<a:p><a:pPr algn="${rtl ? "r" : "l"}" rtl="${rtl ? 1 : 0}"/><a:r><a:rPr lang="${rtl ? "fa-IR" : "en-CA"}" sz="${size * 100}" b="${bold ? 1 : 0}"><a:solidFill><a:srgbClr val="${color}"/></a:solidFill><a:latin typeface="Arial"/><a:cs typeface="Arial"/></a:rPr><a:t>${xml(line)}</a:t></a:r></a:p>`,
      )
      .join("");
    return `<p:sp><p:nvSpPr><p:cNvPr id="${++id}" name="Block ${id}"/><p:cNvSpPr/><p:nvPr/></p:nvSpPr><p:spPr>${pos(x, y, w, h)}<a:prstGeom prst="rect"><a:avLst/></a:prstGeom>${fill ? '<a:solidFill><a:srgbClr val="' + fill + '"/></a:solidFill>' : "<a:noFill/>"}<a:ln><a:noFill/></a:ln></p:spPr><p:txBody><a:bodyPr lIns="0" tIns="0" rIns="0" bIns="0" anchor="ctr"><a:normAutofit/></a:bodyPr><a:lstStyle/>${body}</p:txBody></p:sp>`;
  }
  const bar = (x: number, y: number, w: number, h: number, c: string) =>
    shape(x, y, w, h, "", 1, c, false, c);
  let content =
    shape(
      0.7,
      0.35,
      11.95,
      0.33,
      "LINKOTEQ     /     " +
        String(i + 1).padStart(2, "0") +
        "     ·     CONFIDENTIAL",
      12,
      accent,
      true,
      "",
      false,
    ) + bar(0.7, 0.9, 11.9, 0.025, accent);
  const stats =
    i === 5 && s.notes.startsWith("GA4")
      ? Array.from(
          s.notes.matchAll(
            /(activeUsers|sessions|engagedSessions) · (\d+) → (\d+)/g,
          ),
        )
      : [];
  const split = picture || stats.length > 0,
    w = split ? 6.8 : 11.8;
  content += shape(
    0.7,
    1.1,
    11.98,
    1.21,
    s.title,
    i === 0 ? 53 : s.title.length > 54 ? 29 : 34,
    ink,
    true,
  );
  const rows = s.point.split("\n"),
    numbers = (n: number) => rows[n]?.split(/\s+\/\s+/) ?? [];
  const timeline =
    i === 3 &&
    rows.length === 3 &&
    rows.every((row) => /^[1-3۱-۳]\s+/.test(row) && row.length <= 110);
  if (
    i === 9 &&
    rows.length === 4 &&
    [1, 3].every(
      (n) =>
        numbers(n).length === 5 &&
        numbers(n).every((x) => /^[\d,]{1,12}$/.test(x)),
    ) &&
    rows[0].length <= 35 &&
    rows[2].length <= 42
  ) {
    for (let j = 0; j < 5; j++) {
      const x = fa ? 8.83 - j * 2.02 : 2.76 + j * 2.02;
      content += shape(
        x,
        2.36,
        1.8,
        0.42,
        (fa ? "سال " : "Year ") + (j + 1),
        15,
        accent,
        true,
      );
      for (const n of [1, 3])
        content += shape(
          x,
          2.99 + (n - 1) * 0.4,
          1.85,
          0.62,
          numbers(n)[j],
          numbers(n)[j].length > 8 ? 15 : 20,
          ink,
          true,
        );
    }
    for (const n of [0, 2])
      content += shape(
        fa ? 10.98 : 0.72,
        2.91 + n * 0.4,
        1.69,
        0.74,
        rows[n],
        12,
        accent,
        true,
      );
    content += bar(0.72, 3.68, 11.8, 0.014, "C6D9DC");
  } else if (timeline) {
    rows.forEach((row, j) => {
      const x = 0.72 + 4.04 * (fa ? 2 - j : j);
      content +=
        shape(x, 2.31, 3.63, 0.46, "0" + (j + 1), 23, accent, true) +
        bar(x, 2.94, 3.64, 0.018, "AACBCB") +
        shape(x, 3.1, 3.63, 1.38, row.slice(1).trim(), 16, ink);
    });
  } else
    content += shape(
      0.72,
      2.4,
      w,
      2.08,
      s.point,
      i === 9 ? 20 : split ? 17 : s.point.length > 210 ? 20 : 24,
      ink,
    );
  content +=
    bar(0.72, 4.72, w, 0.035, accent) +
    shape(
      0.72,
      4.94,
      w,
      1.68,
      s.proof,
      split ? 14 : s.proof.length > 190 ? 17 : 19,
      accent,
      true,
    );
  if (picture)
    content += `<p:pic><p:nvPicPr><p:cNvPr id="${++id}" name="Linkoteq · Multi-Span Beam Analysis"/><p:cNvPicPr/><p:nvPr/></p:nvPicPr><p:blipFill><a:blip r:embed="rId3"/><a:stretch><a:fillRect/></a:stretch></p:blipFill><p:spPr>${pos(8.36, 2.22, 3.98, 4.42)}<a:prstGeom prst="rect"><a:avLst/></a:prstGeom></p:spPr></p:pic>`;
  if (stats.length) {
    const max = Math.max(1, ...stats.flatMap((m) => [+m[2], +m[3]]));
    content += shape(
      8.2,
      2.2,
      4.3,
      0.42,
      fa ? "دوره قبل ← دوره جاری" : "Previous → current",
      13,
      accent,
      true,
    );
    stats.forEach((m, j) => {
      const y = 2.85 + 1.25 * j;
      const name = (
        {
          activeUsers: fa ? "کاربر فعال" : "Active users",
          sessions: fa ? "نشست" : "Sessions",
          engagedSessions: fa ? "نشست تعاملی" : "Engaged sessions",
        } as Record<string, string>
      )[m[1]];
      content += shape(
        8.2,
        y,
        4.32,
        0.36,
        name + "    " + m[2] + (fa ? " ← " : " → ") + m[3],
        14,
        ink,
        true,
      );
      if (+m[2])
        content += bar(8.2, y + 0.46, (4.1 * +m[2]) / max, 0.18, "AABFCE");
      if (+m[3])
        content += bar(8.2, y + 0.73, (4.1 * +m[3]) / max, 0.18, accent);
    });
  }
  content += shape(
    0.72,
    6.95,
    11.9,
    0.24,
    fa
      ? "منابع و توضیحات در یادداشت اسلاید"
      : "Sources and context in speaker notes",
    11,
    ink,
  );
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><p:sld xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main"><p:cSld><p:bg><p:bgPr><a:solidFill><a:srgbClr val="${bg}"/></a:solidFill><a:effectLst/></p:bgPr></p:bg><p:spTree><p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr><p:grpSpPr/>${content}</p:spTree></p:cSld><p:clrMapOvr><a:masterClrMapping/></p:clrMapOvr></p:sld>`;
}
async function worksheet() {
  if (typeof window === "undefined") return;
  try {
    const r = await fetch(
      "/learning/workbook-previews/multi-span-beam-analysis.png",
      {
        signal: AbortSignal.timeout(5000),
        credentials: "omit",
        redirect: "error",
      },
    );
    if (r.ok && r.headers.get("content-type")?.startsWith("image/png")) {
      const bytes = new Uint8Array(await r.arrayBuffer());
      if (
        bytes.length > 24 &&
        bytes.length < 2000000 &&
        new DataView(bytes.buffer).getUint32(0) === 0x89504e47
      )
        return bytes;
    }
  } catch {
    /* The narrative remains usable without the optional worksheet. */
  }
}
export async function buildDeck(slides: Slide[], fa: boolean, board: boolean) {
  if (slides.length !== (board ? 6 : 12)) throw Error("layout");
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
  const image =
    !board &&
    slides[2].notes.includes("/learning/workbooks/multi-span-beam-analysis")
      ? await worksheet()
      : undefined;
  if (image) {
    files["ppt/media/sheet.png"] = image;
    const types = tpl.pitch["[Content_Types].xml"];
    if (!types.includes('Extension="png"'))
      files["[Content_Types].xml"] = strToU8(
        types.replace(
          '<Default Extension="xml"',
          '<Default Extension="png" ContentType="image/png"/><Default Extension="xml"',
        ),
      );
  }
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
      !board
        ? renderPitch(s, i, fa, !!image && i === 2)
        : replace(content, [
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
      tpl.slideRels
        .replace("notesSlide1.xml", "notesSlide" + n + ".xml")
        .replace(
          "</Relationships>",
          image && i === 2
            ? '<Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="../media/sheet.png"/></Relationships>'
            : "</Relationships>",
        ),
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
