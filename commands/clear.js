module.exports = {
    name: 'clear',
    description: 'Clear the queue',
    run: async (client, message) => {
        const player = client.manager.players.get(message.guild.id);
        if (!player || !player.queue.length) return message.reply('Queue is already empty.');
        player.queue.clear();
        message.reply('Cleared the queue.');
    }
};