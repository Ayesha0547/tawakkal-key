/* js/main.js
   Tawakkal Key — Frontend logic (localStorage demo)
   Features: products, filters, search, cart, wishlist, orders, admin, reviews, blog, newsletter, currency
*/

(() => {
  /* -------------------------
     Storage keys & currency
     ------------------------- */
  const KEY_PRODUCTS = 'tk_products_v3';
  const KEY_CART     = 'tk_cart_v3';
  const KEY_WISHLIST = 'tk_wishlist_v3';
  const KEY_ORDERS   = 'tk_orders_v3';
  const KEY_REVIEWS  = 'tk_reviews_v3';
  const KEY_BLOGS    = 'tk_blogs_v3';
  const KEY_USERS    = 'tk_users_v3';
  const DEFAULT_CURRENCY = localStorage.getItem('tk_currency') || 'PKR';
  const CURRENCY_RATES = { PKR: 1, USD: 0.0056 }; // demo conversions

  /* -------------------------
     Default product data (Car remotes / accessories)
     Put real images in /assets/images/ or /images/
     ------------------------- */
  const DEFAULT_PRODUCTS = [
    { id:1,  title:'Universal Car Remote X1',      price:2500,  category:'Remotes', img:'assets/images/remote1.jpg', images:['assets/images/remote1.jpg','assets/images/remote1-2.jpg'], rating:4, desc:'Universal remote compatible with many models. Easy programming.'},
    { id:2,  title:'Smart Key Fob Pro',            price:4200,  category:'Keys',    img:'assets/images/key1.jpg',    images:['assets/images/key1.jpg'], rating:5, desc:'Smart key fob with immobilizer support and spare key cut.'},
    { id:3,  title:'Remote Battery Pack (4pcs)',   price:450,   category:'Accessories', img:'assets/images/battery.jpg', images:['assets/images/battery.jpg'], rating:4, desc:'Pack of high-quality CR2032 batteries for remotes.'},
    { id:4,  title:'Key Cover Silicone (Black)',   price:350,   category:'Accessories', img:'assets/images/cover-black.jpg', images:['assets/images/cover-black.jpg'], rating:4, desc:'Premium silicone cover for remote protection.'},
    { id:5,  title:'Remote Programming Service',   price:1200,  category:'Services', img:'assets/images/programming.jpg', images:['assets/images/programming.jpg'], rating:5, desc:'We program your remote on-site or in-shop. Compatible models listed in product page.'},
    { id:6,  title:'Waterproof Remote Case',       price:650,   category:'Accessories', img:'assets/images/waterproof.jpg', images:['assets/images/waterproof.jpg'], rating:4, desc:'IP67 casing for remotes used in harsh conditions.'},
    { id:7,  title:'OEM Replacement Key Blade',    price:900,   category:'Keys',    img:'assets/images/keyblade.jpg', images:['assets/images/keyblade.jpg'], rating:4, desc:'Cut to code key blade matching your vehicle key.'},
    { id:8,  title:'Remote Antenna Upgrade',       price:1800,  category:'Accessories', img:'assets/images/antenna.jpg', images:['assets/images/antenna.jpg'], rating:3, desc:'Extend remote range with antenna upgrade.'}
  ];

  /* -------------------------
     Simple storage helpers
     ------------------------- */
  function load(key, fallback=null){
    try { const raw = localStorage.getItem(key); return raw ? JSON.parse(raw) : fallback; }
    catch(e){ console.error('load error', e); return fallback; }
  }
  function save(key, value){
    try { localStorage.setItem(key, JSON.stringify(value)); }
    catch(e){ console.error('save error', e); }
  }

  // initialize if missing
  if(!load(KEY_PRODUCTS)) save(KEY_PRODUCTS, DEFAULT_PRODUCTS);
  if(!load(KEY_BLOGS)) save(KEY_BLOGS, [
    {id:1, title:'How to Program a Universal Remote', excerpt:'Step-by-step basics for common brands.', date:'2025-10-01'},
    {id:2, title:'Choosing the Right Remote Battery', excerpt:'Battery tips & maintenance.', date:'2025-09-12'}
  ]);

  /* -------------------------
     Helpers
     ------------------------- */
  const $ = s => document.querySelector(s);
  const $$ = s => Array.from(document.querySelectorAll(s));
  const q = name => new URLSearchParams(location.search).get(name);
  function clamp(v,min,max){ return Math.max(min, Math.min(max, v)); }

  function formatPrice(amount){
    // amount in PKR by default
    const cur = localStorage.getItem('tk_currency') || DEFAULT_CURRENCY;
    const rate = CURRENCY_RATES[cur] || 1;
    if(cur === 'USD') return `$ ${(amount * rate).toFixed(2)}`;
    return `PKR ${Math.round(amount * rate).toLocaleString()}`;
  }

  /* -------------------------
     Cart functions
     ------------------------- */
  function cartLoad(){ return load(KEY_CART, []); }
  function cartSave(cart){ save(KEY_CART, cart); updateCartCount(); }
  function updateCartCount(){
    const count = cartLoad().reduce((s,i)=> s + (i.qty||0), 0);
    $$('#cartCount, #cartCount2, #cartCount3').forEach(el => { if(el) el.textContent = count; });
  }
  function addToCart(productId, qty=1){
    const prods = load(KEY_PRODUCTS);
    const p = prods.find(x=>x.id===productId);
    if(!p) return alert('Product not found');
    const cart = cartLoad();
    const existing = cart.find(i=>i.id===productId);
    if(existing) existing.qty = existing.qty + qty;
    else cart.push({ id: p.id, title: p.title, price: p.price, qty: qty, img: p.img });
    cartSave(cart);
    alert('✅ Added to cart');
    renderCartPage();
  }
  function removeFromCart(id){
    let cart = cartLoad();
    cart = cart.filter(i=> i.id !== id);
    cartSave(cart);
    renderCartPage();
  }
  function updateCartQty(id, qty){
    const cart = cartLoad();
    const item = cart.find(i=>i.id===id);
    if(!item) return;
    item.qty = Math.max(1, Number(qty) || 1);
    cartSave(cart);
    renderCartPage();
  }

  /* -------------------------
     Wishlist functions
     ------------------------- */
  function wishlistLoad(){ return load(KEY_WISHLIST, []); }
  function wishlistSave(arr){ save(KEY_WISHLIST, arr); }
  function toggleWishlist(id){
    const list = wishlistLoad();
    const idx = list.indexOf(id);
    if(idx === -1) list.push(id);
    else list.splice(idx,1);
    wishlistSave(list);
    renderWishlistPage();
    alert('Wishlist updated');
  }

  /* -------------------------
     Render Featured (index)
     ------------------------- */
  function renderFeatured(){
    const el = $('#featuredGrid'); if(!el) return;
    const prods = load(KEY_PRODUCTS).slice(0,6);
    el.innerHTML = prods.map(p => `
      <div class="col-sm-6 col-md-4 col-lg-3">
        <div class="card product-card h-100" data-id="${p.id}">
          <img src="${p.img}" class="card-img-top" alt="${p.title}">
          <div class="card-body d-flex flex-column">
            <h5>${p.title}</h5>
            <p class="product-meta">${p.category}</p>
            <div class="mt-auto d-flex justify-content-between align-items-center">
              <div class="price">${formatPrice(p.price)}</div>
              <div>
                <a href="product-detail.html?id=${p.id}" class="btn btn-sm btn-outline-light">View</a>
                <button class="btn btn-sm btn-accent add-to-cart" data-id="${p.id}">Add</button>
              </div>
            </div>
          </div>
        </div>
      </div>`).join('');
  }

  /* -------------------------
     Products page: filters & render
     ------------------------- */
  function renderProductsPage(){
    const grid = $('#productsGrid'); if(!grid) return;
    const products = load(KEY_PRODUCTS);

    // controls
    const searchInput = $('#searchInput');
    const categoryFilter = $('#categoryFilter');
    const priceFilter = $('#priceFilter');
    const priceValue = $('#priceValue');
    const ratingFilter = $('#ratingFilter');
    const pagination = $('#pagination');

    // populate categories once
    if(categoryFilter && categoryFilter.options.length <= 1){
      const cats = Array.from(new Set(products.map(p=>p.category)));
      cats.forEach(c => categoryFilter.appendChild(new Option(c,c)));
    }

    let state = { page:1, perPage:12 };

    function applyFilters(){
      let out = products.slice();
      const qtxt = searchInput ? searchInput.value.trim().toLowerCase() : '';
      const cat = categoryFilter ? categoryFilter.value : '';
      const maxP = priceFilter ? Number(priceFilter.value) : Infinity;
      const minR = ratingFilter ? Number(ratingFilter.value) : 0;

      if(qtxt) out = out.filter(p => (p.title + ' ' + (p.desc||'')).toLowerCase().includes(qtxt));
      if(cat) out = out.filter(p => p.category === cat);
      if(maxP < Infinity) out = out.filter(p => p.price <= maxP);
      if(minR) out = out.filter(p => p.rating >= minR);
      return out;
    }

    function render(){
      const filtered = applyFilters();
      const pages = Math.max(1, Math.ceil(filtered.length / state.perPage));
      state.page = clamp(state.page, 1, pages);
      const start = (state.page - 1) * state.perPage;
      const subset = filtered.slice(start, start + state.perPage);

      grid.innerHTML = subset.map(p => `
        <div class="col-sm-6 col-md-4 col-lg-3">
          <div class="card product-card h-100">
            <img src="${p.img}" class="card-img-top" alt="${p.title}">
            <div class="card-body d-flex flex-column">
              <h5>${p.title}</h5>
              <p class="product-meta">${p.category}</p>
              <div class="mt-auto d-flex justify-content-between align-items-center">
                <div class="price">${formatPrice(p.price)}</div>
                <div>
                  <a href="product-detail.html?id=${p.id}" class="btn btn-sm btn-outline-light">View</a>
                  <button class="btn btn-sm btn-accent add-to-cart" data-id="${p.id}">Add</button>
                </div>
              </div>
            </div>
          </div>
        </div>`).join('') || `<div class="col-12 text-center text-secondary">No products found.</div>`;

      // pagination
      if(pagination){
        pagination.innerHTML = '';
        for(let i=1;i<=pages;i++){
          const li = document.createElement('li');
          li.className = 'page-item' + (i===state.page ? ' active' : '');
          li.innerHTML = `<a class="page-link bg-dark text-light border-secondary" href="#">${i}</a>`;
          li.addEventListener('click', e => { e.preventDefault(); state.page = i; render(); });
          pagination.appendChild(li);
        }
      }
    }

    // events
    if(searchInput) searchInput.oninput = () => { state.page=1; render(); };
    if(categoryFilter) categoryFilter.onchange = () => { state.page=1; render(); };
    if(priceFilter) priceFilter.oninput = () => { priceValue.textContent = priceFilter.value; state.page=1; render(); };
    if(ratingFilter) ratingFilter.onchange = () => { state.page=1; render(); };
    const clearBtn = $('#clearFilters'); if(clearBtn) clearBtn.onclick = (e)=> { e.preventDefault(); if(searchInput) searchInput.value=''; if(categoryFilter) categoryFilter.value=''; if(priceFilter) priceFilter.value=priceFilter.max; if(priceValue) priceValue.textContent = priceFilter.value; if(ratingFilter) ratingFilter.value=''; render(); };

    render();

    // add-to-cart on grid
    grid.addEventListener('click', e => {
      const btn = e.target.closest('.add-to-cart');
      if(!btn) return;
      addToCart(Number(btn.dataset.id) || 0, 1);
    });
  }

  /* -------------------------
     Product detail & gallery
     ------------------------- */
  function renderProductDetail(){
    const idParam = q('id');
    if(!idParam) return;
    const id = Number(idParam);
    const prods = load(KEY_PRODUCTS);
    const p = prods.find(x => x.id === id);
    if(!p) return;
    const wrapper = $('#productDetail'); if(!wrapper) return;

    wrapper.innerHTML = `
      <div class="col-md-6">
        <div id="gallery">
          <img id="mainImg" src="${p.images && p.images.length ? p.images[0] : p.img}" alt="${p.title}" class="img-fluid rounded">
          <div class="d-flex gap-2 mt-2">
            ${(p.images || []).map(src => `<img class="thumb" data-src="${src}" src="${src}" />`).join('')}
          </div>
        </div>
      </div>
      <div class="col-md-6">
        <h2>${p.title}</h2>
        <p class="text-secondary">${p.category}</p>
        <h4 class="text-accent">${formatPrice(p.price)}</h4>
        <p>${p.desc}</p>
        <div class="mb-3">
          <label class="form-label">Quantity</label>
          <input id="pdQty" type="number" class="form-control w-auto" value="1" min="1">
        </div>
        <div class="d-flex gap-2">
          <button id="pdAddCart" class="btn btn-accent">Add to Cart</button>
          <button id="pdWishlist" class="btn btn-outline-light">Wishlist</button>
        </div>
      </div>
    `;

    // gallery thumbnails
    $$('.thumb').forEach(t => t.addEventListener('click', e => { $('#mainImg').src = e.target.dataset.src; }));

    $('#pdAddCart') && $('#pdAddCart').addEventListener('click', () => {
      const qty = Number($('#pdQty').value) || 1;
      addToCart(p.id, qty);
    });

    $('#pdWishlist') && $('#pdWishlist').addEventListener('click', ()=> toggleWishlist(p.id));

    // reviews
    renderReviewsList(p.id);
  }

  /* -------------------------
     Reviews (store in KEY_REVIEWS as object: {productId: [reviews]})
     ------------------------- */
  function renderReviewsList(productId){
    const reviews = load(KEY_REVIEWS) || {};
    const list = reviews[productId] || [];
    const container = $('#reviewsList'); if(!container) return;
    container.innerHTML = list.length ? list.map(r => `<div class="mb-2"><strong>${r.name}</strong> — ${'★'.repeat(r.rating)}<div class="small text-secondary">${r.text || ''}</div></div>`).join('') : '<div class="text-secondary">No reviews yet.</div>';

    const form = $('#reviewForm');
    if(!form) return;
    form.onsubmit = e => {
      e.preventDefault();
      const rating = Number($('#reviewRating').value) || 5;
      const name = ($('#reviewName').value || 'Anonymous').trim();
      const revs = load(KEY_REVIEWS) || {};
      revs[productId] = revs[productId] || [];
      revs[productId].push({ rating, name, text: '' });
      save(KEY_REVIEWS, revs);
      renderReviewsList(productId);
      form.reset();
      alert('Review submitted (demo).');
    };
  }

  /* -------------------------
     Cart page rendering
     ------------------------- */
  function renderCartPage(){
    const el = $('#cartItems'); if(!el) return;
    const cart = cartLoad();
    if(cart.length === 0){
      el.innerHTML = `<div class="text-secondary p-3">Your cart is empty.</div>`;
      $('#cartTotal') && ($('#cartTotal').textContent = formatPrice(0));
      return;
    }
    el.innerHTML = cart.map(item => {
      const sub = item.qty * item.price;
      return `
        <div class="card mb-3 p-2 bg-black">
          <div class="d-flex align-items-center">
            <img src="${item.img}" style="width:90px;height:90px;object-fit:cover;border-radius:8px" class="me-3">
            <div class="flex-fill">
              <h6 class="mb-1">${item.title}</h6>
              <div class="d-flex gap-2 align-items-center mt-2">
                <input class="form-control form-control-sm w-auto cart-qty" data-id="${item.id}" value="${item.qty}" min="1" type="number">
                <div class="ms-auto fw-bold">${formatPrice(sub)}</div>
                <button class="btn btn-sm btn-danger ms-2 remove-cart" data-id="${item.id}">Remove</button>
              </div>
            </div>
          </div>
        </div>`;
    }).join('');
    const total = cart.reduce((s,i)=> s + i.qty * i.price, 0);
    $('#cartTotal') && ($('#cartTotal').textContent = formatPrice(total));

    // attach events
    $$('.remove-cart').forEach(b => b.addEventListener('click', e => removeFromCart(Number(e.target.dataset.id))));
    $$('.cart-qty').forEach(inp => inp.addEventListener('change', e => updateCartQty(Number(e.target.dataset.id), Number(e.target.value))));
  }

  /* -------------------------
     Checkout page
     ------------------------- */
  function initCheckout(){
    const form = $('#checkoutForm'); if(!form) return;
    const summaryEl = $('#checkoutSummary');
    const cart = cartLoad();
    if(summaryEl){
      if(cart.length === 0) summaryEl.innerHTML = '<div class="text-secondary">Your cart is empty.</div>';
      else summaryEl.innerHTML = cart.map(i => `<div class="d-flex justify-content-between small"><div>${i.title} x ${i.qty}</div><div>${formatPrice(i.qty * i.price)}</div></div>`).join('') + `<hr><div class="d-flex justify-content-between"><strong>Total</strong><strong>${formatPrice(cart.reduce((s,i)=> s + i.qty * i.price,0))}</strong></div>`;
    }

    form.onsubmit = e => {
      e.preventDefault();
      const orders = load(KEY_ORDERS) || [];
      const newOrder = {
        id: 'ORD' + Date.now(),
        date: new Date().toISOString(),
        items: cartLoad(),
        total: cartLoad().reduce((s,i)=> s + i.qty * i.price, 0),
        status: 'Processing'
      };
      orders.unshift(newOrder);
      save(KEY_ORDERS, orders);
      localStorage.removeItem(KEY_CART);
      updateCartCount();
      if($('#checkoutMsg')) $('#checkoutMsg').textContent = 'Order placed (demo). ID: ' + newOrder.id;
      setTimeout(()=> location.href = 'orders.html', 1200);
    };
  }

  /* -------------------------
     Orders page
     ------------------------- */
  function renderOrdersPage(){
    const container = $('#ordersTable'); if(!container) return;
    const orders = load(KEY_ORDERS) || [];
    if(orders.length === 0) { container.innerHTML = '<div class="text-secondary p-3">No orders yet.</div>'; return; }
    container.innerHTML = orders.map(o => `
      <div class="card mb-2 p-3 bg-black">
        <div class="d-flex justify-content-between">
          <div><strong>${o.id}</strong><div class="small text-secondary">${new Date(o.date).toLocaleString()}</div></div>
          <div><strong>${formatPrice(o.total)}</strong><div class="small text-secondary">${o.status}</div></div>
        </div>
      </div>`).join('');
  }

  /* -------------------------
     Admin: add/list/delete products
     ------------------------- */
  function initAdmin(){
    const form = $('#adminAddForm'); if(!form) return;
    form.onsubmit = e => {
      e.preventDefault();
      const name = $('#adminName').value.trim();
      const price = Number($('#adminPrice').value) || 0;
      const cat = $('#adminCategory').value.trim() || 'Uncategorized';
      const img = $('#adminImgUrl').value.trim() || 'assets/images/prod-placeholder.jpg';
      const desc = $('#adminDesc').value.trim();
      const prods = load(KEY_PRODUCTS) || [];
      const nextId = prods.length ? Math.max(...prods.map(p=>p.id)) + 1 : 1;
      prods.push({ id: nextId, title: name, price, category: cat, img, images:[img], rating:4, desc });
      save(KEY_PRODUCTS, prods);
      renderAdminProducts();
      form.reset();
      alert('Product added (local demo).');
    };
    renderAdminProducts();
  }

  function renderAdminProducts(){
    const listWrap = $('#adminProductsList'); if(!listWrap) return;
    const prods = load(KEY_PRODUCTS) || [];
    listWrap.innerHTML = prods.map(p => `
      <div class="card mb-2 p-2 bg-black d-flex align-items-center">
        <div class="d-flex align-items-center w-100">
          <img src="${p.img}" width="80" class="me-3" style="object-fit:cover;border-radius:6px"/>
          <div class="flex-fill">
            <strong>${p.title}</strong>
            <div class="small text-secondary">${p.category} — ${formatPrice(p.price)}</div>
          </div>
          <div><button class="btn btn-sm btn-outline-light" data-delete="${p.id}">Delete</button></div>
        </div>
      </div>`).join('');
    listWrap.querySelectorAll('[data-delete]').forEach(btn => btn.addEventListener('click', e => {
      const id = Number(e.target.dataset.delete);
      const remaining = (load(KEY_PRODUCTS) || []).filter(p => p.id !== id);
      save(KEY_PRODUCTS, remaining);
      renderAdminProducts();
    }));
  }

  /* -------------------------
     Wishlist page render
     ------------------------- */
  function renderWishlistPage(){
    const wrap = $('#wishlistItems'); if(!wrap) return;
    const ids = wishlistLoad();
    const prods = load(KEY_PRODUCTS) || [];
    if(ids.length === 0){ wrap.innerHTML = '<div class="text-secondary p-3">Your wishlist is empty.</div>'; return; }
    wrap.innerHTML = ids.map(id => {
      const p = prods.find(x=>x.id===id);
      if(!p) return '';
      return `
        <div class="col-md-6 col-lg-4">
          <div class="card p-2 bg-black">
            <img src="${p.img}" class="img-fluid mb-2" style="height:140px;object-fit:cover;border-radius:6px">
            <h6 class="wish-title">${p.title}</h6>
            <div class="small text-secondary">${p.category}</div>
            <div class="d-flex gap-2 mt-2">
              <button class="btn btn-accent add-to-cart" data-id="${p.id}">Add to Cart</button>
              <button class="btn btn-outline-light" data-remove="${p.id}">Remove</button>
            </div>
          </div>
        </div>`;
    }).join('');
    // attach handlers
    wrap.querySelectorAll('[data-remove]').forEach(b => b.addEventListener('click', e => {
      const id = Number(e.target.dataset.remove);
      const arr = wishlistLoad().filter(x=>x!==id);
      wishlistSave(arr);
      renderWishlistPage();
    }));
    wrap.querySelectorAll('.add-to-cart').forEach(b => b.addEventListener('click', e => addToCart(Number(e.target.dataset.id),1)));
  }

  /* -------------------------
     Blog render
     ------------------------- */
  function renderBlog(){
    const wrap = $('#blogList'); if(!wrap) return;
    const blogs = load(KEY_BLOGS) || [];
    if(!blogs.length) { wrap.innerHTML = '<div class="text-secondary">No posts yet.</div>'; return; }
    wrap.innerHTML = blogs.map(b => `
      <div class="col-md-6">
        <div class="card p-3 bg-black">
          <h5>${b.title}</h5>
          <div class="small text-secondary">${b.date}</div>
          <p class="text-secondary">${b.excerpt}</p>
          <a class="text-accent" href="#">Read more →</a>
        </div>
      </div>`).join('');
  }

  /* -------------------------
     Newsletter & Contact
     ------------------------- */
  function initNewsletter(){
    const form = $('#newsletterForm'); if(!form) return;
    form.onsubmit = e => {
      e.preventDefault();
      const mail = form.querySelector('input[type="email"]').value;
      if(!/.+@.+\..+/.test(mail)) return alert('Enter a valid email');
      alert('Subscribed: ' + mail + ' (demo)');
      form.reset();
    };
  }

  function initContact(){
    const form = $('#contactForm'); if(!form) return;
    form.onsubmit = e => {
      e.preventDefault();
      $('#contactMsg') && ($('#contactMsg').textContent = 'Message sent (demo). We will contact you soon.');
      form.reset();
    };
  }

  /* -------------------------
     Account (simple auth simulation)
     ------------------------- */
  function initAuth(){
    const signupForm = $('#signupForm');
    if(signupForm){
      signupForm.onsubmit = e => {
        e.preventDefault();
        const name = $('#signupName').value.trim();
        const email = $('#signupEmail').value.trim();
        const pass = $('#signupPass').value;
        if(!email || !pass) return alert('Email & password required');
        const users = load(KEY_USERS) || [];
        if(users.find(u=>u.email === email)) return alert('User exists');
        users.push({ name, email, pass });
        save(KEY_USERS, users);
        alert('Account created (demo). Please login.');
        location.href = 'login.html';
      };
    }
    const loginForm = $('#loginForm');
    if(loginForm){
      loginForm.onsubmit = e => {
        e.preventDefault();
        const email = $('#loginEmail').value.trim();
        const pass = $('#loginPass').value;
        const users = load(KEY_USERS) || [];
        const u = users.find(x => x.email === email && x.pass === pass);
        if(!u) return alert('Invalid credentials (demo)');
        localStorage.setItem('tk_user', JSON.stringify({ name: u.name, email: u.email }));
        alert('Logged in (demo)');
        location.href = 'account.html';
      };
    }
  }

  /* -------------------------
     Account page render
     ------------------------- */
  function renderAccount(){
    const user = JSON.parse(localStorage.getItem('tk_user') || '{}');
    if(user && user.name) $('#acctName') && ($('#acctName').textContent = `Hello, ${user.name}`);
    const recent = $('#recentOrdersCard'); if(!recent) return;
    const orders = load(KEY_ORDERS) || [];
    recent.innerHTML = orders.length ? `<h5>Recent Orders</h5>` + orders.slice(0,3).map(o=>`<div class="small text-secondary mb-2">${o.id} — ${new Date(o.date).toLocaleDateString()} — ${formatPrice(o.total)}</div>`).join('') : '<div class="text-secondary">No recent orders</div>';
  }

  /* -------------------------
     Currency switcher
     ------------------------- */
  function initCurrencySwitcher(){
    $$('.currency').forEach(a => a.addEventListener('click', e => {
      e.preventDefault();
      const curr = e.target.dataset.curr;
      localStorage.setItem('tk_currency', curr);
      location.reload();
    }));
  }

  /* -------------------------
     Utility / global attachments
     ------------------------- */
  function attachGlobals(){
    // generic add-to-cart by data-id
    document.body.addEventListener('click', e => {
      const btn = e.target.closest('.add-to-cart');
      if(btn && btn.dataset.id) { e.preventDefault(); addToCart(Number(btn.dataset.id), 1); }
    });
    // simple remove wishlist handler delegated (if any)
    document.body.addEventListener('click', e => {
      const rem = e.target.closest('[data-remove-wishlist]');
      if(rem){ const id = Number(rem.dataset.removeWishlist); const arr = wishlistLoad().filter(x=>x!==id); wishlistSave(arr); renderWishlistPage(); }
    });
    // update delete cart or admin buttons handled inside respective render functions
  }

  /* -------------------------
     Init / router
     ------------------------- */
  function init(){
    updateCartCount();
    attachGlobals();
    renderFeatured();
    renderBlog();

    const page = location.pathname.split('/').pop() || 'index.html';
    if(page === 'products.html') renderProductsPage();
    if(page === 'product-detail.html') renderProductDetail();
    if(page === 'cart.html') renderCartPage();
    if(page === 'checkout.html') initCheckout();
    if(page === 'admin.html') initAdmin();
    if(page === 'orders.html') renderOrdersPage();
    if(page === 'wishlist.html') renderWishlistPage();
    if(page === 'blog.html') renderBlog();
    if(page === 'contact.html') initContact();
    if(page === 'signup.html' || page === 'login.html') initAuth();
    if(page === 'account.html') renderAccount();

    initNewsletter();
    initCurrencySwitcher();
    // render admin products in case the admin page loaded content relies on it
    renderAdminProducts(); // safely defined earlier
  }

  /* renderAdminProducts is used above but declared later; define safe shim if not present */
  function renderAdminProducts(){ const el = $('#adminProductsList'); if(!el) return; const prods = load(KEY_PRODUCTS)||[]; el.innerHTML = prods.map(p=>`<div class="card mb-2 p-2 bg-black d-flex align-items-center"><div class="d-flex w-100 align-items-center"><img src="${p.img}" width="80" class="me-3"/><div class="flex-fill"><strong>${p.title}</strong><div class="small text-secondary">${p.category} — ${formatPrice(p.price)}</div></div><div><button class="btn btn-sm btn-outline-light" data-delete="${p.id}">Delete</button></div></div></div>`).join(''); el.querySelectorAll('[data-delete]').forEach(b=>b.addEventListener('click', e=>{ const id = Number(e.target.dataset.delete); const remaining = (load(KEY_PRODUCTS)||[]).filter(x=>x.id!==id); save(KEY_PRODUCTS, remaining); renderAdminProducts(); })); }

  /* -------------------------
     DOM ready
     ------------------------- */
  document.addEventListener('DOMContentLoaded', init);

  // expose a few functions for inline handlers (optional)
  window.addToCart = addToCart;
  window.toggleWishlist = toggleWishlist;
  window.addToCartById = addToCart;
  window.renderCartPage = renderCartPage;
  window.renderWishlistPage = renderWishlistPage;
  window.renderProductsPage = renderProductsPage;
  window.renderProductDetail = renderProductDetail;
  window.renderOrdersPage = renderOrdersPage;
  window.initCheckout = initCheckout;

})();

