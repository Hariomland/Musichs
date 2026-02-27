module.exports = {
    name: 'remove',
    description: 'Remove a song from the queue by index',
    run: async (client, message, args) => {
        const player = client.manager.players.get(message.guild.id);
        if (!player || !player.queue.length) return message.reply('No music playing.');
        const index = Number(args[0]) - 1;
        if (isNaN(index) || index < 0 || index >= player.queue.length) return message.reply('Provide a valid index.');
        const track = player.queue[index];
        player.queue.remove(index);
        message.reply(`Removed **${track.title}** from the queue.`);
    }
};