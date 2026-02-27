module.exports = {
    name: 'shuffle',
    description: 'Shuffle the queue',
    run: async (client, message) => {
        const player = client.manager.players.get(message.guild.id);
        if (!player || !player.queue.length) return message.reply('No music in queue to shuffle.');
        player.queue.shuffle();
        message.reply('Shuffled the queue.');
    }
};