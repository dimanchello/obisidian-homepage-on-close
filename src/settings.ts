import { App, PluginSettingTab, Setting } from "obsidian";
import type HomepagePlugin from "./main";
import { NoteSuggest } from "./suggest";

export class HomepageSettingTab extends PluginSettingTab {
    private plugin: HomepagePlugin;

    constructor(app: App, plugin: HomepagePlugin) {
        super(app, plugin);
        this.plugin = plugin;
    }

    display(): void {
        const { containerEl } = this;
        containerEl.empty();

        containerEl.createEl("h2", { text: "Homepage on Close Settings" });

        new Setting(containerEl)
            .setName("Homepage note")
            .setDesc("Select the note to open when all other tabs are closed.")
            .addText((text) => {
                text.setPlaceholder("Search and select a note...")
                    .setValue(this.plugin.settings.homepagePath)
                    .onChange(async (value) => {
                        this.plugin.settings.homepagePath = value;
                        await this.plugin.saveSettings();
                    });

                // Attach the autocomplete suggestions to the input element
                new NoteSuggest(this.app, text.inputEl);
            });
    }
}
