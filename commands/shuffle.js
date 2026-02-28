module.exports = {
    name: 'shuffle',
    description: 'Shuffle the music queue',
    run: async (client, message) => {
        const player = client.manager.players.get(message.guild.id);
        if (!player) return message.reply('No music playing.');
        player.queue.shuffle();
        message.reply('Shuffled the queue.');
    }
};