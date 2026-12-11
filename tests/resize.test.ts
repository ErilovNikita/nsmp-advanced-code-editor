import assert from 'node:assert/strict';
import { test } from 'node:test';
import { observeLayout } from '../src/resize';

test('fullscreen resize is deferred, deduplicated and cancelled on cleanup', () => {
    const frames = new Map<number, FrameRequestCallback>();
    let nextFrame = 0;
    let notify = () => {};
    let disconnected = false;
    Object.assign(globalThis, {
        requestAnimationFrame: (callback: FrameRequestCallback) => {
            frames.set(++nextFrame, callback);
            return nextFrame;
        },
        cancelAnimationFrame: (id: number) => frames.delete(id),
        ResizeObserver: class {
            constructor(callback: () => void) { notify = callback; }
            observe() {}
            disconnect() { disconnected = true; }
        },
    });
    const flush = () => {
        const callbacks = [...frames.values()];
        frames.clear();
        callbacks.forEach(callback => callback(0));
    };
    let width = 800;
    let height = 360;
    let footerHeight = 22;
    let connected = true;
    let refreshes = 0;
    const shell = {
        get isConnected() { return connected; },
        getBoundingClientRect: () => ({ width, height }),
    } as HTMLElement;
    const footer = {
        getBoundingClientRect: () => ({ height: footerHeight }),
    } as HTMLElement;
    const stop = observeLayout(shell, footer, () => {
        refreshes++;
        // Model a notification caused by CodeMirror's own refresh.
        notify();
    });
    notify();
    notify();
    assert.equal(refreshes, 0);
    assert.equal(frames.size, 1);
    flush();
    flush();
    assert.equal(refreshes, 1);
    assert.equal(frames.size, 0);

    width = 1600;
    height = 900;
    notify();
    flush();
    flush();
    assert.equal(refreshes, 2);
    footerHeight = 44;
    notify();
    flush();
    flush();
    assert.equal(refreshes, 3);

    connected = false;
    notify();
    flush();
    assert.equal(refreshes, 3);
    connected = true;
    height = 360;
    notify();
    stop();
    flush();
    notify();
    assert.equal(refreshes, 3);
    assert.equal(frames.size, 0);
    assert.equal(disconnected, true);
});
