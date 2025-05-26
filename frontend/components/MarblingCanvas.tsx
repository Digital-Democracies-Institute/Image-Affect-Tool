import { useEffect, useRef } from "react";

/* ──  sample data (first two images, non-zero percentages) ───────── */
const DATA = [
  {
    affects: [
      { majoraffect: "Sad", percentage: 86.01, x: 184.93, y: 215.63 },
      { majoraffect: "Disgusted", percentage: 43.8, x: 201.31, y: 127.24 },
      { majoraffect: "Angry", percentage: 73.27, x: 244.35, y: 201.54 },
      { majoraffect: "Interested", percentage: 33.15, x: 299.6, y: 246.1 },
    ],
  },
  {
    affects: [
      { majoraffect: "Disgusted", percentage: 38.0, x: 188.5, y: 77.55 },
      { majoraffect: "Angry", percentage: 42.33, x: 250.64, y: 111.41 },
      { majoraffect: "Interested", percentage: 40.12, x: 275.5, y: 188.55 },
    ],
  },
];

/*  colour look-up (same as JSON) */
const affectColor: Record<string, string> = {
  Hopeful: "#9DF64C",
  Happy: "#25B015",
  Fearful: "#74F9FB",
  Bored: "#1B3CF1",
  Sad: "#7214F1",
  Disgusted: "#E532BE",
  Angry: "#E93323",
  Interested: "#F0C442",
};

export default function MarblingCanvas() {
  const holder = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const tag = document.createElement("script");
    tag.src = "https://cdn.jsdelivr.net/npm/p5@1.9.4/lib/p5.min.js";
    tag.async = true;
    document.body.appendChild(tag);

    tag.onload = () => {
      const p5 = (window as any).p5;

      const sketch = (p: any) => {
        /* ---------- constants ---------- */
        const NUM_POINTS = 256;
        const SPLATS_PER_FRAME = 1; // slow reveal
        /* -------------------------------- */

        /* ---- helpers, lifted from splat.js ---- */
        const polarToCartesian = (a: number, r: number) =>
          p.createVector(r * Math.cos(a), r * Math.sin(a));

        const createSplat = ({
          radius,
          pos,
          colour,
        }: {
          radius: number;
          pos: any;
          colour: string;
        }) => {
          const pts = [];
          const step = p.TWO_PI / NUM_POINTS;
          for (let ang = 0; ang < p.TWO_PI; ang += step) {
            pts.push(p5.Vector.add(polarToCartesian(ang, radius), pos));
          }
          return {
            pts,
            colour,
            centre: pos.copy(),
            initialRadius: radius,
            shouldFill: true,
            shouldClose: false,
            strokeWeight: 2,
          };
        };

        const drawSplat = (s: any) => {
          p.push();
          if (s.shouldFill) {
            p.noStroke();
            p.fill(s.colour);
          } else {
            p.strokeWeight(s.strokeWeight);
            p.stroke(s.colour);
            p.noFill();
          }

          p.beginShape();
          s.pts.forEach((pt: any) => p.vertex(pt.x, pt.y));
          s.shouldClose ? p.endShape(p.CLOSE) : p.endShape();
          p.pop();
        };

        const deformSplatBasedOn = (main: any, other: any) => {
          const c = other.centre,
            r = other.initialRadius;
          main.pts.forEach((pt: any) => {
            const d = p5.Vector.sub(pt, c);
            const magSq = d.magSq();
            const factor = Math.sqrt(1 + (r * r) / Math.max(1e-3, magSq));
            pt.set(p5.Vector.add(c, d.mult(factor)));
          });
        };
        /* ---------------------------------------- */

        const queue: any[] = [];
        const layers: any[][] = [[]]; // single layer like original

        p.setup = () => {
          p.createCanvas(600, 841);
          p.frameRate(5);
          p.background(255);

          // Build queue from first two images ------------------------------------------------
          DATA.forEach((img) =>
            img.affects
              .filter((a: any) => a.percentage > 0)
              .forEach((a: any) =>
                queue.push(
                  createSplat({
                    radius: p.map(a.percentage, 0, 100, 10, p.width / 3),
                    pos: p.createVector(a.x, a.y),
                    colour: affectColor[a.majoraffect] ?? "#000",
                  }),
                ),
              ),
          );
        };

        p.draw = () => {
          // Add a few new splats each frame
          for (let i = 0; i < SPLATS_PER_FRAME && queue.length; i++) {
            const s = queue.shift();
            const layer = layers[0];
            layer.forEach((m) => deformSplatBasedOn(m, s));
            layer.push(s);
          }

          /* redraw whole scene */
          //p.background(255);
          p.clear();
          layers[0].forEach(drawSplat);

          if (!queue.length) p.noLoop(); // finished
        };
      };

      new p5(sketch, holder.current!);
    };

    return () => document.body.removeChild(tag);
  }, []);

  return (
    <div
      ref={holder}
      style={{
        width: 600,
        height: 841,
        alignSelf: "center",
        marginVertical: 24,
        backgroundColor: "transparent",
      }}
    />
  );
}
