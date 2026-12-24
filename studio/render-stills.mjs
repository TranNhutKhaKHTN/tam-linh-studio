// Render nhiều ảnh xem trước với 1 trình duyệt dùng chung.
//   node studio/render-stills.mjs <bundleDir> <jobs.json>
// jobs.json: [{ "comp": "can-nang-body", "props": {...}, "frame": 195, "out": "/abs/a.jpg", "scale": 0.3 }]
import { openBrowser, renderStill, selectComposition } from "@remotion/renderer";
import fs from "node:fs";

const [serveUrl, jobsFile] = process.argv.slice(2);
const jobs = JSON.parse(fs.readFileSync(jobsFile, "utf8"));
const browser = await openBrowser("chrome", { browserExecutable: process.env.BROWSER_EXECUTABLE || null, chromiumOptions: { gl: "angle" } }); // GPU Metal: nhanh ~20 lần so với vẽ bằng CPU
let failed = 0;
try {
  for (const j of jobs) {
    let err = null;
    for (let attempt = 0; attempt < 2; attempt++) {
      // lần đầu trình duyệt còn khởi động có thể hết giờ → thử lại 1 lần
      try {
        const composition = await selectComposition({ serveUrl, id: j.comp, inputProps: j.props, puppeteerInstance: browser });
        await renderStill({ composition, serveUrl, output: j.out, frame: Math.min(j.frame ?? 60, composition.durationInFrames - 1), inputProps: j.props, scale: j.scale ?? 0.3, puppeteerInstance: browser, imageFormat: "jpeg", jpegQuality: 85, timeoutInMilliseconds: 60000 });
        console.log("ok " + j.out);
        err = null;
        break;
      } catch (e) {
        err = e;
      }
    }
    if (err) {
      failed++;
      console.log("fail " + j.out + " " + String(err && err.message ? err.message : err).split("\n")[0]);
    }
  }
} finally {
  await browser.close({ silent: true });
}
process.exit(failed && failed === jobs.length ? 1 : 0);
