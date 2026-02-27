const { EmbedBuilder } = require('discord.js');

module.exports = {
    name: 'help',
    aliases: ['h'],
    description: 'List all commands',
    run: async (client, message) => {
        const commands = client.commands.map(cmd => `**${client.prefix}${cmd.name}** - ${cmd.description}`).join('\n');

        const embed = new EmbedBuilder()
            .setTitle('🤖 Bot Commands')
            .setDescription(commands)
            .setColor('#0099ff')
            .setFooter({ text: 'Discord Music Bot' });

        message.reply({ embeds: [embed] });
    }
};
