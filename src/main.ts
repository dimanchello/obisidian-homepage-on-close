import { Plugin, WorkspaceLeaf } from "obsidian";
import { HomepageSettingTab } from "./settings";

export interface HomepagePluginSettings {
    homepagePath: string;
}

export const DEFAULT_SETTINGS: HomepagePluginSettings = {
    homepagePath: ""
};

export default class HomepagePlugin extends Plugin {
    settings: HomepagePluginSettings;
    private isOpeningHomepage = false;
    private checkTimeout: number | null = null;

    async onload(): Promise<void> {
        await this.loadSettings();

        // Add settings tab
        this.addSettingTab(new HomepageSettingTab(this.app, this));

        // Register layout-change event listener with debouncing
        this.registerEvent(
            this.app.workspace.on("layout-change", () => this.checkTabsDebounced())
        );

        // Perform initial check once workspace layout is ready
        this.app.workspace.onLayoutReady(() => {
            this.checkTabsDebounced();
        });
    }

    onunload(): void {
        if (this.checkTimeout !== null) {
            window.clearTimeout(this.checkTimeout);
        }
    }

    async loadSettings(): Promise<void> {
        this.settings = Object.assign({}, DEFAULT_SETTINGS, await this.loadData());
    }

    async saveSettings(): Promise<void> {
        await this.saveData(this.settings);
        // Re-check tabs immediately when settings change
        this.checkTabsDebounced();
    }

    /**
     * Debounces the workspace leaf check to prevent multiple rapid triggers.
     */
    private checkTabsDebounced(): void {
        if (this.checkTimeout !== null) {
            window.clearTimeout(this.checkTimeout);
        }
        this.checkTimeout = window.setTimeout(() => {
            this.checkTimeout = null;
            this.checkTabs();
        }, 100);
    }

    /**
     * Core checking logic: counts editor leaves in the main split area.
     * Reopens the homepage if no active tabs are present.
     */
    private async checkTabs(): Promise<void> {
        if (this.isOpeningHomepage) return;
        if (!this.settings.homepagePath) return;

        // Resolve the homepage note
        const homepageFile = this.app.metadataCache.getFirstLinkpathDest(
            this.settings.homepagePath,
            ""
        );

        if (!homepageFile) {
            // Homepage note doesn't exist or is not specified
            return;
        }

        const activeLeaves: WorkspaceLeaf[] = [];

        // Iterate over all leaves in the main workspace root split (excluding sidebars)
        this.app.workspace.iterateRootLeaves((leaf) => {
            // "empty" is the view type when a tab is closed and no file is loaded in the leaf
            if (leaf.view && leaf.view.getViewType() !== "empty") {
                activeLeaves.push(leaf);
            }
        });

        // If no active editor tabs remain in the workspace, open the homepage note
        if (activeLeaves.length === 0) {
            this.isOpeningHomepage = true;
            try {
                // getLeaf(false) opens or reuses the main leaf
                const leaf = this.app.workspace.getLeaf(false);
                await leaf.openFile(homepageFile);
            } catch (error) {
                console.error("[Homepage on Close] Failed to open homepage note:", error);
            } finally {
                this.isOpeningHomepage = false;
            }
        }
    }
}
