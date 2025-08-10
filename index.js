import { registerSlashCommand } from '../../../slash-commands.js';
import { ClipboardManager } from './src/ClipboardManager.js';

const app = new ClipboardManager();

registerSlashCommand('clipboard', ()=>{
    app.toggle();
    return '';
}, [], 'Show/hide the multi-item clipboard panel.', true, true);

$(document).ready(function () {
    app.render();
});
