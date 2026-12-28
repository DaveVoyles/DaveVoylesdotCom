// Site-level override of themes/PaperMod/assets/js/fastsearch.js (Hugo's
// asset lookup prefers a site path over the same path in the theme), forked
// at PaperMod commit 154d006e0182dfc7da38008323976b02e6bfab4a. Three
// intentional changes from that vendored copy: the initSearch() trigger at
// the bottom of this file (see the comment there), the query kept in the
// address as ?q= so Back and reload show the same results, and the line shown when
// nothing matches, with links on while no results are listed (layouts/search.html). If PaperMod's own
// fastsearch.js changes upstream, re-diff against the new version and
// re-apply them rather than assuming this fork is still current.
import * as params from '@params';

const resList = document.getElementById('searchResults');
const sInput = document.getElementById('searchInput');
const searchBox = document.getElementById('searchbox');
const noMatch = document.getElementById('searchNone');
const status = document.getElementById('searchStatus');
const countEl = document.getElementById('searchCount');
const chips = [...document.querySelectorAll('[data-search-chip]')];

let fuse;
let currentElement = null;
let firstResult = null;
let lastResult = null;

const defaultFuseOptions = {
    distance: 100,
    threshold: 0.4,
    ignoreLocation: true,
    keys: ['title', 'permalink', 'summary', 'content']
};

const buildFuseOptions = () => {
    if (!params.fuseOpts) {
        return defaultFuseOptions;
    }

    return {
        isCaseSensitive: params.fuseOpts.iscasesensitive ?? false,
        includeScore: params.fuseOpts.includescore ?? false,
        includeMatches: params.fuseOpts.includematches ?? false,
        minMatchCharLength: params.fuseOpts.minmatchcharlength ?? 1,
        shouldSort: params.fuseOpts.shouldsort ?? true,
        findAllMatches: params.fuseOpts.findallmatches ?? false,
        keys: params.fuseOpts.keys ?? defaultFuseOptions.keys,
        location: params.fuseOpts.location ?? 0,
        threshold: params.fuseOpts.threshold ?? defaultFuseOptions.threshold,
        distance: params.fuseOpts.distance ?? defaultFuseOptions.distance,
        ignoreLocation: params.fuseOpts.ignorelocation ?? defaultFuseOptions.ignoreLocation
    };
};

const debounce = (fn, delay) => {
    let timeout;
    return (...args) => {
        clearTimeout(timeout);
        timeout = window.setTimeout(() => fn(...args), delay);
    };
};

const reset = () => {
    currentElement = null;
    firstResult = null;
    lastResult = null;
    resList.innerHTML = '';
    sInput.value = '';
    sInput.focus();
    keepQuery('');
    showNoMatch(false);
};

// The links on show whenever no results are listed; `show` adds the no-match
// line, in the same words as the Ctrl/Cmd-K palette (cmdk.js).
const showNoMatch = (show, count = 0) => {
    if (noMatch) {
        noMatch.hidden = resList.childElementCount > 0;
    }
    if (status) {
        status.textContent = show ? `No posts match “${sInput.value.trim()}”` : '';
    }
    if (countEl) {
        const hasQuery = Boolean(sInput.value.trim());
        countEl.hidden = !hasQuery;
        countEl.textContent = count === 1 ? '1 match' : `${count} matches`;
    }
    const q = sInput.value.trim().toLowerCase();
    chips.forEach((chip) => {
        const active = chip.dataset.searchChip === q;
        chip.classList.toggle('is-active', active);
        chip.setAttribute('aria-pressed', String(active));
    });
};

const keepQuery = (query) => {
    const url = new URL(window.location.href);
    if (query) {
        url.searchParams.set('q', query);
    } else {
        url.searchParams.delete('q');
    }
    history.replaceState(history.state, '', url);
};

const setActiveResult = (element) => {
    document.querySelectorAll('.focus').forEach((item) => item.classList.remove('focus'));

    if (!element) {
        return;
    }

    element.focus();
    element.parentElement?.classList.add('focus');
    currentElement = element;
};

