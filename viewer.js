'use strict';
{
  const viewer = document.querySelector('#viewer');
  const pan = viewer.querySelector('.pan');
  const image = pan.querySelector('img');
  const fit = viewer.querySelector('#fit');
  const plus = viewer.querySelector('[data-step="1"]');
  const minus = viewer.querySelector('[data-step="-1"]');
  const original = viewer.querySelector('#original');
  const chapter = document.createElement('a');
  chapter.textContent = 'Read chapter';
  original.before(chapter);
  const labels = document.createElement('button');
  labels.textContent = 'Read labels';
  labels.type = 'button';
  fit.after(labels);
  // Table centers normalized to each public ERD's viewBox (node translations).
  // The diagrams stay standalone SVGs; the reader also works on a local checkout.
  const entities = {
    'erd-inventory.svg': {
      BookableItem: [0.4021, 0.118],
      AvailabilityBlock: [0.1039, 0.6083],
      DailyPriceOverride: [0.253, 0.6083],
      CalendarFeed: [0.4021, 0.6083],
      StayGalleryImage: [0.5385, 0.6083],
      CustomerProfile: [0.6692, 0.118],
      BookingInquiry: [0.7407, 0.6083],
      Coupon: [0.8121, 0.118],
      CancellationPolicy: [0.9549, 0.118],
    },
    'erd-billing.svg': {
      CustomerProfile: [0.2766, 0.0635],
      BookingInquiry: [0.3399, 0.3447],
      BookableItem: [0.5705, 0.0635],
      DamageDeposit: [0.1044, 0.6836],
      ReservationPaymentHold: [0.4641, 0.6836],
      Invoice: [0.7753, 0.6836],
      InvoiceLineItem: [0.7753, 0.9363],
    },
    'erd-service.svg': {
      CustomerProfile: [0.1417, 0.0556],
      BookingInquiry: [0.2941, 0.3016],
      BookableItem: [0.886, 0.0556],
      ReservationMessage: [0.2051, 0.9317],
      ReservationNotice: [0.3111, 0.6481],
      MaintenanceEvent: [0.8069, 0.6481],
      MaintenancePhoto: [0.8069, 0.9317],
      CustomerFeedback: [0.6242, 0.3016],
    },
  };
  const jump = document.createElement('select');
  jump.setAttribute('aria-label','Find a table in this diagram');
  fit.before(jump);
  let width, fitWidth, maxWidth, drag, centers, ready = false;
  function scale(to, reset=false) {
    const x = image.clientWidth <= pan.clientWidth ? .5 : (pan.scrollLeft + pan.clientWidth / 2) / image.clientWidth;
    const y = image.clientHeight <= pan.clientHeight ? .5 : (pan.scrollTop + pan.clientHeight / 2) / image.clientHeight;
    width = Math.max(fitWidth, Math.min(maxWidth, to));
    image.style.width = width + 'px';
    minus.disabled = width <= fitWidth;
    plus.disabled = width >= maxWidth;
    if (reset) pan.scrollTo(0,0);
    else pan.scrollTo(x * width - pan.clientWidth / 2, y * image.clientHeight - pan.clientHeight / 2);
  }
  function measure() {
    const ratio = image.naturalWidth / image.naturalHeight;
    fitWidth = Math.floor(Math.min(pan.clientWidth, pan.clientHeight * ratio));
    maxWidth = Math.max(3200, image.naturalWidth, 3 * pan.clientWidth);
    labels.hidden = !!centers || image.naturalWidth <= fitWidth;
    jump.disabled = false;
    jump.value = '';
    [plus,minus,fit,labels].forEach(control => control.disabled = false);
    scale(fitWidth,true);
  }
  document.querySelectorAll('.enlarge, .inspect').forEach(link => {
    link.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || !viewer.showModal) return;
      event.preventDefault();
      const source = link.querySelector('img');
      const title = link.classList.contains('inspect')
        ? link.textContent.trim().replace(/^Inspect /,'') : source.alt;
      const src = source?.src || link.dataset.figure;
      viewer.querySelector('strong').textContent = image.alt = title;
      original.href = src;
      centers = entities[original.pathname.split('/').pop()];
      jump.hidden = !centers;
      jump.disabled = true;
      jump.replaceChildren(new Option('Jump to table…', ''));
      for (const key of Object.keys(centers || {})) jump.add(new Option(key, key));
      chapter.hidden = !link.classList.contains('inspect');
      chapter.href = link.href;
      [plus,minus,fit,labels].forEach(control => control.disabled = true);
      // A cached SVG may already be complete and still dispatch load later.
      // Initialize once so the late event cannot reset a reader's table choice.
      ready = false;
      function initialize() {
        if (ready || !viewer.open || !image.complete || !image.naturalWidth) return;
        ready = true;
        measure();
      }
      image.onload = initialize;
      image.onerror = () => { viewer.querySelector('strong').textContent = 'Diagram unavailable: ' + title; };
      image.src = src;
      viewer.showModal();
      initialize();
    });
  });
  jump.onchange = () => {
    if (!jump.value) return measure();
    const [x,y] = centers[jump.value];
    scale(image.naturalWidth);
    pan.scrollTo(x * image.clientWidth - pan.clientWidth / 2, y * image.clientHeight - pan.clientHeight / 2);
  };
  plus.onclick = () => scale(width * 1.6);
  minus.onclick = () => scale(width / 1.6);
  fit.onclick = measure;
  labels.onclick = () => {
    scale(image.naturalWidth);
    if (image.clientHeight > pan.clientHeight) pan.scrollTop = 0;
    pan.focus({preventScroll:true});
  };
  viewer.querySelector('#close').onclick = () => viewer.close();
  window.addEventListener('resize', () => {
    if (!viewer.open || !ready) return;
    const selected = jump.value;
    measure();
    if (selected) {
      jump.value = selected;
      jump.onchange();
    }
  });
  pan.onpointerdown = event => {
    if (event.pointerType !== 'mouse' || event.button !== 0) return;
    pan.setPointerCapture(event.pointerId);
    drag = [event.clientX + pan.scrollLeft,event.clientY + pan.scrollTop];
  };
  pan.onpointermove = event => {
    if (drag) pan.scrollTo(drag[0]-event.clientX,drag[1]-event.clientY);
  };
  pan.onlostpointercapture = () => { drag = null; };
}
