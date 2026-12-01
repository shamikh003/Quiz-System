(() => {
    let queue = Promise.resolve();
    function show(message, { confirm = false, title, tone, confirmText } = {}) {
        const run = () => new Promise(resolve => {
            const previousFocus = document.activeElement;
            const failure = tone === 'error' || /could not|cannot connect|error|failed|invalid|expired|must be/i.test(message);
            const dialog = document.createElement('dialog');
            dialog.className = 'qb-notice';
            const headingId = 'qb-notice-title', messageId = 'qb-notice-message';
            dialog.setAttribute('aria-labelledby', headingId);
            dialog.setAttribute('aria-describedby', messageId);
            const icon = document.createElement('div');
            icon.className = 'qb-notice-icon';
            icon.setAttribute('aria-hidden', 'true');
            icon.textContent = confirm ? '?' : failure ? '!' : '\u2713';
            const heading = document.createElement('h2');
            heading.id = headingId;
            heading.textContent = title || (confirm ? 'Please confirm' : failure ? 'Please try again' : 'Done');
            const copy = document.createElement('p');
            copy.id = messageId;
            copy.textContent = String(message);
            const actions = document.createElement('div');
            actions.className = 'qb-notice-actions';
            let settled = false;
            function finish(value) {
                if (settled) return;
                settled = true;
                if (dialog.open) dialog.close();
                dialog.remove();
                if (previousFocus?.isConnected && !previousFocus.disabled) previousFocus.focus({ preventScroll: true });
                resolve(value);
            }
            if (confirm) {
                const cancel = document.createElement('button');
                cancel.type = 'button';
                cancel.textContent = 'Cancel';
                cancel.autofocus = true;
                cancel.onclick = () => finish(false);
                actions.append(cancel);
            }
            const accept = document.createElement('button');
            accept.type = 'button';
            accept.className = 'qb-notice-primary';
            accept.textContent = confirmText || (confirm ? 'Confirm' : 'Done');
            accept.autofocus = !confirm;
            accept.onclick = () => finish(true);
            actions.append(accept);
            dialog.append(icon, heading, copy, actions);
            dialog.addEventListener('cancel', event => { event.preventDefault(); finish(!confirm); });
            dialog.addEventListener('close', () => finish(!confirm));
            (document.fullscreenElement || document.body).append(dialog);
            dialog.showModal();
        });
        const result = queue.then(run);
        queue = result.catch(() => {});
        return result;
    }
    window.QuizNotice = {
        alert: (message, options) => show(message, options),
        confirm: (message, options) => show(message, { ...options, confirm: true })
    };
})();
