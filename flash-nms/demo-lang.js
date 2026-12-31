// The shared illustration and the timing tables are independent of language.
const demoEnglish = new URLSearchParams(location.search).get("lang") !== "zh";
const demoText = (zh, en) => demoEnglish ? en : zh;

function translateDemo(root) {
    if (demoEnglish) return;
    root.querySelectorAll("[data-zh]").forEach(node => {
        // Replace the label while keeping adjacent icons, keyboard hints and numbers.
        const label = Array.from(node.childNodes).find(n => n.nodeType === 3 && n.textContent.trim());
        label.textContent = node.dataset.zh;
    });
    root.querySelectorAll("[data-zh-label]").forEach(node => {
        for (const attr of ["aria-label", "title"]) {
            if (node.hasAttribute(attr)) node.setAttribute(attr, node.dataset.zhLabel);
        }
    });
}

if (!demoEnglish) {
    const help = document.getElementById("help");
    help.title = help.dataset.zhLabel;
    help.setAttribute("aria-label", help.title);
}
