// ResizeObserver callbacks must not synchronously change the observed layout.
export function observeLayout(shell: HTMLElement, footer: HTMLElement, refresh: () => void): () => void {
    let frame = 0;
    let destroyed = false;
    let previous = '';

    function update(): void {
        frame = 0;
        if (destroyed || !shell.isConnected) return;
        const { width, height } = shell.getBoundingClientRect();
        const footerHeight = footer.getBoundingClientRect().height;
        const size = `${width}:${height}:${footerHeight}`;
        if (!width || !height || size === previous) return;
        previous = size;
        refresh();
    }

    function schedule(): void {
        if (!destroyed && !frame) frame = requestAnimationFrame(update);
    }

    const observer = typeof ResizeObserver === 'function' ? new ResizeObserver(schedule) : null;
    if (observer) {
        observer.observe(shell);
        observer.observe(footer);
    } else window.addEventListener('resize', schedule);
    schedule();

    return () => {
        destroyed = true;
        observer?.disconnect();
        if (!observer) window.removeEventListener('resize', schedule);
        cancelAnimationFrame(frame);
    };
}
