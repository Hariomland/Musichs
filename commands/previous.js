module.exports = {
    name: 'previous',
    aliases: ['prev'],
    description: 'Play the previous track',
    run: async (client, message) => {
        const player = client.manager.players.get(message.guild.id);
        if (!player || !player.queue.previous) return message.reply('No previous track found.');
        player.queue.unshift(player.queue.previous);
        player.skip();
        message.reply('Playing the previous track.');
    }
};