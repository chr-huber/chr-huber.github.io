(function () {
    'use strict';

    function escapeHtml(value) {
        return String(value)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    function setAbstractExpanded(item, expanded) {
        var abstractEl = item.querySelector('.pub-abstract');
        if (!abstractEl) return;

        item.classList.toggle('abstract-expanded', expanded);
        item.setAttribute('aria-expanded', expanded ? 'true' : 'false');
        abstractEl.setAttribute('aria-hidden', expanded ? 'false' : 'true');

        if (expanded) {
            abstractEl.style.maxHeight = abstractEl.scrollHeight + 'px';
        } else {
            abstractEl.style.maxHeight = '0px';
        }
    }

    function setMediaExpanded(item, expanded) {
        var mediaEl = item.querySelector('.pub-media');
        var mediaToggle = item.querySelector('.media-toggle');
        if (!mediaEl || !mediaToggle) return;

        item.classList.toggle('media-expanded', expanded);
        mediaToggle.setAttribute('aria-expanded', expanded ? 'true' : 'false');
        mediaEl.setAttribute('aria-hidden', expanded ? 'false' : 'true');

        if (expanded) {
            mediaEl.style.maxHeight = mediaEl.scrollHeight + 'px';
        } else {
            mediaEl.style.maxHeight = '0px';
        }
    }

    function collapseSiblingAbstracts(item) {
        var siblings = document.querySelectorAll('.publication-item.abstract-expanded');
        Array.prototype.forEach.call(siblings, function (sibling) {
            if (sibling !== item) {
                setAbstractExpanded(sibling, false);
            }
        });
    }

    function bindPublicationInteractions(root) {
        if (!root) return;

        var items = root.querySelectorAll('.publication-item.has-abstract');
        Array.prototype.forEach.call(items, function (item) {
            var abstractEl = item.querySelector('.pub-abstract');
            var mediaEl = item.querySelector('.pub-media');
            var mediaToggle = item.querySelector('.media-toggle');
            if (!abstractEl) return;

            setAbstractExpanded(item, item.classList.contains('abstract-expanded'));
            if (mediaEl && mediaToggle) {
                setMediaExpanded(item, item.classList.contains('media-expanded'));
            }

            item.addEventListener('click', function (event) {
                if (event.target.closest('a, button')) return;
                var shouldExpand = !item.classList.contains('abstract-expanded');
                if (shouldExpand) {
                    collapseSiblingAbstracts(item);
                }
                setAbstractExpanded(item, shouldExpand);
            });

            item.addEventListener('keydown', function (event) {
                if (event.target !== item) return;
                if (event.key !== 'Enter' && event.key !== ' ') return;
                event.preventDefault();
                var shouldExpand = !item.classList.contains('abstract-expanded');
                if (shouldExpand) {
                    collapseSiblingAbstracts(item);
                }
                setAbstractExpanded(item, shouldExpand);
            });

            abstractEl.addEventListener('transitionend', function (event) {
                if (event.propertyName !== 'max-height') return;
                if (item.classList.contains('abstract-expanded')) {
                    abstractEl.style.maxHeight = abstractEl.scrollHeight + 'px';
                }
            });

            if (mediaEl && mediaToggle) {
                mediaToggle.addEventListener('click', function (event) {
                    event.preventDefault();
                    event.stopPropagation();
                    setMediaExpanded(item, !item.classList.contains('media-expanded'));
                });

                mediaEl.addEventListener('transitionend', function (event) {
                    if (event.propertyName !== 'max-height') return;
                    if (item.classList.contains('media-expanded')) {
                        mediaEl.style.maxHeight = mediaEl.scrollHeight + 'px';
                    }
                });
            }
        });

        if (items.length > 0 && !root.querySelector('.publication-item.abstract-expanded')) {
            setAbstractExpanded(items[0], true);
        }

        window.addEventListener('resize', function () {
            Array.prototype.forEach.call(items, function (item) {
                if (!item.classList.contains('abstract-expanded')) return;
                var abstractEl = item.querySelector('.pub-abstract');
                var mediaEl = item.querySelector('.pub-media');
                if (abstractEl) {
                    abstractEl.style.maxHeight = abstractEl.scrollHeight + 'px';
                }
                if (mediaEl && item.classList.contains('media-expanded')) {
                    mediaEl.style.maxHeight = mediaEl.scrollHeight + 'px';
                }
            });
        });
    }

    // mode: undefined = full research-page entry (click to open abstract)
    //       'card'     = homepage card, whole card links to the paper
    //       'list'     = homepage plain entry: title, authors, journal
    //       'abstract' = homepage plain entry with the abstract shown (clamped, "more")
    // "more" / "less" for clamped homepage abstracts; the button only shows if text is cut off
    function bindClampedAbstracts(root) {
        var blocks = root.querySelectorAll('.home-abstract');
        Array.prototype.forEach.call(blocks, function (block) {
            var btn = block.nextElementSibling;
            if (!btn || !btn.classList.contains('abstract-more')) return;
            if (block.scrollHeight > block.clientHeight + 2) btn.hidden = false;
            btn.addEventListener('click', function () {
                var open = block.classList.toggle('clamped') === false;
                btn.textContent = open ? 'less' : 'more';
            });
        });
    }

    function renderPubItem(pub, isInitiallyExpanded, mode) {
        var hasAbstract = !mode && pub.abstract && pub.abstract.length > 0;
        var hasMedia = !mode && pub.media && pub.media.length > 0;
        // Homepage modes link via the title only; the link row is for research.html
        var hasLinks = !mode && pub.links && pub.links.length > 0;
        var startsExpanded = hasAbstract && !!isInitiallyExpanded;
        var itemClasses = 'publication-item' + (mode === 'card' ? ' pub-card' : '') + (mode === 'list' || mode === 'abstract' ? ' pub-plain' : '') + (hasAbstract ? ' has-abstract' : '') + (startsExpanded ? ' abstract-expanded' : '');
        var itemAttrs = hasAbstract
            ? ' tabindex="0" role="button" aria-expanded="' + (startsExpanded ? 'true' : 'false') + '" aria-controls="' + pub.id + '-abstract" aria-label="Show abstract for ' + escapeHtml(pub.title) + '"'
            : '';
        var html = '<div class="' + itemClasses + '"' + itemAttrs + '>';
        html += '<div class="publication-main">';
        if (hasAbstract) {
            html += '<span class="publication-indicator" aria-hidden="true"></span>';
        }

        if (pub.titleUrl) {
            html += '<a class="publication-title" href="' + pub.titleUrl + '" target="_blank">' + pub.title + '</a>';
        } else {
            html += '<span class="publication-title">' + pub.title + '</span>';
        }

        // Without a journal line, authors share the line with the links (saves a row)
        var authorsInMeta = !pub.journalInfo && !(pub.authorNotes && pub.authorNotes.length);
        var authorsHtml = '';
        if (pub.authors) {
            var yearParen = pub.year ? ' (' + pub.year + ')' : '';
            authorsHtml = pub.authors + yearParen;
            if (!authorsInMeta) {
                html += '<div class="authors">' + authorsHtml + '</div>';
            }
        }

        if (pub.authorNotes && pub.authorNotes.length) {
            html += '<ul class="pub-notes">';
            pub.authorNotes.forEach(function (note) {
                html += '<li>' + note + '</li>';
            });
            html += '</ul>';
        }

        // Journal + links share one line
        if (pub.journalInfo || hasLinks || hasMedia || (authorsInMeta && authorsHtml)) {
            html += '<div class="pub-meta">';
            if (pub.journalInfo) {
                html += '<span class="journalinfo">' + pub.journalInfo + '</span>';
            } else if (authorsInMeta && authorsHtml) {
                html += '<span class="authors">' + authorsHtml + '</span>';
            }
            if (hasLinks || hasMedia) {
                html += '<span class="pub-links">';
                if (hasLinks) {
                    pub.links.forEach(function (link) {
                        html += '<a class="pub-tag" href="' + link.url + '" target="_blank">' + link.label + '</a>';
                    });
                }
                if (hasMedia) {
                    html += '<a class="pub-tag media-toggle" href="#' + pub.id + '-media" aria-controls="' + pub.id + '-media" aria-expanded="false">media</a>';
                }
                html += '</span>';
            }
            html += '</div>';
        }

        html += '</div>';

        if (mode === 'abstract' && pub.abstract) {
            html += '<div class="home-abstract clamped">' + pub.abstract + '</div>';
            html += '<button type="button" class="abstract-more" hidden>more</button>';
        }

        if (hasAbstract) {
            var abstractAttrs = ' class="pub-abstract material" id="' + pub.id + '-abstract" aria-hidden="' + (startsExpanded ? 'false' : 'true') + '"';
            if (startsExpanded) {
                abstractAttrs += ' style="max-height:none; opacity:1; transform:translateY(0);"';
            }
            html += '<div' + abstractAttrs + '>';
            html += '<div class="well abstract"><span class="abstract-label">Abstract:</span> ' + pub.abstract + '</div>';
            html += '</div>';
        }

        if (hasMedia) {
            html += '<div class="pub-media material" id="' + pub.id + '-media" aria-hidden="true">';
            html += '<div class="well abstract">';
            pub.media.forEach(function (item, i) {
                html += '<a href="' + item.url + '" target="_blank">' + item.text + '</a>';
                if (i < pub.media.length - 1) { html += '<br>'; }
            });
            html += '</div></div>';
        }

        html += '</div>';
        return html;
    }

    function renderSection(title, items, containerId, expandFirstItem, mode) {
        if (!items || !items.length) return;
        var el = document.getElementById(containerId);
        if (!el) return;
        var html = '';
        if (title) {
            html += '<h4 class="pub-group">' + title + '</h4>';
        }
        items.forEach(function (pub, index) {
            html += renderPubItem(pub, !!expandFirstItem && index === 0, mode);
        });
        el.innerHTML = html;
    }

    document.addEventListener('DOMContentLoaded', function () {
        var data = window.PUBLICATIONS_DATA;
        if (!data) return;
        renderSection('Journal Articles', data.journalArticles, 'pub-journal', true);
        renderSection('Book Chapters', data.bookChapters, 'pub-chapters');
        renderSection('Contributions to Crowd-Science Projects', data.crowdScience, 'pub-crowdscience');
        renderSection(null, data.workingPapers, 'pub-working');
        // Homepage: entries marked showOnHome in publications-data.js.
        // Working papers -> "Working Papers"; everything else -> "Recent Publications".
        function onHome(list) { return (list || []).filter(function (p) { return p.showOnHome; }); }
        var homeWorking = onHome(data.workingPapers);
        var homeRecent = onHome(data.journalArticles)
            .concat(onHome(data.bookChapters), onHome(data.crowdScience));
        // Homepage display: 'abstract', 'list' or 'card' (see renderPubItem)
        renderSection(null, homeWorking, 'home-working', false, 'abstract');
        renderSection(null, homeRecent, 'home-recent', false, 'list');
        bindClampedAbstracts(document);
        bindPublicationInteractions(document);
    });
}());
