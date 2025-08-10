import { callPopup, saveSettingsDebounced } from '../../../../../script.js';
import { dragElement } from '../../../../RossAscends-mods.js';
import { extension_settings } from '../../../../extensions.js';
import { loadMovingUIState } from '../../../../power-user.js';
import { ClipboardItem } from './ClipboardItem.js';

export class ClipboardManager {
    /**@type {Boolean}*/ isShown = true;
    /**@type {Number}*/ fontSize = 1.0;

    /**@type {HTMLElement}*/ dom;
    /**@type {HTMLElement}*/ content;
    /**@type {HTMLElement}*/ itemListEl;

    /**@type {ClipboardItem[]}*/ itemList = [];

    constructor() {
        if (!extension_settings.multi_clipboard) {
            extension_settings.multi_clipboard = {};
        }
        const settings = extension_settings.multi_clipboard;
        if (settings.isShown === undefined) {
            settings.isShown = true;
        }
        if (settings.fontSize === undefined) {
            settings.fontSize = 1.0;
        }
        if (settings.items === undefined) {
            settings.items = [];
        }
        this.isShown = settings.isShown;
        this.fontSize = settings.fontSize;
        // Load items from settings
        this.itemList = settings.items.map(it => new ClipboardItem(it.title, it.content, this));
        this.saveItems();
    }

    saveItems() {
        extension_settings.multi_clipboard.items = this.itemList.map(it => ({ title: it.title, content: it.content }));
        saveSettingsDebounced();
    }

    toggle() {
        this.isShown = !this.isShown;
        if (this.isShown) {
            this.render();
        } else {
            this.unrender();
        }
        extension_settings.multi_clipboard.isShown = this.isShown;
        saveSettingsDebounced();
    }

    increaseFontSize() {
        this.fontSize += 0.05;
        this.saveFontSize();
    }
    decreaseFontSize() {
        this.fontSize -= 0.05;
        this.saveFontSize();
    }
    saveFontSize() {
        this.content.style.fontSize = `${this.fontSize}em`;
        extension_settings.multi_clipboard.fontSize = this.fontSize;
        saveSettingsDebounced();
    }

    unrender() {
        this.dom?.remove();
    }

    render() {
        this.unrender();
        if (!this.isShown) return;

        const root = document.createElement('div');
        this.dom = root;
        root.id = 'vv--root';
        root.classList.add('vv--root', 'fillRight', 'openDrawer', 'pinnedOpen');

        // --- Controls ---
        const controls = document.createElement('div');
        controls.classList.add('vv--controls');
        {
            const addItem = document.createElement('div');
            addItem.classList.add('vv--add', 'hoverglow');
            addItem.textContent = '➕';
            addItem.title = 'Add new item';
            addItem.addEventListener('click', () => this.addItem());
            controls.append(addItem);

            const fontSizeUp = document.createElement('div');
            fontSizeUp.classList.add('vv--fontSizeUp', 'hoverglow');
            fontSizeUp.textContent = '🗚';
            fontSizeUp.title = 'Increase font size';
            fontSizeUp.addEventListener('click', () => this.increaseFontSize());
            controls.append(fontSizeUp);

            const fontSizeDown = document.createElement('div');
            fontSizeDown.classList.add('vv--fontSizeDown', 'hoverglow');
            fontSizeDown.title = 'Decrease font size';
            fontSizeDown.textContent = '🗛';
            fontSizeDown.addEventListener('click', () => this.decreaseFontSize());
            controls.append(fontSizeDown);

            const max = document.createElement('div');
            max.classList.add('vv--maximize', 'hoverglow');
            max.title = 'Maximize';
            max.textContent = '◱';
            max.addEventListener('click', () => root.classList.toggle('vv--maximized'));
            controls.append(max);

            const move = document.createElement('div');
            move.id = 'vv--rootheader';
            move.classList.add('vv--move', 'fa-solid', 'fa-grip', 'drag-grabber', 'hoverglow');
            controls.append(move);

            const close = document.createElement('div');
            close.classList.add('vv--close', 'fa-solid', 'fa-circle-xmark', 'hoverglow');
            close.title = 'Close panel';
            close.addEventListener('click', () => this.toggle());
            controls.append(close);
        }
        root.append(controls);


        // --- Content ---
        const content = document.createElement('div');
        this.content = content;
        content.classList.add('vv--content');
        content.style.fontSize = `${this.fontSize}em`;

        this.itemListEl = document.createElement('div');
        this.itemListEl.classList.add('vv--itemList');
        
        this.itemList.forEach(item => this.itemListEl.append(item.render()));

        content.append(this.itemListEl);
        root.append(content);

        document.body.append(this.dom);
        loadMovingUIState();
        dragElement($(this.dom));
    }

    async addItem() {
        const title = await callPopup('Enter Title', 'input', '', { okButton: 'OK', rows: 1 });
        if (!title) return;

        const content = await callPopup('Enter Content', 'input', '', { okButton: 'OK', rows: 5 });
        if (content === null) return;

        const newItem = new ClipboardItem(title, content, this);
        this.itemList.push(newItem);
        this.itemListEl.append(newItem.render());
        this.saveItems();
    }

    deleteItem(itemToDelete) {
        const index = this.itemList.findIndex(item => item === itemToDelete);
        if (index > -1) {
            this.itemList.splice(index, 1);
            this.saveItems();
        }
    }
}
