(function () {
  var SVGNS = "http://www.w3.org/2000/svg";
  var COL = { yellow: "#F5DD65", green: "#A2D5B0", amber: "#FBC64B", pink: "#E66581", blue: "#8FC5D6", purple: "#C85EB5", olive: "#9EAF5C", orange: "#F68657" };

  function el(tag, attrs, text) {
    var n = document.createElement(tag);
    if (attrs) { for (var k in attrs) { if (k === "style") { n.style.cssText = attrs[k]; } else { n.setAttribute(k, attrs[k]); } } }
    if (text !== undefined) { n.textContent = text; }
    return n;
  }


  var TABS = ["overview", "materials", "kits"];
  function show(tab) {
    if (TABS.indexOf(tab) === -1) { tab = "overview"; }
    TABS.forEach(function (t) { document.getElementById("tab-" + t).hidden = t !== tab; });
    document.querySelectorAll("nav.tabs button[data-go]").forEach(function (b) {
      if (b.getAttribute("data-go") === tab) { b.setAttribute("aria-current", "page"); } else { b.removeAttribute("aria-current"); }
    });
    window.scrollTo(0, 0);
  }
  document.addEventListener("click", function (e) {
    var t = e.target.closest("[data-go]");
    if (!t) { return; }
    e.preventDefault();
    var tab = t.getAttribute("data-go");
    if (location.hash !== "#" + tab) { history.pushState(null, "", "#" + tab); }
    show(tab);
  });
  window.addEventListener("popstate", function () { show(location.hash.slice(1)); });

  var CUR = [
    { id: "valued", name: "feeling valued", col: COL.pink, card: "Someone Needed Me", story: "In Elena’s story: for most of her life she looked after everyone. Now others look after her.", q: "Who still comes to you for advice or help? What do they ask you about?", hot: true },
    { id: "agency", name: "agency", col: COL.amber, card: "One Courageous No", story: "In Elena’s story: small decisions at home, like how her room is arranged, are now made for her.", q: "Which things at home would you like to keep deciding yourself?", hot: true },
    { id: "social", name: "social presence", col: COL.yellow, card: "Daily Meeting Place", story: "In Elena’s story: most people who visit now come to help, and fewer come just to talk.", q: "Who used to drop by just to talk? Would you like to see them more?", hot: false },
    { id: "efficacy", name: "self-efficacy", col: COL.green, card: "I Am Good At", story: "In Elena’s story: she knows exactly how her home should run.", q: "What do you still do better than anyone else in the house?", hot: false },
    { id: "activities", name: "activities", col: COL.green, card: "One Busy Day", story: "In Elena’s story: her days used to be full of cooking and errands.", q: "What did a good day look like before? Which part of it would you like to keep?", hot: false },
    { id: "aging", name: "changes in the body", col: COL.blue, card: "Changed with Age", story: "In Elena’s story: she tires faster and needs help with things she used to do alone.", q: "What has changed about what you can do, and what has stayed the same?", hot: true },
    { id: "ageassoc", name: "how others see me", col: COL.purple, card: "At This Age", story: "In Elena’s story: she worries her family now sees her as someone to look after.", q: "How do you think your family sees you now? Is that how you see yourself?", hot: false },
    { id: "satisfaction", name: "life satisfaction", col: COL.olive, card: "Life Ahead", story: "In Elena’s story: she wants the coming months to still feel like her own life.", q: "What would make the next few months feel like yours?", hot: false },
    { id: "emotions", name: "emotions", col: COL.orange, card: "I Was Surprised", story: "In Elena’s story: irritation about small things, and guilt about snapping at her daughter.", q: "What has surprised you about how strongly you feel about small things at home?", hot: true }
  ];

  function wave(y0, a, phase, len) {
    var d = "M -60 " + y0, x = -60, first = true;
    while (x < 1260) {
      if (first) { d += " Q " + (x + len / 4 + phase) + " " + (y0 - a) + " " + (x + len / 2) + " " + y0; first = false; }
      else { d += " T " + (x + len / 2) + " " + y0; }
      x += len / 2;
    }
    return d;
  }
  function path(d, style) {
    var p = document.createElementNS(SVGNS, "path");
    p.setAttribute("d", d);
    p.setAttribute("style", style);
    return p;
  }

  var band = document.getElementById("band");
  CUR.forEach(function (c, i) {
    band.appendChild(path(wave(3 + i * 2, 1.5, (i % 4) * 10, 260 + (i % 3) * 40), "fill: none; stroke: " + c.col + "; stroke-width: 1.2;"));
  });

  var river = document.getElementById("river");
  river.appendChild(path("M0 8 H1200", "fill: none; stroke: #1E2B33; stroke-width: 1.5;"));
  var g = document.createElementNS(SVGNS, "g");
  g.setAttribute("class", "drift");
  river.appendChild(g);
  var strands = CUR.map(function (c, i) {
    var p = path(wave(46 + i * 28, 7 + (i % 3) * 5, (i % 4) * 12, 220 + (i % 3) * 60), "");
    g.appendChild(p);
    return p;
  });

  var chipBox = document.getElementById("chips");
  var chips = CUR.map(function (c) {
    var b = el("button", { type: "button", "class": "chip", "aria-pressed": "false" });
    b.appendChild(el("span", { "class": "sw", style: "background: " + c.col }));
    b.appendChild(document.createTextNode(c.name));
    b.addEventListener("click", function () { select(c.id); });
    chipBox.appendChild(b);
    return b;
  });

  function select(id) {
    CUR.forEach(function (c, i) {
      var on = c.id === id;
      var w = on ? 5 : (c.hot ? 2.4 : 1.4);
      var o = on ? 1 : (c.hot ? 0.85 : 0.45);
      strands[i].setAttribute("style", "fill: none; stroke: " + c.col + "; stroke-width: " + w + "; opacity: " + o + "; stroke-linecap: round;");
      chips[i].setAttribute("aria-pressed", on ? "true" : "false");
      if (on) {
        document.getElementById("sel-band").style.background = c.col;
        document.getElementById("sel-name").textContent = c.name;
        document.getElementById("sel-card").textContent = "card · " + c.card;
        document.getElementById("sel-story").textContent = c.story;
        document.getElementById("sel-q").textContent = "“" + c.q + "”";
      }
    });
  }
  select("valued");

  var Q = [
    ["Situated in daily life, over days", "People reflected on one part of life each day for seven days, within their own routines."],
    ["Many ways to respond", "People could write, tick boxes or mark answers. One participant who could not write after an injury used the tick boxes."],
    ["Own words, own language", "The booklet came in three languages. People often wrote in a different language from the one printed."],
    ["Gentle, every page optional", "Prompts were kept low in emotional intensity, and any activity could be skipped. One participant shared things he had not told anyone in years."],
    ["Something to keep and return to", "In interviews, participants returned to their booklets and read their reflections aloud. One asked for a copy to keep."]
  ];
  var qbox = document.getElementById("qualities");
  Q.forEach(function (x) {
    var r = el("div", { "class": "qrow" });
    r.appendChild(el("div", { "class": "k" }, x[0]));
    r.appendChild(el("div", { "class": "v" }, x[1]));
    qbox.appendChild(r);
  });

  var spa = document.getElementById("spa");
  [["social", "social", "What do relationships mean for you?"],
   ["self-efficacy", "self-efficacy", "What do you like to do for yourself? How do you feel about things you can or cannot do?"],
   ["change", "change", "Have you ever had the experience of change and how do you accept the changes that come with time?"],
   ["life-satisfaction", "life satisfaction", "What do you do to increase contentment in your life?"],
   ["decision-making", "decision-making", "Do you reflect on your needs and make appropriate decisions for your life?"],
   ["self-value", "self-value", "What actions can you take right now that will benefit both you and others?"],
   ["age-association", "age association", "How do you remain positive as you age?"],
   ["emotions", "emotions", "Do you trust your inner self? And which emotion feels the clearest to you today?"]].forEach(function (c) {
    var d = el("div");
    d.appendChild(el("img", { src: "images/spa/" + c[0] + ".png", alt: c[1] + " card" }));
    d.appendChild(el("div", { "class": "as" }, c[1]));
    d.appendChild(el("div", { "class": "pr" }, c[2]));
    spa.appendChild(d);
  });

  show(location.hash.slice(1) || "overview");
})();
