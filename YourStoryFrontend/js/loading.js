
(() => {
    let loadingCount = 0;
    let loadingTimer;

    // Tạo CSS
    const style = document.createElement("style");

    style.textContent = `
        #loadingOverlay {
            position: fixed;
            inset: 0;
            background: rgba(240, 229, 204, 0.55);

            display: flex;
            justify-content: center;
            align-items: center;

            opacity: 0;
            visibility: hidden;
            transition: opacity 0.2s ease;

            z-index: 99999;
        }

        #loadingOverlay.active {
            opacity: 1;
            visibility: visible;
        }

        .loading-spinner {
            width: 42px;
            height: 42px;

            border: 4px solid #c8b99e;
            border-top-color: #80664f;
            border-radius: 50%;

            animation: loadingSpin 0.8s linear infinite;
        }

        @keyframes loadingSpin {
            to {
                transform: rotate(360deg);
            }
        }
    `;

    document.head.appendChild(style);

    // Tạo loading overlay
    const overlay = document.createElement("div");
    overlay.id = "loadingOverlay";
    overlay.innerHTML = `
        <div class="loading-spinner"></div>
    `;

    document.addEventListener("DOMContentLoaded", () => {
        document.body.appendChild(overlay);
    });

    function showLoading() {
        loadingCount++;

        if (loadingCount === 1) {
            loadingTimer = setTimeout(() => {
                overlay.classList.add("active");
            }, 150);
        }
    }

    function hideLoading() {
        loadingCount = Math.max(0, loadingCount - 1);

        if (loadingCount === 0) {
            clearTimeout(loadingTimer);
            overlay.classList.remove("active");
        }
    }

    // Tự động loading khi gọi fetch
    const originalFetch = window.fetch;

    window.fetch = async (...args) => {
        showLoading();

        try {
            return await originalFetch(...args);
        } finally {
            hideLoading();
        }
    };
})();
