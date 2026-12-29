(function () {
  var copy = document.getElementById('copy-email');
  if (copy) {
    var status = document.getElementById('copy-status');
    var timer;
    copy.hidden = false;
    copy.addEventListener('click', function () {
      var mail = copy.dataset.mail;
      var say = function (text) {
        status.textContent = text;
        clearTimeout(timer);
        timer = setTimeout(function () { status.textContent = ''; }, 4000);
      };
      var fail = function () { say('Copying failed. The address is ' + mail); };
      if (!navigator.clipboard) return fail();
      navigator.clipboard.writeText(mail).then(function () { say('Email address copied.'); }, fail);
    });
  }

  function openTarget() {
    var el = location.hash && document.getElementById(location.hash.slice(1));
    var details = el && el.querySelector('details');
    if (details) details.open = true;
  }
  window.addEventListener('hashchange', openTarget);
  openTarget();

  var links = [].slice.call(document.querySelectorAll('a[data-lightbox]'));
  if (!links.length || !window.HTMLDialogElement) return;

  var dialog = document.createElement('dialog');
  dialog.className = 'lightbox';
  dialog.setAttribute('aria-label', 'Image viewer');
  dialog.innerHTML = '<button type="button" class="close">Close</button><img alt="" draggable="false">' +
    '<div><button type="button" class="prev" aria-label="Previous image">&#8592;</button>' +
    '<p aria-live="polite"></p>' +
    '<button type="button" class="next" aria-label="Next image">&#8594;</button></div>';
  document.body.appendChild(dialog);

  var img = dialog.querySelector('img');
  var caption = dialog.querySelector('p');
  var group = [], index = 0, startX = null, opener = null;

  function show(i) {
    index = (i + group.length) % group.length;
    var link = group[index];
    var alt = link.querySelector('img').alt;
    img.src = link.href;
    img.alt = alt;
    caption.textContent = alt + ' (' + (index + 1) + ' of ' + group.length + ')';
  }

  links.forEach(function (link) {
    link.addEventListener('click', function (e) {
      if (e.ctrlKey || e.metaKey || e.shiftKey) return;
      e.preventDefault();
      opener = link;
      group = links.filter(function (l) { return l.dataset.lightbox === link.dataset.lightbox; });
      var single = group.length < 2;
      dialog.querySelector('.prev').style.visibility = single ? 'hidden' : '';
      dialog.querySelector('.next').style.visibility = single ? 'hidden' : '';
      show(group.indexOf(link));
      dialog.showModal();
    });
  });

  dialog.querySelector('.close').addEventListener('click', function () { dialog.close(); });
  dialog.querySelector('.prev').addEventListener('click', function () { show(index - 1); });
  dialog.querySelector('.next').addEventListener('click', function () { show(index + 1); });
  dialog.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowLeft') show(index - 1);
    if (e.key === 'ArrowRight') show(index + 1);
  });
  dialog.addEventListener('close', function () { if (opener) opener.focus(); });
  img.addEventListener('pointerdown', function (e) { startX = e.clientX; });
  img.addEventListener('pointerup', function (e) {
    if (startX === null || group.length < 2) return;
    var dx = e.clientX - startX;
    startX = null;
    if (Math.abs(dx) > 40) show(index + (dx < 0 ? 1 : -1));
  });
})();
