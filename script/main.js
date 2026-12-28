/* PlASHOE store front: catalogue rendering, cart drawer, cart page and checkout. */
(function () {
  "use strict";

  var inPages = location.pathname.indexOf("/pages/") !== -1;
  var ROOT = inPages ? "../" : "./";
  var PAGE = inPages ? "" : "pages/";
  var CART_KEY = "plashoe_cart_v1";
  var ORDER_KEY = "plashoe_orders_v1";
  var STARS = '<i class="fa-solid fa-star"></i><i class="fa-solid fa-star"></i><i class="fa-solid fa-star"></i><i class="fa-solid fa-star"></i><i class="fa-solid fa-star"></i>';

  function money(n) {
    return "$" + Number(n).toFixed(2);
  }

  function byId(id) {
    for (var i = 0; i < PRODUCTS.length; i++) {
      if (PRODUCTS[i].id === id) return PRODUCTS[i];
    }
    return null;
  }

  function getCart() {
    var raw;
    try {
      raw = JSON.parse(localStorage.getItem(CART_KEY) || "[]");
    } catch (e) {
      raw = [];
    }
    if (!Array.isArray(raw)) return [];
    return raw.filter(function (line) {
      return byId(line.id) && line.qty > 0;
    });
  }

  function setCart(lines) {
    localStorage.setItem(CART_KEY, JSON.stringify(lines));
    paint();
  }

  function cartCount() {
    return getCart().reduce(function (sum, line) {
      return sum + line.qty;
    }, 0);
  }

  function cartSubtotal() {
    return getCart().reduce(function (sum, line) {
      return sum + byId(line.id).price * line.qty;
    }, 0);
  }

  function addToCart(id, size, qty) {
    var product = byId(id);
    if (!product) return;
    var lines = getCart();
    var wanted = size || product.sizes[0];
    var line = null;
    lines.forEach(function (item) {
      if (item.id === id && item.size === wanted) line = item;
    });
    if (line) {
      line.qty += qty || 1;
    } else {
      lines.push({ id: id, size: wanted, qty: qty || 1 });
    }
    setCart(lines);
    openCart();
  }

  function stepQty(id, size, delta) {
    var lines = getCart();
    lines.forEach(function (item) {
      if (item.id === id && item.size === size) item.qty += delta;
    });
    setCart(
      lines.filter(function (item) {
        return item.qty > 0;
      })
    );
  }

  function removeLine(id, size) {
    setCart(
      getCart().filter(function (item) {
        return !(item.id === id && item.size === size);
      })
    );
  }

  /* ---------- drawer ---------- */

  function drawer() {
    return document.querySelector(".cart");
  }

  function openCart() {
    var box = drawer();
    var shadow = document.querySelector(".shodow");
    if (!box) return;
    box.classList.remove("close");
    box.classList.add("open");
    if (shadow) shadow.style.left = "0";
  }

  function closeCart() {
    var box = drawer();
    var shadow = document.querySelector(".shodow");
    if (!box) return;
    box.classList.add("close");
    box.classList.remove("open");
    if (shadow) shadow.style.left = "-1700px";
  }

  function lineHTML(product, size, qty, compact) {
    return (
      '<div class="card" data-line="' + product.id + '" data-size="' + size + '">' +
      '<div class="img"><img src="' + ROOT + 'images/products/' + product.img + '" alt="' + product.name + '"></div>' +
      '<div class="text">' +
      '<p class="name">' + product.name + "</p>" +
      '<p class="meta">Size ' + size + " &middot; " + money(product.price) + "</p>" +
      '<div class="qtyRow">' +
      '<button type="button" class="qtyBtn" data-step="-1" aria-label="Decrease quantity">-</button>' +
      "<span>" + qty + "</span>" +
      '<button type="button" class="qtyBtn" data-step="1" aria-label="Increase quantity">+</button>' +
      "</div>" +
      '<div class="icons">' +
      '<span class="linePrice">' + money(product.price * qty) + "</span>" +
      '<i class="fa-solid fa-trash removeLine" title="Remove"></i>' +
      "</div></div></div>"
    );
  }

  function paintDrawer() {
    var box = drawer();
    if (!box) return;
    var holder = box.querySelector(".cartItems");
    var sub = box.querySelector(".cartSubtotal");
    var checkout = box.querySelector(".cartCheckout");
    var lines = getCart();
    if (holder) {
      if (!lines.length) {
        holder.innerHTML = '<p class="cartEmpty">Your cart is empty. <a href="' + PAGE + 'collection.html">Start shopping</a>.</p>';
      } else {
        holder.innerHTML = lines
          .map(function (line) {
            return lineHTML(byId(line.id), line.size, line.qty, true);
          })
          .join("");
      }
    }
    if (sub) sub.textContent = money(cartSubtotal());
    if (checkout) {
      checkout.href = PAGE + "checkout.html";
      checkout.classList.toggle("disabled", !lines.length);
    }
  }

  /* ---------- cart page ---------- */

  function paintCartPage() {
    var holder = document.querySelector("[data-cart-page]");
    if (!holder) return;
    var lines = getCart();
    var empty = document.querySelector("[data-cart-empty]");
    var summary = document.querySelector("[data-cart-summary]");
    if (!lines.length) {
      holder.innerHTML = "";
      if (empty) empty.style.display = "block";
      if (summary) summary.style.display = "none";
      return;
    }
    if (empty) empty.style.display = "none";
    if (summary) summary.style.display = "block";
    holder.innerHTML = lines
      .map(function (line) {
        return lineHTML(byId(line.id), line.size, line.qty, false);
      })
      .join("");
    var sub = document.querySelector("[data-cart-subtotal]");
    if (sub) sub.textContent = money(cartSubtotal());
    var count = document.querySelector("[data-cart-count]");
    if (count) count.textContent = String(cartCount());
  }

  /* ---------- checkout ---------- */

  function paintCheckoutSummary() {
    var holder = document.querySelector("[data-checkout-items]");
    if (!holder) return;
    var lines = getCart();
    if (!lines.length) {
      holder.innerHTML = '<p class="cartEmpty">Your cart is empty. <a href="collection.html">Start shopping</a>.</p>';
      return;
    }
    holder.innerHTML = lines
      .map(function (line) {
        var p = byId(line.id);
        return (
          '<div class="sumRow"><span>' + p.name + " &times; " + line.qty + " (size " + line.size + ")</span><span>" +
          money(p.price * line.qty) + "</span></div>"
        );
      })
      .join("");
    var sub = document.querySelector("[data-checkout-subtotal]");
    var total = document.querySelector("[data-checkout-total]");
    if (sub) sub.textContent = money(cartSubtotal());
    if (total) total.textContent = money(cartSubtotal());
  }

  function orderNumber() {
    var now = new Date();
    var stamp = String(now.getFullYear()).slice(2) + String(now.getMonth() + 1).padStart(2, "0") + String(now.getDate()).padStart(2, "0");
    return "PL-" + stamp + "-" + String(Math.floor(Math.random() * 9000) + 1000);
  }

  function bindCheckout() {
    var form = document.querySelector("[data-checkout-form]");
    if (!form) return;
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      var lines = getCart();
      var errors = [];

      function value(name) {
        var field = form.querySelector('[name="' + name + '"]');
        return field ? field.value.trim() : "";
      }

      function mark(name, ok) {
        var field = form.querySelector('[name="' + name + '"]');
        if (!field) return;
        field.classList.toggle("invalid", !ok);
        if (!ok) errors.push(name);
      }

      var name = value("fullname");
      var email = value("email");
      var phone = value("phone");
      var address = value("address");
      var city = value("city");
      var zip = value("zip");
      var payment = form.querySelector('[name="payment"]:checked');

      mark("fullname", name.length >= 2);
      mark("email", /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email));
      mark("phone", /^[0-9+\-\s()]{7,20}$/.test(phone));
      mark("address", address.length >= 5);
      mark("city", city.length >= 2);
      mark("zip", /^[0-9A-Za-z\- ]{3,10}$/.test(zip));

      var errorBox = document.querySelector("[data-checkout-error]");
      if (!lines.length) {
        if (errorBox) {
          errorBox.textContent = "Your cart is empty, so there is nothing to order yet.";
          errorBox.style.display = "block";
        }
        return;
      }
      if (!payment) errors.push("payment");
      if (errors.length) {
        if (errorBox) {
          errorBox.textContent = "Please check the highlighted fields and try again.";
          errorBox.style.display = "block";
        }
        return;
      }
      if (errorBox) errorBox.style.display = "none";

      var order = {
        number: orderNumber(),
        placedAt: new Date().toISOString(),
        customer: { name: name, email: email, phone: phone, address: address, city: city, zip: zip },
        payment: payment.value,
        items: lines.map(function (line) {
          var p = byId(line.id);
          return { id: p.id, name: p.name, size: line.size, qty: line.qty, price: p.price };
        }),
        total: cartSubtotal()
      };

      var orders = [];
      try {
        orders = JSON.parse(localStorage.getItem(ORDER_KEY) || "[]");
      } catch (e) {
        orders = [];
      }
      if (!Array.isArray(orders)) orders = [];
      orders.push(order);
      localStorage.setItem(ORDER_KEY, JSON.stringify(orders));
      localStorage.setItem(CART_KEY, JSON.stringify([]));

      var panel = document.querySelector("[data-order-confirmation]");
      if (panel) {
        panel.querySelector("[data-order-number]").textContent = order.number;
        panel.querySelector("[data-order-total]").textContent = money(order.total);
        panel.querySelector("[data-order-name]").textContent = order.customer.name;
        panel.querySelector("[data-order-email]").textContent = order.customer.email;
        panel.querySelector("[data-order-address]").textContent =
          order.customer.address + ", " + order.customer.city + " " + order.customer.zip;
        panel.querySelector("[data-order-items]").innerHTML = order.items
          .map(function (item) {
            return (
              '<div class="sumRow"><span>' + item.name + " &times; " + item.qty + " (size " + item.size + ")</span><span>" +
              money(item.price * item.qty) + "</span></div>"
            );
          })
          .join("");
        panel.querySelector("[data-order-payment]").textContent =
          order.payment === "cod" ? "Cash on delivery" : "Bank transfer";
        form.style.display = "none";
        panel.style.display = "block";
        panel.scrollIntoView({ behavior: "smooth", block: "start" });
      }
      paint();
    });
  }

  /* ---------- contact ---------- */

  function bindContact() {
    var form = document.querySelector("[data-contact-form]");
    if (!form) return;
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      var name = form.querySelector('[name="cname"]');
      var email = form.querySelector('[name="cemail"]');
      var message = form.querySelector('[name="cmessage"]');
      var ok = true;
      [name, email, message].forEach(function (field) {
        field.classList.remove("invalid");
      });
      if (name.value.trim().length < 2) {
        name.classList.add("invalid");
        ok = false;
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim())) {
        email.classList.add("invalid");
        ok = false;
      }
      if (message.value.trim().length < 10) {
        message.classList.add("invalid");
        ok = false;
      }
      var error = document.querySelector("[data-contact-error]");
      if (!ok) {
        error.textContent = "Please fill in your name, a valid email and a message of at least 10 characters.";
        error.style.display = "block";
        return;
      }
      error.style.display = "none";
      var subject = "PlASHOE enquiry from " + name.value.trim();
      var body = message.value.trim() + "\n\n" + name.value.trim() + "\n" + email.value.trim();
      var panel = document.querySelector("[data-contact-result]");
      panel.querySelector("[data-contact-summary]").textContent =
        "From " + name.value.trim() + " (" + email.value.trim() + ")\n\n" + message.value.trim();
      var link = panel.querySelector("[data-contact-mail]");
      link.href = "mailto:hello@plashoe.example?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);
      panel.style.display = "block";
    });
  }

  /* ---------- catalogue ---------- */

  function cardHTML(product) {
    var sizes = product.sizes
      .map(function (size) {
        return '<option value="' + size + '">' + size + "</option>";
      })
      .join("");
    return (
      '<div class="product' + (product.oldPrice ? " sale" : "") + '">' +
      '<div class="img"><img src="' + ROOT + 'images/products/' + product.img + '" alt="' + product.name + '">' +
      '<button type="button" class="addBtn" data-add="' + product.id + '">Add To Cart</button></div>' +
      '<div class="text">' +
      '<p class="name">' + product.name + "</p>" +
      "<p>" + (product.oldPrice ? "<s>" + money(product.oldPrice) + "</s> " : "") + "<span>" + money(product.price) + "</span></p>" +
      '<div class="stars">' + STARS + "</div>" +
      '<div class="pick"><label for="size-' + product.id + '">Size</label>' +
      '<select class="sizeSel" id="size-' + product.id + '" data-size-for="' + product.id + '">' + sizes + "</select></div>" +
      "</div></div>"
    );
  }

  function paintGrids() {
    var grids = document.querySelectorAll("[data-products]");
    Array.prototype.forEach.call(grids, function (grid) {
      var filter = grid.getAttribute("data-products");
      var list = PRODUCTS.filter(function (product) {
        if (filter === "sale") return Boolean(product.oldPrice);
        if (filter === "all" || !filter) return true;
        return product.category === filter;
      });
      if (filter === "featured") {
        list = PRODUCTS.filter(function (product) {
          return Boolean(product.oldPrice);
        }).slice(0, 6);
      }
      grid.innerHTML = list.map(cardHTML).join("");
    });
  }

  /* ---------- wiring ---------- */

  function paint() {
    var badge = document.querySelector(".numberOfProduct");
    if (badge) badge.textContent = String(cartCount());
    paintDrawer();
    paintCartPage();
    paintCheckoutSummary();
  }

  function bind() {
    document.addEventListener("click", function (event) {
      var addBtn = event.target.closest ? event.target.closest("[data-add]") : null;
      if (addBtn) {
        event.preventDefault();
        var id = addBtn.getAttribute("data-add");
        var select = document.querySelector('[data-size-for="' + id + '"]');
        addToCart(id, select ? select.value : null, 1);
        return;
      }
      var cartIcon = event.target.closest ? event.target.closest(".cartIcon") : null;
      if (cartIcon) {
        event.preventDefault();
        openCart();
        return;
      }
      var closer = event.target.closest ? event.target.closest(".delete") : null;
      if (closer) {
        closeCart();
        return;
      }
      if (event.target.classList && event.target.classList.contains("shodow")) {
        closeCart();
        return;
      }
      var step = event.target.closest ? event.target.closest("[data-step]") : null;
      if (step) {
        var card = step.closest(".card");
        if (card) stepQty(card.getAttribute("data-line"), card.getAttribute("data-size"), Number(step.getAttribute("data-step")));
        return;
      }
      var remove = event.target.closest ? event.target.closest(".removeLine") : null;
      if (remove) {
        var row = remove.closest(".card");
        if (row) removeLine(row.getAttribute("data-line"), row.getAttribute("data-size"));
      }
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") closeCart();
    });

    bindCheckout();
    bindContact();
  }

  document.addEventListener("DOMContentLoaded", function () {
    paintGrids();
    bind();
    paint();
    var clear = document.querySelector("[data-clear-cart]");
    if (clear) {
      clear.addEventListener("click", function () {
        setCart([]);
      });
    }
  });
})();
