import "./home.css";

const height = 100,
  reach = 360;

export function homeScreen(center, enter) {
  const root = document.createElement("section");
  root.id = "home";
  root.innerHTML = `<h1>Virtual Waterloo</h1><button type="button">Enter</button>`;
  document.body.classList.add("home");
  document.body.insertBefore(root, document.getElementById("loading"));
  const button = root.querySelector("button");
  let angle = Math.random() * Math.PI * 2,
    gone = false;
  const key = (e) => {
    if (e.code !== "Enter" && e.code !== "NumpadEnter") return;
    e.preventDefault();
    go();
  };
  function go() {
    if (gone) return;
    gone = true;
    removeEventListener("keydown", key);
    document.body.classList.remove("home");
    root.remove();
    enter();
  }
  button.onclick = go;
  addEventListener("keydown", key);
  return (dt, camera, turn = 0) => {
    angle += dt * 0.055;
    const at = angle + turn;
    const t = Math.tan((camera.fov * Math.PI) / 360),
      side = 1 + (camera.aspect * t) ** 2 + t * t;
    let pitch = 0.84;
    for (; pitch < 1.25; pitch += 0.02) {
      const drop = Math.sin(pitch) - t * Math.cos(pitch);
      if (drop > 0 && (height / drop) ** 2 * side < reach * reach) break;
    }
    const r = height / Math.tan(pitch);
    camera.position.set(
      center.x + Math.sin(at) * r,
      center.y + height,
      center.z + Math.cos(at) * r,
    );
    camera.lookAt(center);
    camera.updateMatrixWorld();
  };
}
