module.exports = {
    name: 'clear',
    description: 'Clear the music queue',
    run: async (client, message) => {
        const player = client.manager.players.get(message.guild.id);
        if (!player) return message.reply('No music playing.');
        player.queue.clear();
        message.reply('Cleared the queue.');
    }
};