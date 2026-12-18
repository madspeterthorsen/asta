const $ = (s) => document.getElementById(s),
  types = {
    exercise: "Øvelse",
    guide: "Guide",
    program: "Forløb",
    source: "Faglig kilde",
    psychology: "Hundepsykologi",
    development: "Udvikling",
    behaviour: "Problemer",
    progression: "Progression",
    safety: "Sikkerhed",
  },
  states = { live: "Udgivet", draft: "Kladde", archived: "Arkiveret" };
let rows = [],
  current = "",
  dirty = false,
  busy = false;
const el = (parent, tag, text = "", cls = "") => {
  let e = document.createElement(tag);
  e.textContent = text;
  e.className = cls;
  parent.append(e);
  return e;
};
const button = (parent, name, act, cls = "") => {
  const b = el(parent, "button", name, cls);
  b.onclick = act;
  return b;
};
function opts(sel, values) {
  for (let [key, title] of Object.entries(values))
    sel.add(new Option(title, key));
}
opts($("filter"), types);
const latest = () =>
  [...new Set(rows.map((r) => r.slug))].map((id) =>
    rows.find((r) => r.slug === id),
  );
function list() {
  $("list").replaceChildren();
  const filtered = latest().filter(
    (r) =>
      (!$("filter").value || r.doc.kind === $("filter").value) &&
      (r.slug + " " + r.doc.title)
        .toLowerCase()
        .includes($("q").value.toLowerCase()),
  );
  el($("list"), "small", filtered.length + " elementer");
  for (const r of filtered) {
    const b = button($("list"), r.doc.title, () => openRow(r));
    b.setAttribute("aria-current", String(r.slug === current));
    el(
      b,
      "small",
      types[r.doc.kind] + " · " + states[r.state] + " · v" + r.version,
    );
  }
}
async function load(entry = null) {
  if (busy) return;
  busy = true;
  $("msg").textContent = "Forbinder …";
  $("editor").inert = true;
  try {
    const res = await fetch("/api", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-asta": "editor" },
      body: JSON.stringify(entry),
    });
    if (!res.ok) throw Error(await res.text());
    rows = await res.json();
    dirty = false;
    openRow(
      entry
        ? rows.find((r) => r.slug === entry.slug)
        : rows.find((r) => r.slug === "bitework"),
    );
    $("msg").textContent = entry
      ? states[entry.state] + " · " + entry.slug
      : "";
  } catch (e) {
    $("msg").textContent = e.message;
  } finally {
    busy = false;
    $("editor").inert = false;
  }
}
function openRow(r, kind = r?.doc.kind || "exercise") {
  if (busy && dirty) return;
  if (dirty && !confirm("Forlad ændringer uden at gemme?")) return;
  current = r?.slug || "";
  dirty = false;
  list();
  const root = $("editor"),
    d = r?.doc || {},
    head = latest().find((x) => x.slug === current);
  root.replaceChildren();
  root.oninput = (e) => {
    if (e.target.tagName !== "SELECT") dirty = true;
  };
  el(root, "h1", d.title || "Nyt indhold");
  if (r)
    el(
      root,
      "small",
      states[r.state] +
        " · v" +
        r.version +
        " · " +
        (r.reviewer
          ? "Kontrolleret af " + r.reviewer
          : "Ingen faglig godkendelse registreret"),
    );
  const field = (p, name, value = "", tag = "input", hint = "") => {
    const l = el(p, "label", name);
    if (hint) el(l, "small", hint);
    const i = el(l, tag);
    i.value = value ?? "";
    return i;
  };
  const type = field(root, "Type", "", "select");
  opts(type, types);
  type.value = kind;
  type.disabled = !!r;
  type.onchange = () => {
    const v = type.value;
    type.value = kind;
    openRow(null, v);
  };
  const slug = field(
    root,
    "Fast ID",
    current,
    "input",
    "Brug bogstaver a–z, tal og bindestreg. Start med et bogstav.",
  );
  slug.disabled = !!r;
  const title = field(root, "Titel", d.title);
  const read = { title: () => title.value.trim(), kind: () => kind };
  function add(key, label, tag = "input", hint = "") {
    const arr = tag === "array";
    const input = field(
      root,
      label,
      arr ? (d[key] || []).join(", ") : d[key],
      arr ? "input" : tag,
      hint,
    );
    read[key] = () =>
      arr
        ? input.value
            .split(",")
            .map((x) => x.trim())
            .filter(Boolean)
        : input.value.trim();
  }
  if (kind === "source") add("url", "Kildelink (https)");
  else {
    add("tags", "Søgeord og fokus", "array", "Adskil med komma");
    if (kind === "program") {
      add(
        "lessons",
        "Øvelser i rækkefølge",
        "array",
        "Angiv ID’er adskilt med komma. Næste øvelse åbner ved vurderingen Let.",
      );
      el(
        root,
        "small",
        latest()
          .filter((x) => x.doc.kind === "exercise")
          .map((x) => x.slug + " – " + x.doc.title)
          .join(" · "),
      );
    } else {
      const ex = kind === "exercise";
      add(ex ? "topic" : "category", "Emne");
      add("intro", "Indledning", "textarea");
      if (ex) {
        const length = field(root, "Minutter", d.duration || 2);
        length.type = "number";
        read.duration = () => Number(length.value);
        add("supplies", "Udstyr", "array", "Adskil med komma");
        add("note", "Hjælp, hvis det bliver svært", "textarea");
      }
      el(root, "h2", ex ? "Trin" : "Afsnit");
      const holder = el(root, "div");
      function step(h = "", body = "") {
        const s = el(holder, "section");
        field(s, "Overskrift", h);
        field(s, "Tekst", body, "textarea");
        button(
          s,
          "Flyt op",
          () => {
            if (s.previousElementSibling)
              holder.insertBefore(s, s.previousElementSibling);
            dirty = true;
          },
          "light",
        );
        button(
          s,
          "Fjern",
          () => {
            s.remove();
            dirty = true;
          },
          "light",
        );
      }
      if (r) {
        if (ex) d.steps.forEach((x) => step(x.title, x.body));
        else d.sections.forEach((x) => step(...x));
      } else step();
      button(
        root,
        ex ? "+ Tilføj trin" : "+ Tilføj afsnit",
        () => {
          step();
          dirty = true;
        },
        "light",
      );
      read[ex ? "steps" : "sections"] = () =>
        Array.from(holder.children).map((x) => {
          const [a, b] = Array.from(x.querySelectorAll("input,textarea")).map(
            (i) => i.value.trim(),
          );
          return ex ? { title: a, body: b } : [a, b];
        });
    }
    el(root, "h2", "Fagligt grundlag");
    const choices = [];
    for (const s of latest().filter(
      (x) =>
        x.doc.kind === "source" &&
        rows.find((y) => y.slug === x.slug && y.state !== "draft")?.state ===
          "live",
    )) {
      const l = el(root, "label");
      const c = el(l, "input");
      c.type = "checkbox";
      c.checked = d.sources?.includes(s.slug) || false;
      l.append(" " + s.doc.title);
      choices.push([s.slug, c]);
    }
    read.sources = () => choices.filter((x) => x[1].checked).map((x) => x[0]);
  }
  const reviewer = field(
    root,
    "Kontrollant ved udgivelse",
    "",
    "input",
    "Kontrollér de faglige oplysninger og kilder inden udgivelse.",
  );
  reviewer.oninput = (e) => e.stopPropagation();
  const actions = el(root, "div");
  actions.id = "actions";
  function save(state) {
    const id = slug.value.trim();
    if (!r && rows.some((x) => x.slug === id))
      return ($("msg").textContent = "ID findes allerede.");
    if (state !== "draft" && dirty)
      return ($("msg").textContent = "Gem ændringer som kladde først.");
    const doc =
      state === "draft"
        ? {
            ...d,
            ...Object.fromEntries(
              Object.entries(read).map(([k, f]) => [k, f()]),
            ),
          }
        : r.doc;
    if (
      state !== "draft" &&
      !confirm((state === "live" ? "Udgiv " : "Arkivér ") + d.title + "?")
    )
      return;
    load({
      slug: id,
      version: head?.version || 0,
      doc,
      state,
      reviewer: state === "live" ? reviewer.value.trim() : null,
    });
  }
  if (current === "settle")
    el(actions, "small", "Beskyttet øvelse · én sammenhængende video");
  else {
    button(
      actions,
      r && head !== r ? "Gendan som ny kladde" : "Gem kladde",
      () => save("draft"),
    );
    if (r && head === r && r.state === "draft")
      button(actions, "Udgiv", () => save("live"));
    if (
      r &&
      head === r &&
      r.state !== "archived" &&
      !rows.some(
        (x) =>
          x.slug === current &&
          x.version === 1 &&
          x.state === "live" &&
          ["guide", "exercise"].includes(kind),
      )
    )
      button(actions, "Arkivér", () => save("archived"), "warn");
  }
  if (r) {
    el(root, "h2", "Versionshistorik");
    for (const x of rows.filter((x) => x.slug === current))
      button(
        root,
        "v" +
          x.version +
          " · " +
          states[x.state] +
          " · " +
          new Date(x.changed).toLocaleString("da-DK"),
        () => openRow(x),
        "light",
      );
  }
}
$("new").onclick = () => openRow(null);
$("q").oninput = list;
$("filter").onchange = list;
window.onbeforeunload = (e) => {
  if (dirty) {
    e.preventDefault();
    e.returnValue = "";
  }
};
load();
