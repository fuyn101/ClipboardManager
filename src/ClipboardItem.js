import { debounce } from '../../../../utils.js';

export class ClipboardItem {
    /**@type {String}*/ title;
    /**@type {String}*/ content;
    /**@type {import('./ClipboardManager.js').ClipboardManager}*/ manager;

    /**@type {HTMLElement}*/ dom;
    /**@type {HTMLTextAreaElement}*/ contentEl;

    constructor(title, content, manager) {
        this.title = title;
        this.content = content;
        this.manager = manager;

        // Debounce the save function to avoid saving on every keystroke
        this.save = debounce(() => this.manager.saveItems(), 500);
    }

    render() {
        if (this.dom) {
            this.dom.remove();
        }

        const entry = document.createElement('div');
        this.dom = entry;
        entry.classList.add('vv--entry', 'inline-drawer');

        const titleBar = document.createElement('div');
        titleBar.classList.add('vv--title', 'inline-drawer-toggle');
        {
            const toggleIcon = document.createElement('div');
            toggleIcon.classList.add('inline-drawer-icon', 'fa-solid', 'fa-circle-chevron-up');
            titleBar.append(toggleIcon);

            const label = document.createElement('div');
            label.classList.add('vv--label');
            label.textContent = this.title;
            titleBar.append(label);

            const copyBtn = document.createElement('div');
            copyBtn.classList.add('vv--action', 'hoverglow');
            copyBtn.textContent = '📋';
            copyBtn.title = 'Copy content';
            copyBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                this.copyToClipboard();
            });
            titleBar.append(copyBtn);

            const deleteBtn = document.createElement('div');
            deleteBtn.classList.add('vv--action', 'hoverglow');
            deleteBtn.textContent = '❌';
            deleteBtn.title = 'Delete item';
            deleteBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                this.remove();
            });
            titleBar.append(deleteBtn);
        }
        entry.append(titleBar);

        const contentWrapper = document.createElement('div');
        contentWrapper.classList.add('inline-drawer-content');
        contentWrapper.style.display = 'block';
        {
            this.contentEl = document.createElement('textarea');
            this.contentEl.classList.add('vv--textarea');
            this.contentEl.value = this.content;
            this.contentEl.rows = 6;
            this.contentEl.addEventListener('input', () => {
                this.content = this.contentEl.value;
                this.save();
            });
            contentWrapper.append(this.contentEl);
        }
        entry.append(contentWrapper);
        
        // Set initial height
        setTimeout(() => {
            // this.contentEl.style.height = 'auto';
            // this.contentEl.style.height = `${this.contentEl.scrollHeight}px`;
        }, 0);


        return entry;
    }

    copyToClipboard() {
        const ta = document.createElement('textarea');
        ta.value = this.content;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.append(ta);
        ta.select();
        try {
            document.execCommand('copy');
        } catch (err) {
            console.error('Failed to copy text: ', err);
        }
        ta.remove();
    }

    remove() {
        this.dom.remove();
        this.manager.deleteItem(this);
    }
}
