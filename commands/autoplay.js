module.exports = {
    name: 'autoplay',
    aliases: ['ap'],
    description: 'Toggle autoplay mode',
    run: async (client, message) => {
        const player = client.manager.players.get(message.guild.id);
        if (!player) return message.reply('No music playing.');
        player.data = player.data || {};
        player.data.autoplay = !player.data.autoplay;
        message.reply(`Autoplay is now ${player.data.autoplay ? 'enabled' : 'disabled'}.`);
    }
};