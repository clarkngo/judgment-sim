/* judgment-sim home page: filter scenarios by track, show your progress on each card
   (read from this browser's saved runs), and point to the next one you haven't played.
   Without JavaScript the page is a plain list of links. */
(function () {
  var picker = document.getElementById('picker');
  if (!picker) return;
  var tracks = [].slice.call(document.querySelectorAll('.track'));
  var buttons = [].slice.call(picker.querySelectorAll('button[data-track]'));

  function runsFor(id) {
    try { var r = JSON.parse(localStorage.getItem('judgment-sim:' + id + ':runs') || '[]'); return Array.isArray(r) ? r : []; }
    catch (e) { return []; }
  }
  var KIND = { '#1f7a4d': 'Good ending', '#a86a00': 'Mixed ending', '#b3362f': 'Poor ending' };
  var played = 0, total = 0, next = null;

  tracks.forEach(function (t) {
    var cards = [].slice.call(t.querySelectorAll('.card:not(.soon)'));
    cards.forEach(function (card, i) {
      var a = card.querySelector('h4 a');
      if (!a) return;
      var id = (a.getAttribute('href').match(/[?&]s=([a-z0-9-]+)/) || [])[1];
      if (!id) return;
      total++;
      card.classList.add('linked'); // the whole card is the link's tap target (see CSS)
      var num = document.createElement('div');
      num.className = 'num'; num.textContent = (i + 1) + ' of ' + cards.length;
      card.insertBefore(num, card.firstChild);

      var runs = runsFor(id), st = document.createElement('p');
      st.className = 'prog';
      if (!runs.length) {
        st.textContent = 'Not played yet';
        if (!next) next = { id: id, title: a.textContent, track: t.querySelector('.series').textContent };
      } else {
        played++;
        var best = runs.reduce(function (b, r) { return (r.score || 0) > (b.score || 0) ? r : b; }, runs[0]);
        var color = /^#[0-9a-fA-F]{3,8}$/.test(best.color || '') ? best.color.toLowerCase() : '';
        var kind = KIND[color];
        st.classList.add('done');
        if (color) st.style.setProperty('--c', color);
        st.innerHTML = '<span class="dot" aria-hidden="true"></span>';
        st.appendChild(document.createTextNode(
          'Played ' + (runs.length === 1 ? 'once' : runs.length + ' times') +
          ' · best ' + (best.score || 0) + '/15' + (kind ? ' · ' + kind : '')));
      }
      card.appendChild(st);
    });
  });

  var nx = document.getElementById('pickNext');
  if (next) {
    nx.innerHTML = (played ? 'You’ve played ' + played + ' of ' + total + '. Next up: ' : 'New here? Start with ') +
      '<a class="btn small" href="play.html?s=' + next.id + '"></a>';
    nx.querySelector('a').textContent = next.title;
  } else {
    nx.textContent = 'You’ve played all ' + total + '. Replay any of them to try a different path; the flowchart shows what you haven’t seen.';
  }

  function show(which) {
    buttons.forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.track === which)); });
    tracks.forEach(function (t) { t.hidden = which !== 'all' && t.dataset.track !== which; });
    try { sessionStorage.setItem('judgment-sim:track', which); } catch (e) {}
  }
  buttons.forEach(function (b) { b.addEventListener('click', function () { show(b.dataset.track); }); });
  var saved = null;
  try { saved = sessionStorage.getItem('judgment-sim:track'); } catch (e) {}
  if (location.hash === '#ai901') saved = 'az';
  if (saved && buttons.some(function (b) { return b.dataset.track === saved; })) show(saved);
  picker.hidden = false;
})();
