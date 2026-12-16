import {
  DataTexture,
  LinearFilter,
  LinearMipmapLinearFilter,
  RedFormat,
} from "three";

// The 560 x 103 atlas strip wraps the curved windscreen and is reused
// above the aisle and front axle. The rear window crops it to x = 5…128.
const width = 560,
  height = 103;
const fleets = new WeakMap();

function pixels(code, destination) {
  const plate = document.createElement("canvas");
  plate.width = width;
  plate.height = height;
  const g = plate.getContext("2d", { willReadFrequently: true });
  g.textAlign = "center";
  g.font = "700 88px Jost";
  g.fillText(code, 66.5, 83, Math.min(110, code.length * 39));
  g.font = "700 72px Jost";
  g.fillText(destination, 350, 78, 395);
  const ink = g.getImageData(0, 0, width, height).data;
  const dots = new Uint8Array(width * height);
  for (let y = 0, i = 0; y < height; y++)
    for (let x = 0; x < width; x++, i++) {
      const alpha = ink[i * 4 + 3];
      dots[i] = x % 4 && y % 5 ? alpha : alpha >> 2;
    }
  const map = new DataTexture(dots, width, height, RedFormat);
  map.magFilter = LinearFilter;
  map.minFilter = LinearMipmapLinearFilter;
  map.generateMipmaps = true;
  map.anisotropy = 4;
  map.needsUpdate = true;
  return map;
}

function displayMaterial(stock, code, destination) {
  const material = stock.clone();
  material.name = "GRT " + code + " " + destination;
  let lights;
  material.customProgramCacheKey = () => "GRT destination";
  material.onBeforeCompile = (shader) => {
    shader.uniforms.routeLights = {
      value: (lights ??= pixels(code, destination)),
    };
    // Classify the edges of each chart in the vertex shader. Mirrors also
    // sample the dark middle of the strip, between rows 128 and 137.
    shader.vertexShader =
      "flat varying float vDisplay;\n" +
      shader.vertexShader.replace(
        "#include <uv_vertex>",
        `#include <uv_vertex>
      vec2 atlas = vMapUv * 1024.;
      vDisplay = atlas.x > 17.5 && atlas.x < 578.5 &&
        ((atlas.y > 119.5 && atlas.y < 127.5) || (atlas.y > 219.5 && atlas.y < 223.5)) ? 1. : 0.;`,
      );
    shader.fragmentShader =
      "uniform sampler2D routeLights;\nflat varying float vDisplay;\n" +
      shader.fragmentShader.replace(
        "#include <emissivemap_fragment>",
        `if (vDisplay > .5) {
          vec2 panel = (vMapUv * 1024. - vec2(18., 120.)) / vec2(560., 103.);
          float led = texture2D(routeLights, panel).r;
          diffuseColor.rgb = mix(vec3(.006, .011, .018), vec3(.95, .99, .98), led);
          totalEmissiveRadiance = emissive * led * 1.23;
        } else {
          #include <emissivemap_fragment>
        }`,
      );
  };
  material.addEventListener("dispose", () => lights?.dispose());
  return material;
}

export function busDisplay(body, interior, far) {
  const stock = body.material;
  let fleet = fleets.get(stock);
  if (!fleet) fleets.set(stock, (fleet = { buses: 0, routes: new Map() }));
  fleet.buses++;
  let number = 30,
    destination = "Ring Road";
  function setRoute(next = 30, name = "Ring Road") {
    if (next === number && name === destination) return;
    number = next;
    destination = name;
    const code = String(number);
    let material = stock;
    if (code !== "30" || name !== "Ring Road") {
      const key = code + " " + name;
      material = fleet.routes.get(key);
      if (!material) {
        material = displayMaterial(stock, code, name);
        fleet.routes.set(key, material);
      }
    }
    body.material = interior.material = far.material = material;
  }
  return {
    setRoute,
    dispose() {
      if (!fleet) return;
      if (--fleet.buses === 0) {
        for (const material of fleet.routes.values()) material.dispose();
        fleets.delete(stock);
      }
      fleet = undefined;
    },
  };
}
