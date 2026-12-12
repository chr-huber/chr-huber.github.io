(function () {
    'use strict';

    // Renders window.NEWS_DATA into every element with class "news-target".
    // Optional data-limit="4" shows only the newest N items.
    function renderNews(el, items) {
        var limit = parseInt(el.getAttribute('data-limit'), 10);
        var list = isNaN(limit) ? items : items.slice(0, limit);
        var html = '<ul class="dated-list news-list">';
        list.forEach(function (item) {
            var parts = String(item.date).split('-');   // 'YYYY-MM' -> 'MM/YYYY'
            var date = parts.length === 2 ? parts[1] + '/' + parts[0] : item.date;
            html += '<li><span class="date">' + date + '</span><span class="entry">' + item.text + '</span></li>';
        });
        html += '</ul>';
        el.innerHTML = html;
    }

    document.addEventListener('DOMContentLoaded', function () {
        var data = window.NEWS_DATA;
        if (!data) return;
        Array.prototype.forEach.call(document.querySelectorAll('.news-target'), function (el) {
            renderNews(el, data);
        });
    });
}());
