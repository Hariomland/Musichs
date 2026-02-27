module.exports = {
    name: 'seek',
    description: 'Seek to a specific time (in seconds)',
    run: async (client, message, args) => {
        const player = client.manager.players.get(message.guild.id);
        if (!player || !player.queue.current) return message.reply('No music playing.');
        const time = Number(args[0]) * 1000;
        if (!time || time < 0 || time > player.queue.current.length) return message.reply('Provide a valid time in seconds.');
        player.seek(time);
        message.reply(`Seeked to ${args[0]} seconds.`);
    }
};