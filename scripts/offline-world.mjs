// Construct the real scene and collider tables in Node without a renderer.
// Give the sign painters an empty canvas. Only its dimensions are meaningful
// here. Never use this fixture to check lettering, pixels or visual quality.
import { registerHooks } from "node:module";
import { existsSync, readFileSync } from "node:fs";
import { Texture, TextureLoader } from "three";
import { campusPlan } from "../src/footprints.js";

export async function offlineWorld({
  withBuildings = false,
  withCars = false,
  cityArea,
} = {}) {
  const source = new URL("../src/", import.meta.url).href;
  const hook = registerHooks({
    resolve(specifier, context, resolve) {
      if (
        context.parentURL?.startsWith(source) &&
        /^\.\/[\w-]+$/.test(specifier)
      )
        return resolve(specifier + ".js", context);
      return resolve(specifier, context);
    },
  });
  const context = new Proxy(
    { measureText: (s) => ({ width: s.length * 10 }) },
    { get: (target, prop) => target[prop] ?? (() => context) },
  );
  const originalSelf = globalThis.self;
  const original = TextureLoader.prototype.load;
  globalThis.document = {
    createElement: () => ({ getContext: () => context }),
  };
  globalThis.Path2D = function () {
    return context;
  };
  TextureLoader.prototype.load = function (url) {
    const map = new Texture();
    map.name = url;
    return map;
  };
  try {
    const { prepare, textures } = await import("../src/build.js");
    prepare();
    const { outdoors } = await import("../src/grounds.js");
    const { installMath } = await import("../src/math.js");
    const { installCampusLifts } = await import("../src/campus-lifts.js");
    const { installLibrary } = await import("../src/library.js");
    const { installStudent } = await import("../src/student-centre.js");
    const { installPAC } = await import("../src/pac-hall.js");
    const { installDoors } = await import("../src/doors.js");
    const file = new URL("../public/campus.json", import.meta.url);
    const world = outdoors(campusPlan(JSON.parse(readFileSync(file))), {
      city: !!cityArea,
    });
    if (cityArea) {
      const { buildCityTile, outskirts } = await import("../src/city.js");
      const { mergeMallPaving } = await import("../src/conestoga-city.js");
      const { parkTile } = await import("../src/park-city.js");
      const { tileSize } = await import("../src/city-plan.js");
      const [x0, z0, x1, z1] = cityArea;
      if (x0 < -1400 || z0 < -1400 || x1 > 1400 || z1 > 1400)
        world.group.add(outskirts());
      const json = (file) =>
        JSON.parse(readFileSync(new URL(file, import.meta.url)));
      const streets = new Set(json("../src/street-tiles.json"));
      for (const key of json("../public/city/index.json").tiles) {
        const [x, z] = key.split("_").map((n) => +n * tileSize);
        if (x > x1 || z > z1 || x + tileSize < x0 || z + tileSize < z0) continue;
        const raw = parkTile(key, json(`../public/city/t/${key}.json`));
        const detail = streets.has(key)
          ? json(`../public/city/streets/${key}.json`)
          : undefined;
        const mall = new URL(`../public/city/conestoga/${key}.json`, import.meta.url);
        const roads = existsSync(mall) ? mergeMallPaving(detail, json(mall)) : detail;
        const { group, edges } = buildCityTile(key, raw, 0, null, roads);
        world.group.add(group);
        for (const [a, b, c, d, r = 0.04, bottom = -0.2, top = 300] of edges)
          world.walls.between(bottom, top).add([a, b], [c, d], r);
      }
    }
    const mathHall = installMath(world);
    const library = installLibrary(world);
    const elevators = installCampusLifts(world, library);
    installStudent(world);
    world.athletics = installPAC(world);
    for(const {group} of world.athletics.areas)group.visible=true;
    const doors = installDoors(world);
    if (withBuildings || withCars) {
      const { GLTFLoader } = await import("three/addons/loaders/GLTFLoader.js");
      const { MeshoptDecoder } =
        await import("three/addons/libs/meshopt_decoder.module.js");
      const { loadModels, models } = await import("../src/models.js");
      const parser = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
      globalThis.self = globalThis;
      parser.setKTX2Loader({ load: (_, done) => done(new Texture()) });
      const loader = {
        loadAsync(path) {
          const buf = readFileSync(
            new URL("../public" + path, import.meta.url),
          );
          return parser
            .parseAsync(
              buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.length),
              "",
            )
            .then((model) => {
              // Retain the Blender slot names for offline sightline checks.
              model.scene.traverse((o) => {
                if (o.isMesh) o.userData.surface = o.material.name;
              });
              return model;
            });
        },
      };
      if (withCars) {
        const { garage } = await import("../src/garage.js");
        const { dress } = await import("../src/set-dressing.js");
        world.fleet = garage(world, textures.contact);
        dress(
          world,
          await Promise.all(
            ["city-bicycle", "family-sedan-v1", "suv-v1", "hazel-shrub"].map(
              (name) => loader.loadAsync("/art/" + name + ".glb"),
            ),
          ),
        );
      }
      const subset = !withBuildings
        ? {}
        : Array.isArray(withBuildings)
          ? Object.fromEntries(withBuildings.map((id) => [id, models[id]]))
          : models;
      if (subset.PAC) {
        const { pacMillwork } = await import("../src/pac-service.js");
        const { poolDetail } = await import("../src/pac-pool.js");
        const { exerciseKits } = await import("../src/fitness-gear.js");
        const { arenaDetail } = await import("../src/pac-court.js");
        for(const item of [pacMillwork,arenaDetail,poolDetail,...exerciseKits]) {
          const file=await loader.loadAsync("/art/"+item.file+".glb");
          const model=item.install(file.scene);
          // High bays, stands and equipment occlude baked light without
          // adding these casters to the moving sun shadow on the phone.
          model.traverse((o)=>{
            if(o.isMesh && !o.material.transparent && !(o.material.emissiveIntensity>1.1)) o.castShadow=true;
          });
          world.group.add(model);
        }
      }
      if (subset.DC) {
        const { barDetail } = await import("../src/davis-counter.js");
        const bar = await loader.loadAsync("/art/" + barDetail.file + ".glb");
        world.group.add(barDetail.install(bar.scene));
      }
      if (subset.MC)
        mathHall.furnish(await loader.loadAsync("/art/comfy-chair.glb"));
      if (withBuildings)
        world.group.add(
          ...(await loadModels(loader, subset, { hasDistant: true })),
        );
    }
    return { world, doors, textures, library, elevators, ...elevators.cars };
  } finally {
    hook.deregister();
    if (originalSelf === undefined) delete globalThis.self;
    else globalThis.self = originalSelf;
    delete globalThis.document;
    delete globalThis.Path2D;
    TextureLoader.prototype.load = original;
  }
}
