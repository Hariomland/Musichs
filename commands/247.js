module.exports = {
    name: '247',
    description: 'Toggle 24/7 mode for the player',
    run: async (client, message) => {
        const player = client.manager.players.get(message.guild.id);
        if (!player) return message.reply('No music playing. Join a VC and play something first.');
        player.data = player.data || {};
        player.data.stay247 = !player.data.stay247;
        message.reply(`24/7 mode is now ${player.data.stay247 ? 'enabled' : 'disabled'}.`);
    }
};