const renderResults = (results) => {
    if (!Array.isArray(results) || results.length === 0) {
        resList.innerHTML = '';
        firstResult = lastResult = currentElement = null;
        return;
    }

    const fragment = document.createDocumentFragment();

    for (const result of results) {
        const li = document.createElement('li');
        const titleText = document.createTextNode(result.item.title);
        const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        svg.setAttribute('width', '24');
        svg.setAttribute('height', '24');
        svg.setAttribute('viewBox', '0 0 24 24');
        svg.setAttribute('fill', 'none');
        svg.setAttribute('stroke', 'currentColor');
        svg.setAttribute('stroke-width', '2');
        svg.setAttribute('stroke-linecap', 'round');
        svg.setAttribute('stroke-linejoin', 'round');
        svg.classList.add('feather', 'feather-chevrons-right');

        svg.innerHTML = '<polyline points="13 17 18 12 13 7"></polyline><polyline points="6 17 11 12 6 7"></polyline>';

        const link = document.createElement('a');
        link.className = 'entry-link';
        link.href = result.item.permalink;
        link.setAttribute('aria-label', result.item.title);

        li.appendChild(titleText);
        li.appendChild(svg);
        li.appendChild(link);
        fragment.appendChild(li);
    }

    resList.innerHTML = '';
    resList.appendChild(fragment);
    firstResult = resList.firstElementChild;
    lastResult = resList.lastElementChild;
};

const performSearch = () => {
    if (!fuse) {
        return;
    }

    const query = sInput.value.trim();
    keepQuery(query);
    if (!query) {
        renderResults([]);
        showNoMatch(false);
        return;
    }

    const searchOptions = params.fuseOpts?.limit ? { limit: params.fuseOpts.limit } : undefined;
    const results = searchOptions ? fuse.search(query, searchOptions) : fuse.search(query);
    renderResults(results);
    showNoMatch(results.length === 0, results.length);
};

const initSearch = async () => {
    if (!sInput || !resList) {
        return;
    }

    sInput.disabled = false;
    sInput.focus();

    try {
        const response = await fetch('../index.json');
        if (!response.ok) {
            throw new Error(`Search index load failed: ${response.status}`);
        }

        const data = await response.json();
        if (data) {
            fuse = new Fuse(data, buildFuseOptions());
            sInput.value = sInput.value || new URLSearchParams(window.location.search).get('q') || '';
            performSearch();
        }
    } catch (error) {
        console.error(error);
    }
};

// This script is loaded with `defer`, so the DOM is already parsed by the
// time it runs -- no need to wait for window's `load` event, which blocks
// on every subresource (images, fonts, etc.) and left the search box
// disabled and unresponsive to clicks/typing until everything else on the
// page finished loading.
initSearch();

sInput?.addEventListener('input', debounce(performSearch, 150));

chips.forEach((chip) => {
    chip.addEventListener('click', () => {
        if (!sInput) return;
        sInput.value = chip.dataset.searchChip || '';
        sInput.focus();
        performSearch();
    });
});

sInput?.addEventListener('search', () => {
    if (!sInput.value) {
        reset();
    }
});

document.addEventListener('keydown', (event) => {
    const { key } = event;
    const active = document.activeElement;
    const isInSearchBox = searchBox?.contains(active);

    if (key === 'Escape') {
        // In the Ctrl/Cmd-K palette, Escape closes the palette and nothing else.
        if (active?.closest('#cmdk')) {
            return;
        }
        reset();
        return;
    }

    if (!firstResult || !isInSearchBox) {
        return;
    }

    if (key === 'ArrowDown') {
        event.preventDefault();

        if (active === sInput) {
            setActiveResult(firstResult.querySelector('.entry-link'));
        } else if (active?.parentElement !== lastResult) {
            setActiveResult(active?.parentElement?.nextElementSibling?.querySelector('.entry-link'));
        }
    } else if (key === 'ArrowUp') {
        event.preventDefault();

        if (active?.parentElement === firstResult) {
            setActiveResult(sInput);
        } else if (active !== sInput) {
            setActiveResult(active?.parentElement?.previousElementSibling?.querySelector('.entry-link'));
        }
    } else if (key === 'ArrowRight') {
        if (active?.matches?.('.entry-link')) {
            active.click();
        }
    }
});
