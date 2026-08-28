import { AbstractInputSuggest, App, TFile } from "obsidian";

export class NoteSuggest extends AbstractInputSuggest<TFile> {
    private inputEl: HTMLInputElement;

    constructor(app: App, inputEl: HTMLInputElement) {
        super(app, inputEl);
        this.inputEl = inputEl;
    }

    /**
     * Returns a list of markdown files that match the search query.
     */
    getSuggestions(query: string): TFile[] {
        const files = this.app.vault.getMarkdownFiles();
        const lowerCaseQuery = query.toLowerCase();
        
        return files.filter((file) => {
            return (
                file.name.toLowerCase().includes(lowerCaseQuery) ||
                file.path.toLowerCase().includes(lowerCaseQuery)
            );
        });
    }

    /**
     * Renders a suggestion element in the dropdown list.
     */
    renderSuggestion(file: TFile, el: HTMLElement): void {
        el.style.display = "flex";
        el.style.flexDirection = "column";
        el.style.gap = "2px";

        const titleEl = el.createEl("div", { text: file.basename });
        titleEl.style.fontWeight = "500";

        const pathEl = el.createEl("small", { text: file.path });
        pathEl.style.color = "var(--text-muted)";
        pathEl.style.fontSize = "0.8em";
    }

    /**
     * Saves the chosen note path into the input field and dispatches the input event.
     */
    selectSuggestion(file: TFile): void {
        this.inputEl.value = file.path;
        this.inputEl.dispatchEvent(new Event("input"));
        this.close();
    }
}
