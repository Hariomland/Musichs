const { Events, ActivityType, REST, Routes } = require('discord.js');

module.exports = {
    name: Events.ClientReady,
    once: true,
    async execute(client) {
        console.log(`Ready! Logged in as ${client.user.tag}`);
        client.user.setActivity('Music | ' + client.prefix + 'help', { type: ActivityType.Listening });

        // Register Slash Commands globally
        const slashCommands = [];
        client.commands.forEach(cmd => {
            let options = [];
            // Simple generic option addition for play, skip, etc if they take arguments
            if (cmd.name === 'play' || cmd.name === 'seek' || cmd.name === 'volume' || cmd.name === 'jump' || cmd.name === 'remove' || cmd.name === 'lyrics') {
                options.push({
                    name: 'query',
                    description: 'Input value',
                    type: 3, // STRING
                    required: true
                });
            }

            slashCommands.push({
                name: cmd.name,
                description: cmd.description || 'A music command',
                options: options
            });
        });

        try {
            const rest = new REST({ version: '10' }).setToken(process.env.DISCORD_TOKEN);
            console.log('Started refreshing application (/) commands.');
            
            await rest.put(
                Routes.applicationCommands(client.user.id),
                { body: slashCommands },
            );
            
            console.log('Successfully reloaded application (/) commands.');
        } catch (error) {
            console.error('Failed to register slash commands:', error);
        }
    },
};
