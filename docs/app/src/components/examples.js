/* global peteBrand, browlineMotion */
import { setItemHidden } from '../../../../src/components/ui/core/itemOverflow';

export function bindMark(root) {
  const image = root.querySelector('.new img.mark');
  if (!image) return;
  image.outerHTML = peteBrand.motionIcon('mark');
  const mark = root.querySelector('.new .mark');
  const card = root.closest('article');
  const play = () => browlineMotion.playLogo(mark);
  const target = card ?? mark;
  const link = card?.querySelector('.caption a');
  target.addEventListener('pointerenter', play);
  link?.addEventListener('focus', play);
  return () => {
    target.removeEventListener('pointerenter', play);
    link?.removeEventListener('focus', play);
    mark.replaceWith(image);
  };
}
const find = (selector, root = document) => root.querySelector(selector);
const all = (selector, root = document) => [...root.querySelectorAll(selector)];
function stateSheet(entry) {
  const cards = find('template.card-states', entry.el);
  const lists = find('template.item-variants', entry.el);
  if (!entry.el.dataset.shadcn && !cards && !lists) return null;
  const sheet = document.createElement('section');
  sheet.className = 'state-sheet new';
  const heading = document.createElement('div');
  heading.className = 'state-heading';
  const title = document.createElement('h3');
  heading.append(title);
  const grid = document.createElement('div');
  grid.className = 'sample';
  const note = document.createElement('p');
  sheet.append(heading, grid, note);

  function row(label, cells, states = []) {
    const line = document.createElement('div');
    line.className = 'state-row';
    const name = document.createElement('b');
    name.textContent = label;
    line.append(name);
    cells.forEach((example, i) => {
      const cell = document.createElement('div');
      cell.className = 'state-cell';
      if (states.length) {
        const control = example.matches('.site-button') ? example : find('.site-button', example);
        if (control && !cards && !lists)
          control.dataset.preview =
            { Escape: 'focus', Closed: 'rest' }[states[i]] ?? states[i].toLowerCase();
        cell.setAttribute('role', 'group');
        cell.setAttribute('aria-label', label + ', ' + states[i]);
        const caption = document.createElement('small');
        caption.setAttribute('aria-hidden', 'true');
        caption.textContent = states[i];
        cell.append(caption);
      }
      cell.append(example);
      line.append(cell);
    });
    grid.append(line);
  }

  function render(columns, variants, draw) {
    grid.replaceChildren();
    grid.style.setProperty('--columns', columns.length);
    row('Variant', columns);
    variants.forEach(variant =>
      row(
        variant,
        columns.map(state => draw(variant, state)),
        columns
      )
    );
  }

  const states = ['Rest', 'Hover', 'Focus', 'Pressed', 'Disabled'];
  if (cards) {
    sheet.classList.add('card-states');
    title.textContent = 'Card variants and states';
    note.textContent =
      'Try the links and buttons with a pointer or the Tab key. Media cards open the research screen. View details opens a dialog.';
    function cardPicker(label, options, select) {
      const picker = document.createElement('div');
      picker.className = 'size-picker';
      picker.setAttribute('role', 'group');
      picker.setAttribute('aria-label', label);
      for (const value of options) {
        const option = document.createElement('button');
        option.type = 'button';
        option.textContent = value;
        option.setAttribute('aria-pressed', String(value === options[0]));
        option.onclick = () => {
          for (const item of picker.children)
            item.setAttribute('aria-pressed', String(item === option));
          select(value);
        };
        picker.append(option);
      }
      heading.append(picker);
    }
    cardPicker('Card layout', ['Vertical', 'Horizontal'], layout => {
      entry.el.classList.toggle('horizontal-cards', layout === 'Horizontal');
    });
    cardPicker('Media cover', ['Image', 'Fallback'], mode => {
      for (const art of all('a.card-surface .art', entry.el))
        art.classList.toggle('card-cover', mode === 'Fallback');
    });
    const variants = new Map(
      all('[data-variant]', cards.content).map(card => [card.dataset.variant, card])
    );
    render(['Rest', 'Hover', 'Focus'], [...variants.keys()], (variant, state) => {
      if (variant === 'Basic' && state !== 'Rest') {
        const label = document.createElement('span');
        label.textContent = state === 'Hover' ? 'No hover effect' : 'Not focusable';
        return label;
      }
      const card = variants.get(variant).cloneNode(true);
      card.dataset.state = state;
      return card;
    });
  } else if (lists) {
    sheet.classList.add('item-states');
    title.textContent = 'Item list variants';
    note.textContent =
      'Try +2 more to reveal the hidden items. In cards, the same button opens the details dialog.';
    render(['Badges', 'Resources'], ['Wrap', 'Inline', 'Pinned'], (placement, type) => {
      const track = find('[data-variant="' + type + '"]', lists.content).cloneNode(true);
      track.className = 'item-track';
      const list = document.createElement('div');
      list.className = 'item-list-demo ' + placement.toLowerCase();
      list.append(track);
      if (placement !== 'Wrap') {
        for (const child of Array.from(track.children).slice(-2)) {
          const extra = document.createElement('span');
          extra.className = 'item-extra';
          extra.hidden = true;
          child.replaceWith(extra);
          extra.append(child);
        }
        const toggle = document.createElement('button');
        toggle.type = 'button';
        toggle.className = 'site-button site-button--subtle site-button--sm';
        toggle.setAttribute('aria-expanded', 'false');
        toggle.textContent = toggle.dataset.cardExpand = '+2 more';
        list.append(toggle);
      }
      return list;
    });
  } else if (entry.name === 'Button') {
    title.textContent = 'Button states · Approved';
    note.textContent =
      'Pinned 12 December 2026. Hover lifts the button. Pressing lowers and darkens it. Keyboard focus adds a blue ring.';
    const picker = document.createElement('div');
    picker.className = 'size-picker';
    picker.setAttribute('role', 'group');
    picker.setAttribute('aria-label', 'Button size');
    const toggle = document.createElement('label');
    toggle.className = 'icon-toggle';
    const iconOnly = document.createElement('input');
    iconOnly.type = 'checkbox';
    toggle.append(iconOnly, 'Icon only');
    heading.append(toggle, picker);
    const buttons = all('.button-set .site-button', entry.el);
    const sizes = { Small: 'sm', Default: 'default', Large: 'lg' };
    const icon = find('[data-single-child] svg', find('template.examples', entry.el).content);
    let currentSize = 'Default';
    iconOnly.onchange = () => resize(currentSize);
    function resize(size) {
      currentSize = size;
      for (const option of picker.children)
        option.setAttribute('aria-pressed', String(option.textContent === size));
      render(
        states,
        buttons.map(b => b.textContent),
        variant => {
          const example = buttons.find(b => b.textContent === variant).cloneNode(true);
          if (size !== 'Default') example.classList.add('site-button--' + sizes[size]);
          if (iconOnly.checked) {
            example.setAttribute('data-single-child', '');
            example.setAttribute('role', 'img');
            example.setAttribute('aria-label', 'Search');
            example.replaceChildren(icon.cloneNode(true));
          } else example.textContent = 'Save';
          return example;
        }
      );
    }
    for (const size of Object.keys(sizes)) {
      const option = document.createElement('button');
      option.textContent = size;
      option.onclick = () => resize(size);
      picker.append(option);
    }
    resize('Default');
  } else if (entry.name === 'Badge') {
    title.textContent = 'Badge variants and tones · Approved';
    note.textContent =
      'Badges are static labels. Subtle with a neutral tone is the default. Use links for navigation and buttons for actions.';
    const labels = {
      Neutral: 'Research',
      Success: 'Published',
      Warning: 'Draft',
      Error: 'Failed',
    };
    render(Object.keys(labels), ['Primary', 'Subtle', 'Outline'], (variant, tone) => {
      const badge = document.createElement('span');
      badge.className = 'site-badge site-badge--' + variant.toLowerCase();
      if (tone !== 'Neutral') badge.classList.add('site-badge--' + tone.toLowerCase());
      badge.textContent = labels[tone];
      return badge;
    });
  } else if (entry.name === 'Tooltip') {
    title.textContent = 'Tooltip states · Approved';
    note.textContent =
      'Hover or focus opens the hint. Escape dismisses it while focus stays on the trigger.';
    render(
      ['Closed', 'Hover', 'Focus', 'Escape'],
      ['Top', 'Right', 'Bottom', 'Left'],
      (side, state) => {
        const map = document.createElement('div');
        map.className = 'tip-map';
        const trigger = find('.tip-map .site-button', entry.el).cloneNode(true);

        map.append(trigger);
        if (state === 'Hover' || state === 'Focus') {
          const hint = find('.tip-map .' + side.toLowerCase(), entry.el).cloneNode(true);
          hint.textContent = 'Copy';
          if (side === 'Top' || side === 'Left') map.prepend(hint);
          else map.append(hint);
        }
        return map;
      }
    );
  } else if (entry.name === 'Separator') {
    title.textContent = 'Separator treatments · Approved';
    note.textContent =
      'Decorative rules are hidden from assistive technology. Semantic separators announce a boundary. A label sits between two decorative rules.';
    render(['Decorative', 'Semantic', 'Labeled'], ['Horizontal', 'Vertical'], (variant, state) => {
      const rule = document.createElement('span');
      rule.className = 'site-rule ' + variant.toLowerCase();
      rule.dataset.orientation = variant.toLowerCase();
      if (state === 'Semantic') {
        rule.setAttribute('role', 'separator');
        rule.setAttribute('aria-orientation', variant.toLowerCase());
      }
      if (state !== 'Labeled') return rule;
      const group = document.createElement('div');
      group.className = variant === 'Vertical' ? 'stack center' : 'row';
      group.append(rule, 'or', rule.cloneNode(true));
      return group;
    });
  } else if (entry.name === 'BrandIcon') {
    title.textContent = 'Brand icon sizes · Approved';
    note.textContent =
      'The default mark is 24px. Small, default and large tiles measure 32, 44 and 56px. Name standalone icons and hide decorative marks from assistive technology.';
    const sizes = { 'Small · 16px': 'sm', 'Default · 24px': 'default', 'Large · 32px': 'lg' };
    const sample = find('.brand-set .brand-icon', entry.el);
    render(Object.keys(sizes), ['Plain', 'Tile'], (surface, size) => {
      const icon = sample.cloneNode(true);
      icon.dataset.size = sizes[size];
      icon.classList.toggle('brand-tile', surface === 'Tile');
      return icon;
    });
  } else return null;
  return sheet;
}

