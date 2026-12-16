import {
  BufferGeometry,
  DoubleSide,
  Float32BufferAttribute,
  FrontSide,
  Mesh,
  MeshStandardMaterial,
} from "three";
import { canvas } from "./build.js";
import { creekTime } from "./water-surface.js";
import { hPoint, hAngle } from "./h-grade.js";
import { southGrade } from "./south-grade.js";

function paint(g, ink, path) {
  g.fillStyle = ink;
  g.fill(new Path2D(path));
}

function chevron(g, x, y, w, depth, stroke) {
  const band = new Path2D();
  band.moveTo(x, y + depth);
  band.lineTo(x + w * 0.5, y);
  band.lineTo(x + w, y + depth);
  g.lineJoin = "miter";
  g.strokeStyle = "#181b20";
  g.lineWidth = stroke;
  g.stroke(band);
  g.strokeStyle = "#faf7e6";
  g.lineWidth = 0.258 * stroke;
  g.stroke(band);
}

function university(g, crest) {
  g.fillStyle = "#f0b22e";
  g.fillRect(0, 0, 400, 200);
  chevron(g, 0, 45, 400, 89, 57);
  if (!crest) return;
  for (const [x, y] of [
    [46, 43],
    [354, 43],
    [200, 148],
  ]) {
    g.save();
    g.translate(x, y);
    g.scale(0.79, 1.562);
    paint(
      g,
      "#ae212e",
      "M-12 -7L-22 -14L-28 -19L-18 -16L-8 -15L-7 -22L1 -26L9 -22L12 -13L5 -14L8 2L19 7L25 -1L22 -12Q15 -21 28 -27Q24 -22 30 -17L26 -14L29 -2L26 7L18 12L16 21L5 21L10 14L1 10L-11 21L-23 21L-16 17L-10 7L-6 2L-12 -3L-20 3L-29 0L-21 -6L-16 -9Z",
    );
    g.restore();
  }
}

// The three freestanding signs are open metal screens. Knock the holes
// out of the gold sheet. Opaque centres carry lettering on both sides.
function screen(g, w, h, index, side) {
  g.scale(w / 412, h / 1120);
  const brass = g.createLinearGradient(0, 0, 412, 30);
  brass.addColorStop(0, "#bf993f");
  brass.addColorStop(0.43, "#d1ad54");
  brass.addColorStop(1, "#bc913d");
  g.fillStyle = brass;
  g.fillRect(0, 0, 412, 1120);
  g.globalCompositeOperation = "destination-out";
  for (let j = 0; j < 82; j++) {
    g.beginPath();
    for (let i = 0; i < 26; i++) {
      const x = 6 + i * 16 + (j % 2) * 8,
        y = 9 + j * 13.83;
      g.moveTo(x + 5.56, y);
      g.arc(x, y, 5.56, 0, Math.PI * 2);
    }
    g.fill();
  }
  g.globalCompositeOperation = "source-over";
  const y = [701, 597, 486][index],
    slope = side * 56;
  const panel = g.createLinearGradient(42, 0, 366, 554);
  panel.addColorStop(0, "#313336");
  panel.addColorStop(1, "#14151a");
  paint(g, panel, "M0 147H412V" + (y + slope) + "L0 " + (y - slope) + "Z");
  if (index !== 2) return;
  g.fillStyle = "#efefea";
  g.textBaseline = "middle";
  g.textAlign = "center";
  g.font = "bold 23px Arial";
  g.fillText("U N I V E R S I T Y   O F", 206, 257, 248);
  g.font = "bold 56px Arial";
  g.fillText("WATERLOO", 206, 300, 314);
  g.save();
  g.translate(156, 337);
  const outline = new Path2D("M0 0H100V27Q97 68 50 90Q3 68 0 27Z");
  g.strokeStyle = "#f3f1df";
  g.lineWidth = 7;
  g.stroke(outline);
  g.clip(outline);
  g.scale(0.25, 0.46);
  university(g, true);
  g.restore();
}

