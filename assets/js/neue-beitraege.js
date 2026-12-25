/* Zeigt je Blog die neuesten Beiträge (nur Beiträge, deren Datum erreicht ist).
   Jede Gruppe .latest-group nennt ihren RSS-Feed (data-feed) und die Anzahl (data-anzahl).
   Ohne JavaScript oder bei einem Fehler bleiben die Archivlinks stehen. */
(function () {
  if (!window.fetch || !window.DOMParser) return;
  var fmt = new Intl.DateTimeFormat('de-CH', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/Zurich' });
  Array.prototype.forEach.call(document.querySelectorAll('.latest-group[data-feed]'), function (gruppe) {
    fetch(gruppe.getAttribute('data-feed')).then(function (r) { return r.ok ? r.text() : ''; }).then(function (t) {
      if (!t) return;
      var doc = new DOMParser().parseFromString(t, 'application/xml');
      var jetzt = new Date();
      var items = Array.prototype.map.call(doc.querySelectorAll('item'), function (it) {
        var get = function (n) { var e = it.querySelector(n); return e ? e.textContent.trim() : ''; };
        return { title: get('title'), link: get('link'), date: new Date(get('pubDate')), text: get('description') };
      }).filter(function (i) { return i.title && /^https:\/\//.test(i.link) && !isNaN(i.date) && i.date <= jetzt; });
      if (!items.length) return;
      items.sort(function (a, b) { return b.date - a.date; });
      var ul = document.createElement('ul');
      ul.className = 'post-teaser';
      items.slice(0, Number(gruppe.getAttribute('data-anzahl')) || 2).forEach(function (i) {
        var li = document.createElement('li');
        var meta = document.createElement('div'); meta.className = 'meta'; meta.textContent = fmt.format(i.date);
        var h = document.createElement('h4'); var a = document.createElement('a');
        a.href = i.link; a.textContent = i.title; h.appendChild(a);
        var p = document.createElement('p'); p.textContent = i.text;
        li.appendChild(meta); li.appendChild(h); li.appendChild(p); ul.appendChild(li);
      });
      gruppe.insertBefore(ul, gruppe.querySelector('.archive'));
    }).catch(function () {});
  });
})();
