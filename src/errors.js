// Shows a readable message if something goes wrong while the game starts.
(function () {
  function show(text) {
    var box = document.getElementById('error');
    if (!box) return;
    box.style.display = 'block';
    box.textContent = text;
  }
  if (location.protocol === 'file:') {
    show('Il gioco non si apre con doppio clic sul file. Avvialo con un piccolo server locale: leggi LEGGIMI.md (bastano due righe).');
  }
  window.addEventListener('error', function (e) {
    show('Errore: ' + (e.message || 'qualcosa non ha funzionato') + (e.filename ? '\n(' + e.filename.split('/').slice(-2).join('/') + ':' + e.lineno + ')' : ''));
  });
  window.addEventListener('unhandledrejection', function (e) {
    show('Errore: ' + (e.reason && e.reason.message ? e.reason.message : e.reason));
  });
})();
