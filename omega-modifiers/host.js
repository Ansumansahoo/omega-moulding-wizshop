// Prototype only: opens the Omega order app in place of the built-in Customize drawer, as WizShop does.
// It sends one message with the product, receives ADD_TO_CART and adds or updates the cart line.
// Order data for each product is in parts.js. Canadian prices are not in the app, so CAD keeps the old drawer.
(() => {
  const old_open = openCustomize, old_estimate = lineEst, old_cart_line = cartLine;
  const WAREHOUSE_KEYS = ['GA', 'NY', 'LA', 'IL', 'SF'];
  const ALLOWANCES = ['Standard 1/8 allowance', '1/16 allowance', '3/16 canvas allowance', 'Exact', 'Sight size', 'Outside dimensions'];
  const LENGTHS = ['Full lengths', 'Cut in half', 'Cut 3 & balance', 'Cut 4 & balance', 'Cut 5 & balance', 'Other'];
  const PARTS = Object.fromEntries(OMEGA_PARTS.trim().split('\n').map((row) => [row.split('~')[0], row.split('~')]));
  const SIZES = [];
  for (let n = 64; n <= 1920; n++) {
    let top = n & 15, base = 16;
    while (top && !(top & 1)) { top /= 2; base /= 2; }
    SIZES.push((n >> 4) + (top ? ` ${top}/${base}` : ''));
  }
  const cents = (amount) => Math.round(amount * 100) / 100;
  const plain_id = (id) => id.replace(/-(EX|VN)$/, '');
  let open_order = null;

  const modifier = (id, name, parent, parent_values, values) => ({
    id, unique_id: id, name, type: values ? 'Single Select' : 'Text', display_type: values ? 'Dropdown' : 'Text Input',
    pricing_logic: { type: values ? 'SKIP' : 'NA', percentage: null }, parent_modifier_id: parent || null, parent_modifier_values: parent_values || [],
    options: (values || []).map((value, i) => ({ id: `${id}::${value}`, name: value, display_name: value, price: 0, suffix: '', is_default: !i })),
  });

  const read_part = (sku) => {
    const row = PARTS[sku], attributes = {}, modifiers = [];
    const set = (names, values) => names.forEach((name, i) => { if (values[i]) attributes['Omega ' + name] = { value: values[i] }; });
    if (row && row[1][0] !== 'U') {
      const [, kind, flags, tiers, width, min, box, chop, status] = row, root = 'MLD-' + kind;
      set(['Order Kind', 'Rate Tiers', 'Frame Width', 'Min Feet', 'Box Feet', 'Chop Rate', 'US List Chop Rate', 'Status Message'], ['moulding', tiers, width, min, box, chop, chop, status]);
      const modes = { L: ['Length'], LCR: ['Length', 'Chop', 'Rail'], LCJR: ['Length', 'Chop', 'Join', 'Rail'] }[kind] || [];
      const add = (end, name, mode, values) => modifiers.push(modifier(`${root}-${end}`, name, root, [mode], values));
      modifiers.push(modifier(root, 'How would you like to order?', null, null, modes));
      add('LEN-BY', 'Order length by', 'Length', ['Feet', 'Box']);
      add('LEN-FT', 'Enter feet', 'Length');
      add('LEN-BOX', 'Enter boxes', 'Length');
      add('LEN-INSTR', 'Length instructions', 'Length', LENGTHS);
      add('LEN-INSTR-OTHER', 'Additional instructions', 'Length');
      const instructions = (key, mode) => {
        const end = flags.includes('E') ? '-EX' : flags.includes('V') && key === 'CHOP' ? '-VN' : '';
        add(`${key}-INSTR${end}`, `${mode} instructions`, mode, end === '-EX' ? ['Exact'] : end ? ALLOWANCES.slice(1) : ALLOWANCES);
      };
      for (const [key, mode] of [['CHOP', 'Chop'], ['JOIN', 'Join']]) {
        if (!modes.includes(mode)) continue;
        add(`${key}-W`, `${mode} Width (inches)`, mode, SIZES);
        add(`${key}-H`, `${mode} Height (inches)`, mode, SIZES);
        instructions(key, mode);
      }
      if (flags.includes('T')) add('CHOP-THUMB', 'Thumbnail', 'Chop', ['Thumbnail (extra charge)']);
      if (modes.includes('Rail')) { add('RAIL-L', 'Rail length', 'Rail', SIZES); instructions('RAIL', 'Rail'); }
    } else if (row) {
      const [, root, tiers, box, min, multiple, unit, status] = row;
      set(['Order Kind', 'Rate Tiers', 'Units Per Box', 'Min Quantity', 'Order Multiple', 'Single Unit', 'Status Message'], ['unit', tiers, box, min, multiple, unit, status]);
      if (root.length > 1) modifiers.push(modifier('UNIT-' + root.slice(1), 'Order by', null, null, [unit, 'Box']));
    }
    modifiers.push(modifier('OMEGA-SHIP', 'Shipping choice'), modifier('OMEGA-PRICE', 'Price details'));
    return { attributes, modifiers };
  };

  const image_of = (p) => { const photo = new DOMParser().parseFromString(pic(p, 0, ''), 'text/html').querySelector('img'); return photo ? photo.src : ''; };
  // Mouldings Omega joins can be the outer frame.
  let outer_cache = null;
  const outer_frames = () => (outer_cache = outer_cache || Object.values(PARTS).filter((row) => row[1] === 'LCJR' && !row[8] && BY[row[0]])
    .map((row) => ({ sku: row[0], name: `${BY[row[0]].coll} - ${BY[row[0]].name}`, image: image_of(BY[row[0]]), frame_width: row[4], chop_rate: Number(row[7]) })));
  const partner_index = (line) => (line && line.pair ? S.cart.findIndex((other) => other !== line && other.pair === line.pair) : -1);

  openCustomize = (sku, edit, quick_row) => {
    if (S.region === 'CA') return old_open(sku, edit, quick_row);
    // An outer frame is edited through the frame it goes round.
    if (edit != null && S.cart[edit].role === 'outside') {
      const inside = partner_index(S.cart[edit]);
      if (inside >= 0) return openCustomize(S.cart[inside].sku, inside);
    }
    const p = BY[sku], { attributes, modifiers } = read_part(sku), line = edit != null ? S.cart[edit] : null, row = quick_row != null ? QO[quick_row] : null;
    const saved = line ? line.sel || {} : row ? qoSel(row) || {} : {};
    const names = ['Georgia', 'New York', 'Los Angeles', 'Illinois', 'San Francisco'];
    names.forEach((name, i) => { attributes[`Stock - ${name} (US)`] = { value: (p.wh || {})[WAREHOUSE_KEYS[i]] || 0 }; });
    const photo = image_of(p), partner = S.cart[partner_index(line)];
    const data = {
      products: { id: sku, sku_id: sku, name: p.name, media: photo ? [{ url: photo }] : [], custom_attributes: attributes, variants_meta: {}, pricing: { price: Number(p.price) || 0 } },
      modifiers, customer: { id: '', name: '', email: '', type: '' }, is_web: true,
    };
    if (!row) {
      const saved_extras = line ? { extra_note: line.note || '', outer_sku: partner ? partner.sku : '', is_stacked: !!(partner && partner.stacked) } : {};
      data.extras = { outer_frames: outer_frames(), saved: saved_extras };
    }
    if (line || Object.keys(saved).length) {
      data.applied_modifiers = Object.entries(saved).map(([id, value]) => ({ modifier_id: (modifiers.find((m) => plain_id(m.id) === id) || { id }).id, modifier_values: [{ value }] }));
      data.cart_item_id = `line-${edit != null ? edit : 'row'}`;
      data.quantity = line ? line.qty : qoLineQty(row) || 1;
    }
    const base = WAREHOUSE_KEYS.indexOf(S.wh), box = $('#cust');
    box.innerHTML = `<header><div><h2 id="cust-h">Customize product</h2><div class="wiz-sku">SKU ${esc(sku)}</div></div><button class="iconbtn" data-close aria-label="Close"><svg class="icon"><use href="#i-x"/></svg></button></header><iframe title="Order options" style="flex:1;width:100%;border:0;min-height:0" src="omega-modifiers/${base < 0 || row ? '' : '?w=' + base}"></iframe>`;
    const frame = box.querySelector('iframe');
    frame.onload = () => frame.contentWindow.postMessage(data, location.origin);
    open_order = { p, frame, edit, quick_row, parent_price: data.products.pricing.price };
    show('#cust');
  };

  lineEst = (line) => (line.px != null && S.region !== 'CA' ? line.px * line.qty : old_estimate(line));

  /** What was ordered, and the notes under it, worded as in Omega's own cart. */
  const describe = (line) => {
    const p = BY[line.sku], sel = line.sel || {}, value = (end) => sel[Object.keys(sel).find((id) => id.endsWith(end))];
    const mode = sel[(p.mods || [])[0]], inches = (size) => `${size}"`, notes = [];
    let title = mode || '';
    if (mode === 'Chop' || mode === 'Join') title = `${mode} (${inches(value(`-${mode.toUpperCase()}-W`))} x ${inches(value(`-${mode.toUpperCase()}-H`))})`;
    else if (mode === 'Rail') title = `Rail (${inches(value('-RAIL-L'))})`;
    else if (mode === 'Length') title = value('-LEN-BOX') ? `Length (${value('-LEN-BOX')} box${value('-LEN-BOX') === '1' ? '' : 'es'})` : `Length (${value('-LEN-FT')} ft)`;
    const partner = S.cart[partner_index(line)], instruction = value('-INSTR');
    if (line.role !== 'outside' || !partner) notes.push(instruction === 'Other' ? value('-INSTR-OTHER') : instruction);
    if (value('-CHOP-THUMB')) notes.push('Thumbnail (extra charge, confirmed by Omega)');
    if (partner && line.role === 'outside') notes.push(`Outside Frame for ${partner.sku}`, line.stacked && 'Stacked Frame should be joined together (extra $10.00, not in the total)');
    if (partner && line.role === 'inside') notes.push(`Inside Frame for ${partner.sku}`);
    notes.push(line.note);
    return { title, notes: notes.filter(Boolean), is_frame: mode === 'Chop' || mode === 'Join' };
  };

  cartLine = (line, i) => {
    const html = old_cart_line(line, i);
    if (line.px == null || S.region === 'CA') return html;
    const holder = document.createElement('template'), { title, notes, is_frame } = describe(line);
    holder.innerHTML = html;
    const text = holder.content.querySelector('.cust'), price = holder.content.querySelector('.up'), total = holder.content.querySelector('.tot');
    if (text) {
      text.firstChild.textContent = title + ' ';
      if (notes.length) text.insertAdjacentHTML('beforeend', `<ul style="margin:4px 0 0;padding-left:20px;list-style:disc">${notes.map((note) => `<li>${esc(note)}</li>`).join('')}</ul>`);
    }
    if (is_frame && price) price.innerHTML = `${money(line.px - (line.fee || 0))}<small>per frame</small>`;
    if (line.fee && total) total.insertAdjacentHTML('beforeend', `<small style="display:block;font-size:12px;font-weight:400">(incl ${money(line.fee)} per-join fee)</small>`);
    return holder.innerHTML;
  };

  addEventListener('message', (event) => {
    if (!open_order || event.source !== open_order.frame.contentWindow || event.origin !== location.origin) return;
    let message;
    try { message = JSON.parse(event.data); } catch { return; }
    if (!message || message.type !== 'ADD_TO_CART') return;
    const { p, edit, quick_row, parent_price } = open_order, { selected_modifiers, quantity, extras } = message.payload, sel = {};
    let price = parent_price, ship = S.login && WHN[S.wh] ? 'From ' + WHN[S.wh] : '';
    for (const { meta, modifier_values: [entry] } of selected_modifiers) {
      price += entry.price;
      if (meta.unique_id === 'OMEGA-SHIP') ship = entry.value;
      else if (meta.unique_id !== 'OMEGA-PRICE') sel[plain_id(meta.unique_id)] = entry.value;
    }
    // A part with no choice to make still has "Order by" in the prototype's own data.
    const own_root = (p.mods || [])[0];
    if (own_root && !sel[own_root]) sel[own_root] = MODS[own_root].vals[0];
    open_order = null;
    if (quick_row != null) {
      C = { p, sel, qty: quantity, qo: quick_row, edit: null, ful: '' };
      return addToCart();
    }
    const outer = extras && extras.outer_frame, pair = outer ? `pair-${Date.now()}` : undefined;
    const line = { sku: p.sku, qty: quantity, sel, ful: '', ship, px: cents(price), fee: extras ? extras.join_fee : 0, note: extras ? extras.note : '', pair, role: outer ? 'inside' : undefined };
    const lines = [line];
    if (outer) {
      const root = 'MLD-LCJR';
      lines.push({
        sku: outer.sku, qty: quantity, ful: '', ship: S.login && WHN[S.wh] ? 'From ' + WHN[S.wh] : '', px: outer.unit_price, fee: outer.join_fee, pair, role: 'outside', stacked: outer.is_stacked,
        sel: { [root]: 'Join', [root + '-JOIN-W']: outer.width, [root + '-JOIN-H']: outer.height, [root + '-JOIN-INSTR']: sel[root + '-JOIN-INSTR'] },
      });
    }
    if (edit != null) {
      const old_partner = S.cart[partner_index(S.cart[edit])];
      S.cart.splice(edit, 1, ...lines);
      if (old_partner) S.cart.splice(S.cart.indexOf(old_partner), 1);
    } else S.cart.push(...lines);
    save();
    closeAll();
    render();
    toast(edit != null ? 'Cart updated' : 'Added to cart');
  });

  if (S.view === 'cart') render();
})();
