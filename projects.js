// Project detail panel: clicking a card with data-detail="name" opens the
// <template id="detail-name"> content in a dialog. The URL gets #name so a
// detail can be linked directly, and the browser Back button closes it.
(function () {
    const dialog = document.getElementById("project-dialog");
    if (!dialog || typeof dialog.showModal !== "function") return;

    const content = dialog.querySelector(".dialog-content");
    let openedFromPage = false; // true when we pushed a history entry for it

    function templateFor(id) {
        return id ? document.getElementById("detail-" + id) : null;
    }

    function openDetail(id) {
        const tpl = templateFor(id);
        if (!tpl) return false;
        content.replaceChildren(tpl.content.cloneNode(true));
        const title = content.querySelector(".detail-title");
        if (title) title.id = "dialog-title";
        if (!dialog.open) dialog.showModal();
        content.scrollTop = 0;
        return true;
    }

    document.querySelectorAll("a[data-detail]").forEach(function (card) {
        card.addEventListener("click", function (event) {
            event.preventDefault();
            const id = card.dataset.detail;
            if (openDetail(id)) {
                history.pushState({ detail: id }, "", "#" + id);
                openedFromPage = true;
            }
        });
    });

    dialog.querySelector(".dialog-close").addEventListener("click", function () {
        dialog.close();
    });

    // Clicking the dimmed area outside the panel closes it
    dialog.addEventListener("click", function (event) {
        if (event.target === dialog) dialog.close();
    });

    // Runs for the close button, outside clicks and Esc
    dialog.addEventListener("close", function () {
        if (openedFromPage) {
            openedFromPage = false;
            history.back();
        } else if (templateFor(location.hash.slice(1))) {
            history.replaceState(null, "", location.pathname + location.search);
        }
    });

    window.addEventListener("popstate", function () {
        const id = location.hash.slice(1);
        if (templateFor(id)) {
            openDetail(id);
        } else if (dialog.open) {
            openedFromPage = false;
            dialog.close();
        }
    });

    // Direct link such as projects.html#northstar
    openDetail(location.hash.slice(1));
})();
