module.exports = {
    name: 'pause',
    description: 'Pause the music',
    run: async (client, message) => {
        const player = client.manager.players.get(message.guild.id);
        if (!player) return message.reply('No music playing.');
        player.pause(true);
        message.reply('Paused the music.');
    }
};