// Keep the gallery illustration and state matrix static. Only the detail stage is live.
function bindTooltip(comparison) {
  const map = find('.stage.new .tip-map', comparison);
  const stage = map.closest('.stage');
  const original = find('.site-button', map);
  const trigger = document.createElement('button');
  trigger.type = 'button';
  trigger.className = original.className;
  trigger.setAttribute('data-single-child', '');
  trigger.setAttribute('aria-label', 'Preview tooltip');
  trigger.setAttribute('aria-describedby', 'preview-tooltip');
  trigger.append(find('svg', original).cloneNode(true));
  original.replaceWith(trigger);
  stage.removeAttribute('aria-hidden');
  const hints = all('.site-tip', map);
  const picker = document.createElement('div');
  picker.className = 'size-picker';
  picker.setAttribute('role', 'group');
  picker.setAttribute('aria-label', 'Tooltip placement');
  find('.state-heading', comparison).append(picker);
  function select(index) {
    hints.forEach((hint, i) => {
      if (i === index) hint.id = 'preview-tooltip';
      else hint.removeAttribute('id');
      hint.toggleAttribute('data-selected', i === index);
      picker.children[i].setAttribute('aria-pressed', String(i === index));
    });
  }
  hints.forEach((hint, index) => {
    const option = document.createElement('button');
    option.textContent = hint.textContent;
    option.onclick = () => select(index);
    picker.append(option);
    hint.setAttribute('role', 'tooltip');
  });
  select(0);
  map.classList.add('live-tip');
  function show() {
    map.setAttribute('data-open', '');
  }
  function hide() {
    map.removeAttribute('data-open');
  }
  function dismiss(event) {
    if (event.key === 'Escape') hide();
  }
  trigger.onfocus = show;
  trigger.onclick = show;
  trigger.onpointerenter = event => {
    if (event.pointerType !== 'touch') show();
  };
  trigger.onblur = hide;
  // Leave the hint open while crossing the gap between the button and the text.
  map.onpointerleave = () => {
    if (!trigger.matches(':focus-visible')) hide();
  };
  document.addEventListener('keydown', dismiss);
  return () => {
    document.removeEventListener('keydown', dismiss);
    trigger.replaceWith(original);
    stage.setAttribute('aria-hidden', 'true');
    map.classList.remove('live-tip');
    map.onpointerleave = null;
    hide();
    for (const hint of hints) {
      hint.removeAttribute('role');
      hint.removeAttribute('id');
      hint.removeAttribute('data-selected');
    }
  };
}