// --- CART SYSTEM --- //
let cart = JSON.parse(localStorage.getItem("cart")) || [];

// Add to cart button
document.querySelectorAll(".add-to-cart").forEach(btn => {
  btn.addEventListener("click", function() {
    const productCard = this.closest(".card");
    const title = productCard.querySelector(".card-title").innerText;
    const price = productCard.querySelector(".card-text").innerText;
    const img = productCard.querySelector("img").src;

    let product = { title, price, img };

    cart.push(product);
    localStorage.setItem("cart", JSON.stringify(cart));

    alert(`${title} added to cart!`);
  });
});

// Show cart items on cart.html
if (document.getElementById("cartItems")) {
  let cartItems = document.getElementById("cartItems");
  cart.forEach((item, index) => {
    cartItems.innerHTML += `
      <div class="card bg-black border-secondary text-light mb-3">
        <div class="row g-0">
          <div class="col-md-3">
            <img src="${item.img}" class="img-fluid rounded-start" alt="${item.title}">
          </div>
          <div class="col-md-9">
            <div class="card-body">
              <h5 class="card-title">${item.title}</h5>
              <p class="card-text">${item.price}</p>
              <button class="btn btn-sm btn-danger remove-item" data-index="${index}">Remove</button>
            </div>
          </div>
        </div>
      </div>
    `;
  });

  // remove button
  document.querySelectorAll(".remove-item").forEach(btn => {
    btn.addEventListener("click", function() {
      let index = this.dataset.index;
      cart.splice(index, 1);
      localStorage.setItem("cart", JSON.stringify(cart));
      location.reload();
    });
  });
}

