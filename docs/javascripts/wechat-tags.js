(function() {
    const rules = [
        { regex: /==(.*?)==/g, replacement: '<span class="wechat-bg-yellow">$1</span>' },
        { regex: /\+\+(.*?)\+\+/g, replacement: '<span class="wechat-bg-blue">$1</span>' },
        { regex: /%%(.*?)%%/g, replacement: '<span class="wechat-bg-pink">$1</span>' },
        { regex: /&&(.*?)&&/g, replacement: '<span class="wechat-bg-green">$1</span>' },
        { regex: /!!(.*?)!!/g, replacement: '<span class="wechat-text-red">$1</span>' },
        { regex: /@@(.*?)@@/g, replacement: '<span class="wechat-text-blue">$1</span>' },
        { regex: /\^\^(.*?)\^\^/g, replacement: '<span class="wechat-text-orange">$1</span>' },
        { regex: /\[SEC\]/g, replacement: '<div class="wechat-divider"><span>● ● ●</span></div>' }
    ];

    function processNode(node) {
        if (node.nodeType === 3) {
            let text = node.nodeValue;
            let newHtml = text;
            let replaced = false;

            rules.forEach(rule => {
                let temp = newHtml.replace(rule.regex, rule.replacement);
                if (temp !== newHtml) {
                    newHtml = temp;
                    replaced = true;
                }
            });

            if (replaced) {
                const tempSpan = document.createElement('span');
                tempSpan.innerHTML = newHtml;
                while (tempSpan.firstChild) {
                    node.parentNode.insertBefore(tempSpan.firstChild, node);
                }
                node.parentNode.removeChild(node);
            }
        } else if (node.nodeType === 1 && !['SCRIPT', 'STYLE', 'CODE', 'PRE', 'svg'].includes(node.nodeName)) {
            // Process children backwards to avoid issues when replacing nodes
            for (let i = node.childNodes.length - 1; i >= 0; i--) {
                processNode(node.childNodes[i]);
            }
        }
    }

    function runParser() {
        const contentAreas = document.querySelectorAll('.md-typeset');
        contentAreas.forEach(contentArea => {
            if (contentArea && !contentArea.dataset.wechatParsed) {
                console.log("WeChat tags parser running on element:", contentArea.tagName);
                contentArea.dataset.wechatParsed = "true";
                processNode(contentArea);
            }
        });
    }

    // Run on initial load
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', runParser);
    } else {
        runParser();
    }

    // Run on MkDocs Material instant navigation
    if (typeof document$ !== 'undefined') {
        document$.subscribe(function() {
            runParser();
        });
    }

    // Fallback MutationObserver just in case
    const observer = new MutationObserver(function(mutations) {
        mutations.forEach(function(mutation) {
            if (mutation.addedNodes.length > 0) {
                // Throttle or just call runParser, it checks dataset.wechatParsed
                runParser();
            }
        });
    });

    observer.observe(document.body, { childList: true, subtree: true });
})();