export function examples(comparison, name, reference) {
  const entry = { name, el: comparison };
  if (reference) comparison.dataset.shadcn = reference;
  const extra = document.createElement('div');
  extra.className = 'extra';
  comparison.append(extra);
  const sheet = stateSheet(entry);
  if (sheet) extra.append(sheet);
  const demo = find('[data-card-demo]', comparison);
  if (demo) demo.inert = false;
  function onCardClick(event) {
    const toggle = event.target.closest('[data-card-expand]');
    if (!toggle) return;
    const expanded = toggle.getAttribute('aria-expanded') === 'true';
    for (const item of all('.item-extra', toggle.closest('.item-list-demo'))) {
      setItemHidden(item, expanded, event.detail > 0);
    }
    toggle.setAttribute('aria-expanded', String(!expanded));
    toggle.textContent = expanded ? toggle.dataset.cardExpand : 'Show less';
  }
  if (demo) comparison.addEventListener('click', onCardClick);
  const unbindTooltip = name === 'Tooltip' ? bindTooltip(comparison) : undefined;
  const examples = find('template.examples', entry.el);
  if (examples) extra.append(examples.content.cloneNode(true));
  comparison.style.removeProperty('--preview-transparency');
  const settings = find('template.glass-settings', entry.el);
  if (settings && window.CSS.supports('backdrop-filter', 'blur(1px)')) {
    const controls = settings.content.cloneNode(true);
    const slider = find('input', controls);
    const output = find('output', controls);
    slider.oninput = () => {
      const value = slider.value + '%';
      output.value = value;
      slider.style.setProperty(
        '--progress',
        (slider.valueAsNumber / Number(slider.max)) * 100 + '%'
      );
      slider.setAttribute('aria-valuetext', value);
      comparison.style.setProperty('--preview-transparency', value);
    };
    slider.oninput();
    find('.stage.new', comparison).after(controls);
  }

  return () => {
    if (demo) {
      demo.inert = true;
      comparison.removeEventListener('click', onCardClick);
    }
    comparison.classList.remove('horizontal-cards');
    unbindTooltip?.();
    extra.remove();
    find('.glass-control', comparison)?.remove();
  };
}
