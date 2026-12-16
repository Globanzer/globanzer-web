(function () {
  var ES = (document.documentElement.lang || "en").slice(0, 2) === "es";

  function el(tag, cls, text) {
    var node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text != null) node.textContent = text;
    return node;
  }

  /* ---------------- Four steps, each with its exit ---------------- */

  var STEPS = ES
    ? [
        {
          n: "Paso 01",
          name: "¿Hay tracción real?",
          lookLabel: "Qué miramos",
          look:
            "Si la demanda le pertenece a la marca o a un solo producto con un empujón detrás. Una línea que la gente pide por nombre se puede llevar. Un momento de un solo producto, no.",
          exitLabel: "Cuándo nos retiramos",
          exit:
            "Si la marca es un solo artículo y el fabricante ya lo vende él mismo, no hay línea que un retailer pueda llevar. No escribimos."
        },
        {
          n: "Paso 02",
          name: "Quién lo está vendiendo de verdad",
          lookLabel: "Qué miramos",
          look:
            "La diferencia entre los socios que aprobaste y las cuentas que simplemente aparecieron. Nombres, no conteos: por fuera, un distribuidor autorizado y un ocupante se ven idénticos hasta que lees el papel.",
          exitLabel: "Cuándo nos retiramos",
          exit:
            "Si no logramos distinguir a tus socios de tus ocupantes, te preguntamos antes de pedirte nada. Un pitch construido sobre una suposición no le sirve a ninguno de los dos."
        },
        {
          n: "Paso 03",
          name: "¿Alguien domina la categoría?",
          lookLabel: "Qué miramos",
          look:
            "Si las ventas están en manos de un solo revendedor que nunca aprobaste. La concentración no es competencia: es un peaje, y lo pagan todos los demás.",
          exitLabel: "Cuándo nos retiramos",
          exit:
            "Si un revendedor no autorizado domina la categoría, nos vamos. Sumar ahí una puerta autorizada no lo diluye. Lo financia."
        },
        {
          n: "Paso 04",
          name: "¿Otra puerta ayudaría de verdad?",
          lookLabel: "Qué miramos",
          look:
            "Si tus puertas autorizadas actuales ya alcanzan al comprador, o si hay un comprador que ninguna de ellas está colocada para servir.",
          exitLabel: "Cuándo nos retiramos",
          exit:
            "Si tu lista ya cubre a ese comprador, una puerta más es ruido. Te lo diríamos en el primer correo, y preferimos perder la cuenta antes que venderte saturación."
        }
      ]
    : [
        {
          n: "Step 01",
          name: "Is there real pull?",
          lookLabel: "What we look at",
          look:
            "Whether the demand belongs to the brand or to a single product with a push behind it. A line people ask for by name can be carried. A one-product moment cannot.",
          exitLabel: "When we walk away",
          exit:
            "If the brand is one item and the maker already sells it themselves, there is nothing for a retailer to carry. We don't write."
        },
        {
          n: "Step 02",
          name: "Who is actually selling it",
          lookLabel: "What we look at",
          look:
            "The difference between the partners you approved and the accounts that simply appeared. Names, not counts — from the outside, an authorized distributor and a squatter look identical until you read the paper.",
          exitLabel: "When we walk away",
          exit:
            "If we cannot tell your partners from your squatters, we ask you before we ask you for anything. A pitch built on a guess is worth nothing to either of us."
        },
        {
          n: "Step 03",
          name: "Is anyone holding the category?",
          lookLabel: "What we look at",
          look:
            "Whether the sales sit with one reseller you never approved. Concentration is not competition — it is a toll gate, and everyone else pays it.",
          exitLabel: "When we walk away",
          exit:
            "If one unauthorized reseller holds the category, we walk. Adding an authorized door there does not dilute them. It funds them."
        },
        {
          n: "Step 04",
          name: "Would another door actually help?",
          lookLabel: "What we look at",
          look:
            "Whether your existing authorized doors already reach the buyer, or whether there is a buyer none of them is placed to serve.",
          exitLabel: "When we walk away",
          exit:
            "If your roster already covers that buyer, one more door is noise. We would say so in the first email, and we would rather lose the account than sell you crowding."
        }
      ];

  var stepsShell = document.querySelector("[data-steps]");
  if (stepsShell) {
    var current = 0;

    var rail = el("div", "steps-rail");
    var panel = el("div", "steps-panel");

    function paint(focus) {
      rail.textContent = "";
      STEPS.forEach(function (s, i) {
        var b = el("button", "step-pick");
        b.type = "button";
        if (i === current) b.className += " is-open";
        b.appendChild(el("span", "step-n", s.n));
        b.appendChild(el("span", "step-name", s.name));
        b.addEventListener("click", function () {
          current = i;
          paint(true);
        });
        rail.appendChild(b);
      });

      panel.textContent = "";
      var s = STEPS[current];
      var h = el("h3", "step-title", s.name);
      h.tabIndex = -1;
      panel.appendChild(h);
      panel.appendChild(el("p", "step-label", s.lookLabel));
      panel.appendChild(el("p", "step-body", s.look));
      var exitWrap = el("div", "step-exit");
      exitWrap.appendChild(el("p", "step-label step-label-exit", s.exitLabel));
      exitWrap.appendChild(el("p", "step-body", s.exit));
      panel.appendChild(exitWrap);
      if (focus) h.focus({ preventScroll: true });
    }

    stepsShell.appendChild(rail);
    stepsShell.appendChild(panel);
    paint(false);
  }
})();
