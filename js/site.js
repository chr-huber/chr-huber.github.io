// Small replacement for the parts of jQuery + Bootstrap JS this site used:
// - the mobile menu button (.navbar-toggle -> .navbar-main-collapse)
// - Bootstrap-style collapsibles: <a data-toggle="collapse" href="#id"> / data-target="#id"
(function () {
    'use strict';

    function setOpen(target, trigger, open) {
        target.classList.toggle('in', open);
        if (trigger) trigger.setAttribute('aria-expanded', open ? 'true' : 'false');
    }

    document.addEventListener('DOMContentLoaded', function () {
        // Mobile menu
        var btn = document.querySelector('.navbar-toggle');
        var menu = document.querySelector('.navbar-main-collapse');
        if (btn && menu) {
            setOpen(menu, btn, false);
            btn.addEventListener('click', function (e) {
                e.preventDefault();
                setOpen(menu, btn, !menu.classList.contains('in'));
            });
            // close after choosing a link (e.g. "Contact" on the same page)
            menu.addEventListener('click', function (e) {
                if (e.target.closest('a')) setOpen(menu, btn, false);
            });
        }

        // Other collapsibles
        document.addEventListener('click', function (e) {
            var trigger = e.target.closest('[data-toggle="collapse"]');
            if (!trigger || trigger === btn) return;
            var sel = trigger.getAttribute('data-target') || trigger.getAttribute('href');
            if (!sel || sel.charAt(0) === 'h') return;
            var targets = document.querySelectorAll(sel);
            if (!targets.length) return;
            e.preventDefault();
            Array.prototype.forEach.call(targets, function (t) {
                setOpen(t, trigger, !t.classList.contains('in'));
            });
        });
    });
}());