function gatewayScreens(b) {
  for (const [i, [u, v, h]] of [
    [93.676, 48.713, 4.329],
    [93.597, 51.081, 4.482],
    [93.516, 53.486, 4.618],
  ].entries()) {
    const [x, z] = hPoint(u, v),
      y = southGrade(x, z) + h * 0.5 + 0.127;
    for (const side of [-1, 1]) {
      const a = hAngle + side * Math.PI * 0.5 - 0.033;
      const mesh = b.panel(
        x + 0.009 * Math.sin(a),
        y,
        z + 0.009 * Math.cos(a),
        1.526,
        h - 0.187,
        a,
        (g, w, t) => screen(g, w, t, i, side),
        368,
      );
      mesh.userData.range = 127;
      mesh.material.side = FrontSide;
      mesh.material.transparent = false;
      mesh.material.alphaTest = 0.37;
    }
  }
}
function flagCloth(g, w, h) {
  g.scale(w / 400, h / 600);
  // Ontario ensign
  g.fillStyle = "#bc1e2c";
  g.fillRect(0, 0, 400, 200);
  g.save();
  g.beginPath();
  g.rect(0, 0, 188, 94);
  g.clip();
  g.fillStyle = "#1e3159";
  g.fillRect(0, 0, 188, 94);
  for (const [color, n] of [
    ["#fffaf0", 21],
    ["#b52231", 7],
  ]) {
    g.strokeStyle = color;
    g.lineWidth = n;
    g.stroke(new Path2D("M0 0L188 94M188 0L0 94"));
  }
  for (const [color, n] of [
    ["#fffaf0", 31],
    ["#b52231", 19],
  ]) {
    g.strokeStyle = color;
    g.lineWidth = n;
    g.stroke(new Path2D("M0 47H188M94 0V94"));
  }
  g.restore();
  paint(g, "#297042", "M257 50H339V108Q341 134 298 151Q257 134 257 108Z");
  paint(g, "#fcf8e8", "M257 50H339V82H257Z");
  paint(g, "#b8222a", "M257 61H339V71H257ZM293 50H303V82H293Z");
  paint(
    g,
    "#e1bb42",
    "M297 137L280 119L266 105L277 107L280 100L288 113L297 115L290 100L298 89L306 98L301 116L315 108L316 99L321 107L331 104L321 116L304 120Z",
  );
  // Canada
  g.translate(0, 200);
  g.fillStyle = "#cc1d2c";
  g.fillRect(0, 0, 400, 200);
  g.fillStyle = "#fbf9ed";
  g.fillRect(100, 0, 200, 200);
  paint(
    g,
    "#cb1e2a",
    "M200 12L214 43L230 34L223 84L243 63L246 73L277 68L267 97L277 102L235 136L240 150L204 145L206 184H194L196 145L160 150L165 136L123 102L133 97L123 68L154 73L157 63L177 84L170 34L186 43Z",
  );
  g.translate(0, 200);
  university(g, false);
}

let flagSheet;
export function campusFlags(b, name, flagpoles, map) {
  const positions = [],
    uv = [],
    gust = [],
    faces = [];
  const columns = 16,
    rows = 5;
  for (const [i, [x, z, tip]] of flagpoles.entries()) {
    const top = tip - 0.23;
    const span = i === 1 ? 2.965 : 2.516;
    for (let j = 0; j <= rows; j++)
      for (let k = 0; k <= columns; k++) {
        const s = k / columns,
          t = j / rows;
        const index = positions.length / 3;
        positions.push(
          x + 0.047 + span * 0.729 * s,
          top - span * 0.5 * t - s * s * 0.317,
          z + 0.067 + span * 0.617 * s,
        );
        uv.push(s, 1 - (i + 0.009 + t * 0.982) / 3);
        gust.push(s, t, i * 2.412);
        if (k && j)
          faces.push(
            index - columns - 2,
            index - 1,
            index,
            index - columns - 2,
            index,
            index - columns - 1,
          );
      }
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new Float32BufferAttribute(positions, 3));
  geometry.setAttribute("uv", new Float32BufferAttribute(uv, 2));
  geometry.setAttribute("gust", new Float32BufferAttribute(gust, 3));
  geometry.setIndex(faces);
  geometry.computeVertexNormals();
  geometry.computeBoundingSphere();
  geometry.boundingSphere.radius += 0.62;
  const material = new MeshStandardMaterial({
    map: map ?? (flagSheet ??= canvas(512, 768, flagCloth)),
    side: DoubleSide,
    roughness: 0.819,
  });
  // Hoists remain anchored. Two travelling folds share the outdoor
  // clock and drive both cloth position and normal in the vertex pass.
  material.onBeforeCompile = (shader) => {
    shader.uniforms.clothTime = creekTime;
    shader.vertexShader =
      "attribute vec3 gust;\nuniform float clothTime;\n" +
      shader.vertexShader
        .replace(
          "#include <beginnormal_vertex>",
          `
      #include <beginnormal_vertex>
      float s=gust.x;
      float phase=gust.z-3.84*clothTime;
      float wave=phase+7.1*s+gust.y*.7;
      float ripple=phase*1.46+14.3*s-gust.y;
      float wind=.176*sin(wave)+.039*sin(ripple);
      float dz=wind+s*(1.25*cos(wave)+.558*cos(ripple));
      objectNormal=normalize(vec3(-.633-.291*dz,.049*cos(wave),.763-.246*dz));
      `,
        )
        .replace(
          "#include <begin_vertex>",
          `
      #include <begin_vertex>
      float push=s*(wind+.212*sin(phase*.31));
      transformed.z+=.763*push;
      transformed.x-=.633*push;
      transformed.y+=s*(.089*sin(wave+.312)+.041*cos(ripple)+.097*cos(phase*.5));
      transformed.x-=.123*s*s*(1.+sin(phase*.51));
      `,
        );
  };
  const cloth = new Mesh(geometry, material);
  cloth.name = name;
  cloth.userData.range = 171;
  cloth.userData.center = geometry.boundingSphere.center;
  b.group.add(cloth);
}

export function southGateway(b) {
  gatewayScreens(b);
  const flagpoles = [
    [70.395, 11.473, 10.586],
    [67.644, 11.788, 12.168],
    [66.689, 14.227, 10.657],
  ];
  campusFlags(b, "SCH • flag court", flagpoles.map(([u, v, height]) => {
    const [x, z] = hPoint(u, v);
    return [x, z, southGrade(x, z) + height];
  }));
}
