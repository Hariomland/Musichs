module.exports = {
    name: 'resume',
    description: 'Resume the music',
    run: async (client, message) => {
        const player = client.manager.players.get(message.guild.id);
        if (!player) return message.reply('No music playing.');
        player.pause(false);
        message.reply('Resumed the music.');
    }
};